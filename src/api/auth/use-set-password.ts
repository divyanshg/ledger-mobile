import { createMutation } from 'react-query-kit';

import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Variables = {
  password: string;
};

type Response = APIResponse<{ message: string }>;

export const useSetPassword = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: '/auth/set-password',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
});
