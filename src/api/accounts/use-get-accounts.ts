import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Account } from './types';

type Response = APIResponse<Account[]>;
type Variables = void;

export const useGetAccounts = createQuery<Response, Variables, APIError>({
  queryKey: ['accounts'],
  fetcher: () => {
    return api.get(`accounts`).then((response) => response.data);
  },
});
