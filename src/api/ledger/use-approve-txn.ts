import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  txnId: string;
  accountId: string;
};
type Response = APIResponse<string>;

export const useApproveTxn = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: `ledger/transaction/${variables.accountId}/${variables.txnId}/approve`,
      method: 'PATCH',
      data: variables,
    }).then((response) => response.data),
  onSettled: (data, error, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['account-entries', { id: variables.accountId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['account-txns', { id: variables.accountId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['account', { id: variables.accountId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['ledger-entry'],
    });
    queryClient.invalidateQueries({
      queryKey: ['accounts'],
    });
    queryClient.invalidateQueries({
      queryKey: ['balance-overview'],
    });
  },
});
