import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  firstName: string;
  middleName?: string;
  lastName?: string;
  phoneNumber: string;
};

type Response = APIResponse<{
  id: string;
  message: string;
}>;

export const useCreateAgent = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) => (await api.post('/agents', variables)).data,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['agents'] });
  },
});
