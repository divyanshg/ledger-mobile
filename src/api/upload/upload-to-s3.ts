import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

import { useAuth } from '@/lib';
import { Env } from '@/lib/env';
import { useCurrentUser } from '@/lib/stores/use-current-user';

import { type AllowedMimeType } from './types';

interface UploadToS3Options {
  uploadUrl: string;
  fileUri: string;
  mimeType: AllowedMimeType;
  fileKey?: string;
  onProgress?: (progress: number) => void;
}

interface UploadToS3Result {
  success: boolean;
  error?: string;
}

/**
 * Upload a file to S3.
 *
 * - iOS: uses expo-file-system uploadAsync (direct presigned PUT).
 * - Android: routes the file through our backend proxy via multipart
 *   FormData, because React Native 0.79+ New Architecture on Android
 *   silently corrupts blob bodies in fetch/XHR PUT requests.
 */
export async function uploadToS3({
  uploadUrl,
  fileUri,
  mimeType,
  fileKey,
  onProgress,
}: UploadToS3Options): Promise<UploadToS3Result> {
  try {
    onProgress?.(0);

    // Android: proxy through our backend (FormData upload is reliable)
    if (Platform.OS === 'android' && fileKey) {
      return await uploadViaProxy({ fileUri, fileKey, mimeType, onProgress });
    }

    // iOS: direct presigned URL upload via native HTTP client
    const result = await FileSystem.uploadAsync(uploadUrl, fileUri, {
      httpMethod: 'PUT',
      headers: {
        'Content-Type': mimeType,
      },
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
    });

    onProgress?.(100);

    if (result.status >= 200 && result.status < 300) {
      return { success: true };
    }

    console.error('[uploadToS3] S3 direct upload error:', {
      status: result.status,
      response: result.body?.substring(0, 300),
    });

    return {
      success: false,
      error: `Upload failed: ${result.status}${result.body ? ` - ${result.body.substring(0, 200)}` : ''}`,
    };
  } catch (error: any) {
    console.error('[uploadToS3] Exception:', error);
    return {
      success: false,
      error: error.message || 'Failed to upload file',
    };
  }
}

/**
 * Upload via our backend proxy using multipart/form-data.
 * React Native's networking layer handles FormData with { uri, type, name }
 * natively through OkHttp, reading the file directly without JS blob issues.
 */
async function uploadViaProxy({
  fileUri,
  fileKey,
  mimeType,
  onProgress,
}: {
  fileUri: string;
  fileKey: string;
  mimeType: string;
  onProgress?: (progress: number) => void;
}): Promise<UploadToS3Result> {
  const { token } = useAuth.getState();
  const { activeProfileId } = useCurrentUser.getState();

  const formData = new FormData();
  formData.append('file', {
    uri: fileUri,
    type: mimeType,
    name: 'upload',
  } as any);
  formData.append('fileKey', fileKey);
  formData.append('mimeType', mimeType);

  const headers: Record<string, string> = {};
  if (token?.access) {
    headers['Authorization'] = `Bearer ${token.access}`;
  }
  if (activeProfileId) {
    headers['X-Active-Profile'] = activeProfileId;
  }

  const response = await fetch(`${Env.API_URL}/upload/proxy-upload`, {
    method: 'POST',
    headers,
    body: formData,
  });

  onProgress?.(100);

  if (response.ok) {
    return { success: true };
  }

  const errorText = await response.text().catch(() => '');
  console.error('[uploadToS3] Proxy upload error:', {
    status: response.status,
    response: errorText.substring(0, 300),
  });

  return {
    success: false,
    error: `Upload failed: ${response.status}${errorText ? ` - ${errorText.substring(0, 200)}` : ''}`,
  };
}
