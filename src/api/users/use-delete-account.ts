import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/api/types';

type Response = APIResponse<{ success: boolean }>;

export const useDeleteAccount = createMutation<Response, void, APIError>({
  mutationFn: async () => {
    const response = await api({
      url: 'users/me',
      method: 'DELETE',
    });
    return response.data;
  },
});
