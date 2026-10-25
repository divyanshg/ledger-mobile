import { createMutation } from 'react-query-kit';

import { invalidateLedgerQueries } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  accountId: string;
  amount: number;
  type: 'PAYMENT' | 'PURCHASE';
  remarks?: string;
};

type Response = APIResponse<{
  id: string;
  status: 'PENDING';
}>;

export const useRecordCollection = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) =>
    (await api.post('/collections', variables)).data,
  onSuccess: () => {
    invalidateLedgerQueries();
  },
});
