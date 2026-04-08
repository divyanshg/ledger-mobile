import { createMutation } from 'react-query-kit';

import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Variables = {
  identifier: string;
  provider: 'email_password' | 'phone_password';
};

type Response = APIResponse<undefined>;

export const useForgotPassword = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: '/auth/forgot-password',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
});
