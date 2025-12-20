import { router } from 'expo-router';
import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type BaseTransaction } from './types';

type Variables = Omit<BaseTransaction, 'id' | 'createdAt'> & {
  accountId: string;
};

type Response = APIResponse<{
  id: string;
}>;

export const useCreateTxn = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: 'ledger/transaction',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess: (_, variables) => {
    if (variables.type === 'PAYMENT' && variables.paymentMode === 'CHEQUE') {
      queryClient.invalidateQueries({
        queryKey: ['pending-cheques', { accountId: variables.accountId }],
      });
    } else {
      queryClient.invalidateQueries({
        queryKey: ['account', { id: variables.accountId }],
      });
      queryClient.invalidateQueries({
        queryKey: ['account-txns', { id: variables.accountId }],
      });
      queryClient.invalidateQueries({
        queryKey: ['account-entries', { id: variables.accountId }],
      });
    }

    queryClient.invalidateQueries({
      queryKey: ['accounts'],
    });

    queryClient.invalidateQueries({
      queryKey: ['balance-overview'],
    });

    router.back();
  },
});
