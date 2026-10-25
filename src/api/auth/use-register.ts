import { createMutation } from 'react-query-kit';

import { useAuth } from '@/lib/auth';
import { type RegisterVariables, type User } from '@/types';

// eslint-disable-next-line import/no-cycle
import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Response = APIResponse<{
  user_exists: boolean;
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user: LoginUser;
}>;

type LoginUser = Pick<User, 'id' | 'firstName' | 'lastName' | 'phoneNumber'>;

export const useRegister = () => {
  const { token } = useAuth();

  return createMutation<Response, RegisterVariables, APIError>({
    mutationFn: async (variables) =>
      api({
        url: '/auth/register',
        method: 'POST',
        data: variables,
        headers: {
          Authorization: `Bearer ${token?.access}`,
        },
      }).then((response) => response.data),
  })();
};
