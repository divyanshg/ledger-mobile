import { createMutation } from 'react-query-kit';

import api from '../common/client';
import { type APIError } from '../types';

type Variables = {
  phoneNumber: string;
};

type Response = {
  exists: boolean;
  hasPassword: boolean;
};

export const useCheckUser = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: '/auth/check-user',
      method: 'POST',
      data: variables,
    }).then((response) => response.data.data),
});
