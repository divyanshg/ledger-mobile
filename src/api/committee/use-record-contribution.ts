import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import {
  type CommitteeContribution,
  type RecordContributionInput,
} from './types';

type Variables = RecordContributionInput;
type Response = CommitteeContribution;

export const useRecordContribution = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) => {
    const response = await api.post<APIResponse<CommitteeContribution>>(
      `committees/${variables.committeeId}/contributions`,
      {
        memberId: variables.memberId,
        roundId: variables.roundId,
        amount: variables.amount,
        paidDate: variables.paidDate,
      }
    );
    return response.data.data!;
  },
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['committee', { id: variables.committeeId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['committee-rounds', { committeeId: variables.committeeId }],
    });
    queryClient.invalidateQueries({
      queryKey: [
        'committee-contributions',
        { committeeId: variables.committeeId },
      ],
    });
    // Also invalidate ledger related queries since contributions may link to ledger
    queryClient.invalidateQueries({
      queryKey: ['accounts'],
    });
  },
});
