import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import {
  type MultiplePresignedUrlRequest,
  type PresignedUrlResponse,
} from './types';

type Variables = MultiplePresignedUrlRequest;
type Response = APIResponse<PresignedUrlResponse[]>;

export const useGetPresignedUrls = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) =>
    api({
      url: 'upload/presigned-urls',
      method: 'POST',
      data: variables,
    }).then((response) => response.data.data),
});
