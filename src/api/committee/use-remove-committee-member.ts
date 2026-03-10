import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  committeeId: string;
  memberId: string;
};
type Response = { success: boolean };

export const useRemoveCommitteeMember = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) => {
    const response = await api.delete<APIResponse<{ success: boolean }>>(
      `committees/${variables.committeeId}/members/${variables.memberId}`
    );
    return response.data.data!;
  },
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['committee', { id: variables.committeeId }],
    });
    queryClient.invalidateQueries({
      queryKey: ['committees'],
    });
  },
});
