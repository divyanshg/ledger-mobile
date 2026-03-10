import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError } from '@/types';

import { type DownloadUrlRequest, type DownloadUrlResponse } from './types';

type Variables = DownloadUrlRequest;
type Response = DownloadUrlResponse;

export const useGetDownloadUrl = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: 'upload/download-url',
      method: 'POST',
      data: variables,
    }).then((response) => response.data.data),
});
