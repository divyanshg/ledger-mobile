import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type PendingCollection } from './use-get-pending-collections';

type Response = APIResponse<PendingCollection[]>;
type Variables = void;

export const useGetMyCollections = createQuery<Response, Variables, APIError>({
  queryKey: ['my-collections'],
  fetcher: () => {
    return api.get('/collections/mine').then((response) => response.data);
  },
});
