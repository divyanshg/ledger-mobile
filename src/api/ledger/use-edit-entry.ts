import { router } from 'expo-router';
import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '../common';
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
  onSuccess(data, variables, context) {
    queryClient.invalidateQueries({
      queryKey: [
        'ledger-entry',
        { accountId: variables.accountId, txnId: variables.id },
      ],
    });
    queryClient.invalidateQueries({
      queryKey: ['pending-cheques', { accountId: variables.accountId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['account', { id: variables.accountId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['account-txns', { id: variables.accountId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['account-entries', { id: variables.accountId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['accounts'],
    });

    queryClient.invalidateQueries({
      queryKey: ['balance-overview'],
    });

    router.back();
  },
});
