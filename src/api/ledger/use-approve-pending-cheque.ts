import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  txnId: string;
  accountId: string;
};
type Response = APIResponse<void>;

export const useApproveCheque = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: `ledger/pending-cheques/${variables.accountId}/approve`,
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess: (_, variables) => {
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
