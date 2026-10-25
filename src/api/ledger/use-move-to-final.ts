import { router } from 'expo-router';
import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  txnId: string;
  accountId: string;
};

type Response = APIResponse<{ id: string }>;

export const useMoveToFinal = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: `ledger/transaction/${variables.txnId}/move-to-final`,
      method: 'POST',
    }).then((response) => response.data),
  onSuccess: (_, variables) => {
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
