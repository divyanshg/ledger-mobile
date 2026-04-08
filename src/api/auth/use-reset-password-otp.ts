import { createMutation } from 'react-query-kit';

import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Variables = {
  identifier: string;
  provider: 'email_password' | 'phone_password';
  otp: string;
  newPassword: string;
};

type Response = APIResponse<undefined>;

export const useResetPasswordOtp = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) =>
    api({
      url: '/auth/reset-password-otp',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
});
