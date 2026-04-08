import { createMutation } from 'react-query-kit';

import { type User } from '@/types';

import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Variables = {
  // role: 'ADMIN' | 'DISTRIBUTOR' | 'USER';
  provider: 'phone_otp' | 'phone_password' | 'email_password';
  identifier: string;
  credential: string;
};

type Response = APIResponse<{
  user_exists: boolean;
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: LoginUser;
}>;

type LoginUser = Pick<
  User,
  'id' | 'firstName' | 'lastName' | 'phoneNumber' | 'resetRequired'
> & {
  hasPassword: boolean;
};

export const useLogin = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: '/auth/login',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
});
