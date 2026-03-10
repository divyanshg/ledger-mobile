import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Committee, type CommitteeStatus } from './types';

type Variables = {
  id: string;
  name?: string;
  description?: string;
  status?: CommitteeStatus;
  startDate?: string;
};
type Response = Committee;

export const useUpdateCommittee = createMutation<Response, Variables, APIError>(
  {
    mutationFn: async (variables) => {
      const { id, ...data } = variables;
      const response = await api.patch<APIResponse<Committee>>(
        `committees/${id}`,
        data
      );
      return response.data.data!;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['committee', { id: variables.id }],
      });
      queryClient.invalidateQueries({
        queryKey: ['committees'],
      });
    },
  }
);
