import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '../common';

type Variables = {
  accountId: string;
  displayName: string | null;
  // Backend infers which field (adminDisplayName / userDisplayName) from the caller's JWT role
};

type Response = APIResponse<{
  id: string;
  adminDisplayName: string | null;
  userDisplayName: string | null;
}>;

export const useUpdateDisplayName = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) =>
    api({
      url: `accounts/${variables.accountId}/display-name`,
      method: 'PATCH',
      data: { displayName: variables.displayName },
    }).then((response) => response.data),
  onSuccess(_, variables) {
    // Invalidate the specific account query
    queryClient.invalidateQueries({
      queryKey: ['account', { id: variables.accountId }],
    });
    // Invalidate the accounts list
    queryClient.invalidateQueries({
      queryKey: ['accounts'],
    });
  },
});
