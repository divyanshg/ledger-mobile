import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type AddCommitteeMemberInput, type CommitteeMember } from './types';

type Variables = AddCommitteeMemberInput;
type Response = CommitteeMember;

export const useAddCommitteeMember = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) => {
    const response = await api.post<APIResponse<CommitteeMember>>(
      `committees/${variables.committeeId}/members`,
      {
        accountId: variables.accountId,
        position: variables.position,
      }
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
    queryClient.invalidateQueries({
      queryKey: ['account-committees', { accountId: variables.accountId }],
    });
  },
});
