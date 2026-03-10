import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '../common';

type Variables = {
  txnId: string;
  accountId: string;
};
type Response = APIResponse<string>;

export const useMoveTxn = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: `ledger/transaction/${variables.accountId}/${variables.txnId}/move`,
      method: 'PATCH',
      data: variables,
    }).then((response) => response.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: [
        'ledger-entry',
        { accountId: variables.accountId, txnId: variables.txnId },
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
  },
});
