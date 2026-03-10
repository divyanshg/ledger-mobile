import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

// Types for profile picture operations
export type AllowedProfilePictureMimeType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp';

export const PROFILE_PICTURE_CONSTRAINTS = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
  ] as AllowedProfilePictureMimeType[],
};

export interface ProfilePicturePresignedUrlRequest {
  fileName: string;
  mimeType: AllowedProfilePictureMimeType;
  fileSize: number;
}

export interface ProfilePicturePresignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  fileUrl: string;
}

export interface UpdateProfilePictureRequest {
  fileKey: string;
}

export interface UpdateProfilePictureResponse {
  id: string;
  profilePictureKey: string;
}

// Get presigned URL for uploading profile picture
export const useGetProfilePicturePresignedUrl = createMutation<
  ProfilePicturePresignedUrlResponse,
  ProfilePicturePresignedUrlRequest,
  APIError
>({
  mutationFn: async (variables) => {
    const response = await api({
      url: 'users/profile-picture/presigned-url',
      method: 'POST',
      data: variables,
    });
    return response.data.data;
  },
});

// Update profile picture after successful upload
export const useUpdateProfilePicture = createMutation<
  APIResponse<UpdateProfilePictureResponse>,
  UpdateProfilePictureRequest,
  APIError
>({
  mutationFn: async (variables) => {
    const response = await api({
      url: 'users/profile-picture',
      method: 'PUT',
      data: variables,
    });
    return response.data;
  },
});

// Remove profile picture
export const useRemoveProfilePicture = createMutation<
  APIResponse<{ success: boolean }>,
  void,
  APIError
>({
  mutationFn: async () => {
    const response = await api({
      url: 'users/profile-picture',
      method: 'DELETE',
    });
    return response.data;
  },
});
