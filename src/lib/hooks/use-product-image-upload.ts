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

export interface SelectedImage {
  uri: string;
  fileName: string;
  mimeType: AllowedProductImageMimeType;
  fileSize: number;
}

const IMAGE_PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
};

async function requestMediaLibraryPermission(): Promise<boolean> {
  const result = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!result.granted) {
    Alert.alert(
      'Permission Required',
      'Please grant camera roll permissions to select an image.'
    );
  }
  return result.granted;
}

async function requestCameraPermission(): Promise<boolean> {
  const result = await ImagePicker.requestCameraPermissionsAsync();
  if (!result.granted) {
    Alert.alert(
      'Permission Required',
      'Please grant camera permissions to take a photo.'
    );
  }
  return result.granted;
}

function validateImage(
  mimeType: AllowedProductImageMimeType,
  fileSize: number
): boolean {
  if (!PRODUCT_IMAGE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(mimeType)) {
    Alert.alert(
      'Invalid File Type',
      'Please select a JPEG, PNG, or WebP image.'
    );
    return false;
  }
  if (fileSize > PRODUCT_IMAGE_CONSTRAINTS.MAX_FILE_SIZE) {
    Alert.alert('File Too Large', 'Please select an image smaller than 10MB.');
    return false;
  }
  return true;
}

function processAsset(
  asset: ImagePicker.ImagePickerAsset
): SelectedImage | null {
  const fileName = asset.fileName || `product-image-${Date.now()}.jpg`;
  const rawMimeType = asset.mimeType || 'image/jpeg';
  const mimeType = (normalizeImageMimeType(rawMimeType) ??
    rawMimeType) as AllowedProductImageMimeType;
  const fileSize = asset.fileSize || 0;
  if (!validateImage(mimeType, fileSize)) return null;
  return { uri: asset.uri, fileName, mimeType, fileSize };
}

export function useProductImageUpload() {
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(
    null
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const getPresignedUrl = useGetProductImagePresignedUrl();

  const pickImage = useCallback(async () => {
    if (!(await requestMediaLibraryPermission())) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      ...IMAGE_PICKER_OPTIONS,
      mediaTypes: ['images'],
    });
    if (!result.canceled && result.assets[0]) {
      const image = processAsset(result.assets[0]);
      if (image) setSelectedImage(image);
    }
  }, []);

  const takePhoto = useCallback(async () => {
    if (!(await requestCameraPermission())) return;
    const result = await ImagePicker.launchCameraAsync(IMAGE_PICKER_OPTIONS);
    if (!result.canceled && result.assets[0]) {
      const image = processAsset(result.assets[0]);
      if (image) setSelectedImage(image);
    }
  }, []);

  const clearImage = useCallback(() => {
    setSelectedImage(null);
    setUploadProgress(0);
  }, []);

  const uploadImage = useCallback(async (): Promise<string | null> => {
    if (!selectedImage) return null;
    try {
      setIsUploading(true);
      setUploadProgress(0);
      const { uploadUrl, fileKey, fileUrl } = await getPresignedUrl.mutateAsync(
        {
          fileName: selectedImage.fileName,
          mimeType: selectedImage.mimeType,
          fileSize: selectedImage.fileSize,
        }
      );
      const uploadResult = await uploadToS3({
        uploadUrl,
        fileUri: selectedImage.uri,
        mimeType: selectedImage.mimeType,
        fileKey,
        onProgress: setUploadProgress,
      });
      if (!uploadResult.success)
        throw new Error(uploadResult.error || 'Upload failed');
      return fileUrl;
    } catch (error) {
      Alert.alert(
        'Upload Failed',
        error instanceof Error ? error.message : 'Failed to upload'
      );
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [selectedImage, getPresignedUrl]);

  const showImageOptions = useCallback(() => {
    const buttons = [
      { text: 'Take Photo', onPress: takePhoto },
      { text: 'Choose from Library', onPress: pickImage },
      ...(selectedImage
        ? [
            {
              text: 'Remove Image',
              onPress: clearImage,
              style: 'destructive' as const,
            },
          ]
        : []),
      { text: 'Cancel', style: 'cancel' as const },
    ];
    Alert.alert('Product Image', 'Choose an option', buttons);
  }, [selectedImage, takePhoto, pickImage, clearImage]);

  return {
    selectedImage,
    isUploading,
    uploadProgress,
    pickImage,
    takePhoto,
    clearImage,
    uploadImage,
    showImageOptions,
  };
}
