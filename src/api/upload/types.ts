// Upload API Types

export interface PresignedUrlRequest {
  accountId: string;
  fileName: string;
  mimeType: AllowedMimeType;
  fileSize: number;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  fileUrl: string;
}

export interface MultiplePresignedUrlRequest {
  accountId: string;
  files: {
    fileName: string;
    mimeType: AllowedMimeType;
    fileSize: number;
  }[];
}

export interface DownloadUrlRequest {
  fileKey: string;
}

export interface DownloadUrlResponse {
  downloadUrl: string;
}

// Attachment types for transactions
export interface AttachmentInput {
  fileKey: string;
  fileName: string;
  fileUrl: string;
  mimeType: AllowedMimeType;
  fileSize: number;
}

export interface Attachment extends AttachmentInput {
  id: string;
  uploadedAt: string;
}

// Local attachment state for UI
export interface LocalAttachment {
  id: string; // Local ID for tracking
  fileName: string;
  mimeType: AllowedMimeType;
  fileSize: number;
  localUri: string; // Local file URI
  status: 'pending' | 'uploading' | 'uploaded' | 'error';
  progress: number; // 0-100
  error?: string;
  // Set after successful upload
  fileKey?: string;
  fileUrl?: string;
}

// Allowed MIME types
export type AllowedMimeType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'application/pdf';

// File constraints
export const FILE_CONSTRAINTS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_FILES_PER_TRANSACTION: 5,
  RECOMMENDED_IMAGE_SIZE: 2 * 1024 * 1024, // 2MB for compression target
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
  ] as AllowedMimeType[],
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
};

// Helper to check if file type is allowed
export function isAllowedMimeType(
  mimeType: string
): mimeType is AllowedMimeType {
  return FILE_CONSTRAINTS.ALLOWED_MIME_TYPES.includes(
    mimeType as AllowedMimeType
  );
}

// Helper to check if file is an image
export function isImageMimeType(mimeType: string): boolean {
  return (
    FILE_CONSTRAINTS.ALLOWED_IMAGE_TYPES.includes(mimeType as any) ||
    mimeType.startsWith('image/')
  );
}

/**
 * Normalize any image MIME type to an allowed type for the presigned URL.
 * On Android, expo-image-picker returns the raw file MIME type (e.g. image/heif,
 * image/heic) without transcoding, unlike iOS which always returns image/jpeg.
 */
export function normalizeImageMimeType(
  mimeType: string
): AllowedMimeType | null {
  if (isAllowedMimeType(mimeType)) return mimeType;
  if (mimeType === 'image/jpg') return 'image/jpeg';
  // Any other image type (heif, heic, bmp, gif, tiff, etc.) → treat as jpeg
  // for the presigned URL. The actual binary is uploaded as-is and image
  // viewers detect the real format automatically.
  if (mimeType.startsWith('image/')) return 'image/jpeg';
  return null;
}

// Helper to format file size
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
