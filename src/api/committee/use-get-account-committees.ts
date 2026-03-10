import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Committee } from './types';

type Response = Committee[];
type Variables = {
  accountId: string;
};

export const useGetAccountCommittees = createQuery<
  Response,
  Variables,
  APIError
>({
  queryKey: ['account-committees'],
  fetcher: async (variables) => {
    const response = await api.get<APIResponse<Committee[]>>(
      `accounts/${variables.accountId}/committees`
    );
    return response.data.data!;
  },
});
