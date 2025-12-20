import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Account } from './types';

type Response = APIResponse<Account>;
type Variables = {
  id: string;
};

export const useGetAccountById = createQuery<Response, Variables, APIError>({
  queryKey: ['account'],
  fetcher: async (variables) => {
    return (await api.get(`accounts/${variables.id}`)).data;
  },
});
