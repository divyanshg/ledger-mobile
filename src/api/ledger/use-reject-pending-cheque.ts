import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  txnId: string;
  accountId: string;
  reason: string;
};
type Response = APIResponse<void>;

export const useRejectCheque = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: `ledger/pending-cheques/${variables.accountId}/reject`,
      method: 'POST',
      data: { txnId: variables.txnId, reason: variables.reason },
    }).then((response) => response.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['pending-cheques', { accountId: variables.accountId }],
    });
  },
});
