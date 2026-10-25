import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '../common';

type Variables = {
  userId: string;
  /** Admin's custom label for this user */
  adminDisplayName?: string;
  assignedAgentUserId?: string;
};

type Response = APIResponse<{
  id: string;
  userId: string;
  adminDisplayName: string | null;
}>;

export const useAddExistingUser = createMutation<Response, Variables, APIError>(
  {
    mutationFn: async (variables) =>
      api({
        url: 'admin/add-existing-user',
        method: 'POST',
        data: variables,
      }).then((response) => response.data),
    onSuccess() {
      queryClient.invalidateQueries({
        queryKey: ['accounts'],
      });
    },
  }
);
