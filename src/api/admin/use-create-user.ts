import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '../common';

type Variables = {
  firstName: string;
  middleName?: string;
  lastName: string;
  phoneNumber: string;
  email?: string;
  password?: string;
  /** Admin's custom label for this user */
  adminDisplayName?: string;
  role: 'USER';
  assignedAgentUserId?: string;
};
type Response = APIResponse<{
  id: string;
  username: string;
}>;

export const useCreateUser = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: 'admin/create-user',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess() {
    queryClient.invalidateQueries({
      queryKey: ['accounts'],
    });
  },
});
