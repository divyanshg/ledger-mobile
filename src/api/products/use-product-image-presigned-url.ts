import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError } from '@/types';

// Types for product image uploads
export type AllowedProductImageMimeType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp';

export const PRODUCT_IMAGE_CONSTRAINTS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
  ] as AllowedProductImageMimeType[],
};

export interface ProductImagePresignedUrlRequest {
  fileName: string;
  mimeType: AllowedProductImageMimeType;
  fileSize: number;
}

export interface ProductImagePresignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  fileUrl: string;
}

// Get presigned URL for uploading product image
export const useGetProductImagePresignedUrl = createMutation<
  ProductImagePresignedUrlResponse,
  ProductImagePresignedUrlRequest,
  APIError
>({
  mutationFn: async (variables) => {
    const response = await api({
      url: 'products/image/presigned-url',
      method: 'POST',
      data: variables,
    });
    return response.data.data;
  },
});
