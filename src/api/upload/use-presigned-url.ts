import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type PresignedUrlRequest, type PresignedUrlResponse } from './types';

type Variables = PresignedUrlRequest;
type Response = APIResponse<PresignedUrlResponse>;

export const useGetPresignedUrl = createMutation<Response, Variables, APIError>(
  {
    mutationFn: async (variables) =>
      api({
        url: 'upload/presigned-url',
        method: 'POST',
        data: variables,
      }).then((response) => response.data.data),
  }
);
