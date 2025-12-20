import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import api from '../common/client';

type Variables = {
  newPassword: string;
};
type Response = void;

export const useResetPassword = createMutation<Response, Variables, AxiosError>(
  {
    mutationFn: async (variables) =>
      api({
        url: '/auth/reset-password',
        method: 'POST',
        data: variables,
      }).then((response) => response.data.data),
  }
);
