import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '../common';

type Variables = {
  accountId: string;
  assignedAgentUserId: string | null;
};

type Response = APIResponse<{ message: string }>;

export const useAssignAgent = createMutation<Response, Variables, APIError>({
  mutationFn: async ({ accountId, ...data }) =>
    api({
      url: `admin/accounts/${accountId}/assign-agent`,
      method: 'PATCH',
      data,
    }).then((response) => response.data),
  onSuccess() {
    ['admin-accounts-for-assignment', 'accounts', 'agents'].forEach((key) =>
      queryClient.invalidateQueries({ queryKey: [key] })
    );
  },
});
