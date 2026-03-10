import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type CommitteeRound, type CompleteRoundInput } from './types';

type Variables = CompleteRoundInput;
type Response = CommitteeRound;

export const useCompleteRound = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) => {
    const response = await api.post<APIResponse<CommitteeRound>>(
      `committees/${variables.committeeId}/rounds/${variables.roundId}/complete`,
      {
        winnerMemberId: variables.winnerMemberId,
        bidAmount: variables.bidAmount,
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
      queryKey: ['committees'],
    });
  },
});
