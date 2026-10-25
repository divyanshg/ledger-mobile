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
  password: string;
  role: 'ADMIN' | 'DISTRIBUTOR' | 'REFERRAL_PARTNER';
  package?: number;
};

type Response = APIResponse<{
  id: string;
  username: string;
}>;

export const useCreateAdmin = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: 'admin',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess() {
    queryClient.invalidateQueries({ queryKey: ['admins'] });
  },
});
