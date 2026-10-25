import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import {
  type AllowedProductImageMimeType,
  PRODUCT_IMAGE_CONSTRAINTS,
  useGetProductImagePresignedUrl,
} from '@/api/products/use-product-image-presigned-url';
import { uploadToS3 } from '@/api/upload';
import { normalizeImageMimeType } from '@/api/upload/types';

export interface ProductImageItem {
  /** Local unique ID for list key management */
  id: string;
  /** Preview URI — local file path or remote URL */
  uri: string;
  /** Set when the image still needs to be uploaded */
  pendingUpload?: {
    fileName: string;
    mimeType: AllowedProductImageMimeType;
    fileSize: number;
  };
  /** Set once uploaded (or when pre-populated from an existing product) */
  uploadedUrl?: string;
}

function processAsset(
  asset: ImagePicker.ImagePickerAsset
): ProductImageItem | null {
  const fileName = asset.fileName || `product-image-${Date.now()}.jpg`;
  const rawMimeType = asset.mimeType || 'image/jpeg';
  const mimeType = (normalizeImageMimeType(rawMimeType) ??
    rawMimeType) as AllowedProductImageMimeType;
  const fileSize = asset.fileSize || 0;

  if (!PRODUCT_IMAGE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(mimeType)) {
    Alert.alert(
      'Invalid File Type',
      'Please select a JPEG, PNG, or WebP image.'
    );
    return null;
  }
  if (fileSize > PRODUCT_IMAGE_CONSTRAINTS.MAX_FILE_SIZE) {
    Alert.alert('File Too Large', 'Please select an image smaller than 10MB.');
    return null;
  }

  return {
    id: `${Date.now()}-${Math.random()}`,
    uri: asset.uri,
    pendingUpload: { fileName, mimeType, fileSize },
  };
}

/**
 * Manages a list of product images that can be:
 * - Already-uploaded URLs (pre-populated for editing)
 * - Pending local images awaiting upload
 *
 * Call `uploadAllPending()` on submit to upload all local images and
 * receive the final array of URLs.
 */
export function useMultiProductImageUpload(initialUrls: string[] = []) {
  const [images, setImages] = useState<ProductImageItem[]>(() =>
    initialUrls.map((url) => ({
      id: `existing-${url}`,
      uri: url,
      uploadedUrl: url,
    }))
  );
  const [isUploading, setIsUploading] = useState(false);
  const getPresignedUrl = useGetProductImagePresignedUrl();

  const addFromLibrary = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant camera roll permissions.'
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      const newImages = result.assets
        .map(processAsset)
        .filter((img): img is ProductImageItem => img !== null);
      setImages((prev) => [...prev, ...newImages]);
    }
  }, []);

  const addFromCamera = useCallback(async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera permissions.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const img = processAsset(result.assets[0]);
      if (img) setImages((prev) => [...prev, img]);
    }
  }, []);

  const removeImage = useCallback((id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  }, []);

  const showAddOptions = useCallback(() => {
    Alert.alert('Add Image', 'Choose an option', [
      { text: 'Take Photo', onPress: addFromCamera },
      { text: 'Choose from Library', onPress: addFromLibrary },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [addFromCamera, addFromLibrary]);

  /**
   * Uploads all pending images and returns the final array of URLs.
   * Already-uploaded images are returned as-is.
   * Returns null if any upload fails.
   */
  const uploadAllPending = useCallback(async (): Promise<string[] | null> => {
    const pending = images.filter((img) => img.pendingUpload);
    if (pending.length === 0) {
      return images.map((img) => img.uploadedUrl!).filter(Boolean);
    }

    setIsUploading(true);
    try {
      const uploadedUrls = await Promise.all(
        images.map(async (img) => {
          if (img.uploadedUrl) return img.uploadedUrl;
          if (!img.pendingUpload) return null;

          const { uploadUrl, fileKey, fileUrl } =
            await getPresignedUrl.mutateAsync({
              fileName: img.pendingUpload.fileName,
              mimeType: img.pendingUpload.mimeType,
              fileSize: img.pendingUpload.fileSize,
            });

          const result = await uploadToS3({
            uploadUrl,
            fileKey,
            fileUri: img.uri,
            mimeType: img.pendingUpload.mimeType,
          });

          if (!result.success) throw new Error(result.error || 'Upload failed');
          return fileUrl;
        })
      );

      const urls = uploadedUrls.filter((u): u is string => u !== null);
      return urls;
    } catch (error) {
      Alert.alert(
        'Upload Failed',
        error instanceof Error ? error.message : 'Failed to upload images'
      );
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [images, getPresignedUrl]);

  return {
    images,
    isUploading,
    addFromLibrary,
    addFromCamera,
    removeImage,
    showAddOptions,
    uploadAllPending,
  };
}
