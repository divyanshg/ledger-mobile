import { router } from 'expo-router';
import { createMutation } from 'react-query-kit';

import { invalidateLedgerQueries } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type BaseTransaction } from './types';

type Variables = Omit<BaseTransaction, 'createdAt'>;
type Response = APIResponse<{
  id: string;
}>;

export const useEditEntry = createMutation<Response, Variables, APIError>({
  mutationFn: async ({ id, ...variables }) =>
    api({
      url: `ledger/transaction/${id}`,
      method: 'PATCH',
      data: variables,
    }).then((response) => response.data),
  onSuccess: () => {
    invalidateLedgerQueries();
    router.back();
  },
});
