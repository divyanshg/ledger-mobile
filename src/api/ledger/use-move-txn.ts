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
  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ['account-entries'],
    });
  },
});
