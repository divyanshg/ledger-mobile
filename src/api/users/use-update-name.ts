import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '@/api';

export type UpdateNameRequest = {
  firstName: string;
  middleName?: string;
  lastName?: string;
};

export type UpdateNameResponse = {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
};

export const useUpdateName = createMutation<
  APIResponse<UpdateNameResponse>,
  UpdateNameRequest,
  APIError
>({
  mutationFn: async (variables) => {
    const response = await api({
      url: 'users/me/name',
      method: 'PATCH',
      data: variables,
    });
    return response.data;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['user-profile'] });
  },
});
