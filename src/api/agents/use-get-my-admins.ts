import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

export type MyAdmin = {
  adminUserId: string;
  adminProfileId: string;
  name: string;
};

type Response = APIResponse<MyAdmin[]>;
type Variables = void;

export const useGetMyAdmins = createQuery<Response, Variables, APIError>({
  queryKey: ['my-admins'],
  fetcher: () => {
    return api.get('/agents/my-admins').then((response) => response.data);
  },
});
