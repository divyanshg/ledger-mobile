import * as ImagePicker from 'expo-image-picker';
import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { useGetProfile } from '@/api/auth/use-get-profile';
import { uploadToS3 } from '@/api/upload';
import { normalizeImageMimeType } from '@/api/upload/types';
import {
  type AllowedProfilePictureMimeType,
  PROFILE_PICTURE_CONSTRAINTS,
  useGetProfilePicturePresignedUrl,
  useRemoveProfilePicture,
  useUpdateProfilePicture,
} from '@/api/users';

async function requestMediaLibraryPermission(): Promise<boolean> {
  const result = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!result.granted) {
    Alert.alert(
      'Permission Required',
      'Please grant camera roll permissions to upload a profile picture.'
    );
    return false;
  }
  return true;
}

async function requestCameraPermission(): Promise<boolean> {
  const result = await ImagePicker.requestCameraPermissionsAsync();
  if (!result.granted) {
    Alert.alert(
      'Permission Required',
      'Please grant camera permissions to take a profile picture.'
    );
    return false;
  }
  return true;
}

function validateImage(
  mimeType: AllowedProfilePictureMimeType,
  fileSize: number
): boolean {
  if (!PROFILE_PICTURE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(mimeType)) {
    Alert.alert(
      'Invalid File Type',
      'Please select a JPEG, PNG, or WebP image.'
    );
    return false;
  }

  if (fileSize > PROFILE_PICTURE_CONSTRAINTS.MAX_FILE_SIZE) {
    Alert.alert('File Too Large', 'Please select an image smaller than 5MB.');
    return false;
  }

  return true;
}

type UploadHandlers = {
  getPresignedUrl: ReturnType<typeof useGetProfilePicturePresignedUrl>;
  updateProfilePicture: ReturnType<typeof useUpdateProfilePicture>;
  refetchProfile: () => Promise<unknown>;
  setIsUploading: (v: boolean) => void;
  setUploadProgress: (v: number) => void;
};

const IMAGE_PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
};

async function processImageUpload(
  asset: ImagePicker.ImagePickerAsset,
  handlers: UploadHandlers
) {
  const fileName = asset.fileName || `profile-picture-${Date.now()}.jpg`;
  const rawMimeType = asset.mimeType || 'image/jpeg';
  const mimeType = (normalizeImageMimeType(rawMimeType) ??
    rawMimeType) as AllowedProfilePictureMimeType;
  const fileSize = asset.fileSize || 0;

  if (!validateImage(mimeType, fileSize)) return;

  const { getPresignedUrl, updateProfilePicture, refetchProfile } = handlers;
  const { setIsUploading, setUploadProgress } = handlers;

  try {
    setIsUploading(true);
    setUploadProgress(0);

    const presignedUrlResponse = await getPresignedUrl.mutateAsync({
      fileName,
      mimeType,
      fileSize,
    });

    const uploadResult = await uploadToS3({
      uploadUrl: presignedUrlResponse.uploadUrl,
      fileUri: asset.uri,
      mimeType,
      fileKey: presignedUrlResponse.fileKey,
      onProgress: setUploadProgress,
    });

    if (!uploadResult.success) {
      throw new Error(uploadResult.error || 'Upload failed');
    }

    await updateProfilePicture.mutateAsync({
      fileKey: presignedUrlResponse.fileKey,
    });

    await refetchProfile();
    Alert.alert('Success', 'Profile picture updated successfully!');
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to upload';
    Alert.alert('Upload Failed', msg);
  } finally {
    setIsUploading(false);
    setUploadProgress(0);
  }
}

export function useProfilePictureUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { refetch: refetchProfile } = useGetProfile();
  const getPresignedUrl = useGetProfilePicturePresignedUrl();
  const updateProfilePicture = useUpdateProfilePicture();
  const removeProfilePicture = useRemoveProfilePicture();

  const handlers: UploadHandlers = useMemo(
    () => ({
      getPresignedUrl,
      updateProfilePicture,
      refetchProfile,
      setIsUploading,
      setUploadProgress,
    }),
    [getPresignedUrl, updateProfilePicture, refetchProfile]
  );

  const pickImage = useCallback(async () => {
    if (!(await requestMediaLibraryPermission())) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      ...IMAGE_PICKER_OPTIONS,
      mediaTypes: ['images'],
    });
    if (!result.canceled && result.assets[0])
      await processImageUpload(result.assets[0], handlers);
  }, [handlers]);

  const takePhoto = useCallback(async () => {
    if (!(await requestCameraPermission())) return;
    const result = await ImagePicker.launchCameraAsync(IMAGE_PICKER_OPTIONS);
    if (!result.canceled && result.assets[0])
      await processImageUpload(result.assets[0], handlers);
  }, [handlers]);

  const handleRemove = useCallback(async () => {
    try {
      setIsUploading(true);
      await removeProfilePicture.mutateAsync();
      await refetchProfile();
      Alert.alert('Success', 'Profile picture removed.');
    } catch {
      Alert.alert('Error', 'Failed to remove profile picture');
    } finally {
      setIsUploading(false);
    }
  }, [removeProfilePicture, refetchProfile]);

  const confirmRemovePicture = useCallback(() => {
    Alert.alert(
      'Remove Profile Picture',
      'Are you sure you want to remove your profile picture?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: handleRemove },
      ]
    );
  }, [handleRemove]);

  return {
    isUploading,
    uploadProgress,
    pickImage,
    takePhoto,
    confirmRemovePicture,
  };
}
