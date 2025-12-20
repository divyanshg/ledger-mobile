import { createMutation } from 'react-query-kit';

import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Variables = {
  phoneNumber: string;
};
type Response = APIResponse<{
  user_exists: boolean;
}>;

export const useSendOTP = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: '/auth/send-otp',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
});
