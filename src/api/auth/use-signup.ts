import { createMutation } from 'react-query-kit';

import { type RegisterVariables, type User } from '@/types';

import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Response = APIResponse<{
  user_exists: boolean;
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: Pick<User, 'id' | 'firstName' | 'lastName'>;
}>;

export const useSignup = createMutation<Response, RegisterVariables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: '/auth/register',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
});
