import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import {
  applyOptimisticUpdate,
  rollbackOptimisticUpdate,
} from '@/lib/optimistic-updates';
import { type APIError, type APIResponse } from '@/types';

import { type EntriesResponse } from './use-get-entries';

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
  onMutate: (variables) =>
    applyOptimisticUpdate<EntriesResponse, Variables>(
      ['account-entries', { id: variables.accountId }],
      variables,
      (data) => {
        for (const group of ['gst', 'non_gst', 'final'] as const) {
          data.data![group] = data.data![group].map((entry) =>
            entry.id === variables.txnId
              ? { ...entry, isApproved: true }
              : entry
          );
        }
        return data;
      }
    ),
  onError: (err, variables, context: any) => {
    rollbackOptimisticUpdate<EntriesResponse>(
      ['account-entries', { id: variables.accountId }],
      context?.previousEntries
    );
  },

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
  },
});
