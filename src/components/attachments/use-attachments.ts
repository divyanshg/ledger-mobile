/* eslint-disable max-lines-per-function */
import * as crypto from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';

import {
  type AllowedMimeType,
  type Attachment,
  type AttachmentInput,
  FILE_CONSTRAINTS,
  type LocalAttachment,
  normalizeImageMimeType,
} from '@/api/upload/types';
import { uploadToS3 } from '@/api/upload/upload-to-s3';
import { normalizePickerUri } from '@/api/upload/normalize-uri';
import { useGetPresignedUrl } from '@/api/upload/use-presigned-url';

interface UseAttachmentsOptions {
  accountId: string;
  existingAttachments?: Attachment[];
  maxFiles?: number;
}

interface FileInfo {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

// Helper to update attachment state
function updateAttachment(
  setAttachments: React.Dispatch<React.SetStateAction<LocalAttachment[]>>,
  id: string,
  updates: Partial<LocalAttachment>
) {
  setAttachments((prev) =>
    prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
  );
}

export function useAttachments({
  accountId,
  existingAttachments: initialExisting = [],
  maxFiles = FILE_CONSTRAINTS.MAX_FILES_PER_TRANSACTION,
}: UseAttachmentsOptions) {
  const [attachments, setAttachments] = useState<LocalAttachment[]>([]);
  const [existingAttachments, setExistingAttachments] =
    useState<Attachment[]>(initialExisting);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<string[]>(
    []
  );

  const { mutateAsync: getPresignedUrl } = useGetPresignedUrl();

  const isUploading = attachments.some((a) => a.status === 'uploading');
  const hasErrors = attachments.some((a) => a.status === 'error');

  const getTotalCount = useCallback(
    () => attachments.length + existingAttachments.length,
    [attachments.length, existingAttachments.length]
  );

  const canAddMore = useCallback(
    () => getTotalCount() < maxFiles,
    [getTotalCount, maxFiles]
  );

  const uploadFile = useCallback(
    async (attachment: LocalAttachment) => {
      try {
        updateAttachment(setAttachments, attachment.id, {
          status: 'uploading',
          progress: 0,
          error: undefined,
        });

        const presignedResponse = await getPresignedUrl({
          accountId,
          fileName: attachment.fileName,
          mimeType: attachment.mimeType,
          fileSize: attachment.fileSize,
        });

        if (!presignedResponse)
          throw new Error('Failed to get upload URL from server');

        const { uploadUrl, fileKey, fileUrl } = presignedResponse;

        if (!uploadUrl) {
          throw new Error('Upload endpoint not available');
        }

        // Debug logging - remove after fixing
        console.log('Presigned URL details:', {
          uploadUrl: uploadUrl.substring(0, 100) + '...',
          mimeType: attachment.mimeType,
          fileSize: attachment.fileSize,
        });

        // Normalize URI on Android (convert content:// to file://)
        const normalizedUri = await normalizePickerUri(attachment.localUri);

        const uploadResult = await uploadToS3({
          uploadUrl,
          fileUri: normalizedUri,
          mimeType: attachment.mimeType,
          fileKey,
          onProgress: (progress) =>
            updateAttachment(setAttachments, attachment.id, { progress }),
        });

        if (!uploadResult.success) throw new Error(uploadResult.error);

        updateAttachment(setAttachments, attachment.id, {
          status: 'uploaded',
          progress: 100,
          fileKey,
          fileUrl,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Upload failed';
        updateAttachment(setAttachments, attachment.id, {
          status: 'error',
          error: errorMessage,
        });
      }
    },
    [accountId, getPresignedUrl]
  );

  const addAndUploadFile = useCallback(
    async ({ uri, fileName, mimeType: rawMimeType, fileSize }: FileInfo) => {
      // Normalize MIME type: Android returns raw types like image/heif, image/heic,
      // image/jpg etc. that iOS auto-converts to image/jpeg.
      const mimeType = normalizeImageMimeType(rawMimeType) ?? rawMimeType;
      if (mimeType !== rawMimeType && rawMimeType !== 'application/pdf') {
        console.log(`MIME normalized: ${rawMimeType} → ${mimeType}`);
      }
      if (
        !FILE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(
          mimeType as AllowedMimeType
        )
      ) {
        throw new Error(`File type ${rawMimeType} is not supported`);
      }
      if (fileSize > FILE_CONSTRAINTS.MAX_FILE_SIZE) {
        throw new Error('File size exceeds 10MB limit');
      }

      const localId = await crypto.randomUUID();
      const newAttachment: LocalAttachment = {
        id: localId,
        fileName,
        mimeType: mimeType as AllowedMimeType,
        fileSize,
        localUri: uri,
        status: 'pending',
        progress: 0,
      };

      setAttachments((prev) => [...prev, newAttachment]);
      uploadFile(newAttachment);
    },
    [uploadFile]
  );

  const pickImage = useCallback(
    async (source: 'camera' | 'gallery') => {
      const remaining = maxFiles - getTotalCount();
      if (remaining <= 0) {
        throw new Error('Maximum number of attachments reached');
      }

      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permission.status !== 'granted') {
        throw new Error(`${source} permission is required`);
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
        allowsMultipleSelection: source !== 'camera',
        selectionLimit: remaining,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);

      if (result.canceled || !result.assets) return;

      for (const asset of result.assets) {
        const fileSize =
          asset.fileSize || (asset.width * asset.height * 3) / 10;
        await addAndUploadFile({
          uri: asset.uri,
          fileName: asset.fileName || `image_${Date.now()}.jpg`,
          mimeType: asset.mimeType || 'image/jpeg',
          fileSize,
        });
      }
    },
    [addAndUploadFile, getTotalCount, maxFiles]
  );

  const pickDocument = useCallback(async () => {
    const remaining = maxFiles - getTotalCount();
    if (remaining <= 0) {
      throw new Error('Maximum number of attachments reached');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
      allowsMultipleSelection: true,
      selectionLimit: remaining,
    });

    if (result.canceled || !result.assets) return;

    for (const asset of result.assets) {
      const rawMimeType = asset.mimeType || 'application/octet-stream';
      const mimeType = normalizeImageMimeType(rawMimeType) ?? rawMimeType;
      if (
        !FILE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(
          mimeType as AllowedMimeType
        )
      )
        continue;

      await addAndUploadFile({
        uri: asset.uri,
        fileName: asset.fileName || `file_${Date.now()}`,
        mimeType,
        fileSize: asset.fileSize || 0,
      });
    }
  }, [addAndUploadFile, getTotalCount, maxFiles]);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const removeExistingAttachment = useCallback((id: string) => {
    setExistingAttachments((prev) => prev.filter((a) => a.id !== id));
    setRemovedAttachmentIds((prev) => [...prev, id]);
  }, []);

  const retryUpload = useCallback(
    async (id: string) => {
      const attachment = attachments.find((a) => a.id === id);
      if (attachment?.status === 'error') await uploadFile(attachment);
    },
    [attachments, uploadFile]
  );

  const clearAll = useCallback(() => {
    setAttachments([]);
    setExistingAttachments(initialExisting);
    setRemovedAttachmentIds([]);
  }, [initialExisting]);

  const getUploadedAttachments = useCallback(
    (): AttachmentInput[] =>
      attachments
        .filter((a) => a.status === 'uploaded' && a.fileKey && a.fileUrl)
        .map((a) => ({
          fileKey: a.fileKey!,
          fileName: a.fileName,
          fileUrl: a.fileUrl!,
          mimeType: a.mimeType,
          fileSize: a.fileSize,
        })),
    [attachments]
  );

  return {
    attachments,
    existingAttachments,
    removedAttachmentIds,
    isUploading,
    hasErrors,
    pickImage,
    pickDocument,
    removeAttachment,
    removeExistingAttachment,
    retryUpload,
    clearAll,
    getUploadedAttachments,
    getTotalCount,
    canAddMore,
  };
}
