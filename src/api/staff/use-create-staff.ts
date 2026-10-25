import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { queryClient } from '@/api/common/api-provider';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  firstName: string;
  middleName?: string;
  lastName: string;
  phoneNumber: string;
};

type Response = APIResponse<{
  id: string;
  message: string;
}>;

export const useCreateStaff = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) => (await api.post('/staff', variables)).data,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['staff-members'] });
    queryClient.invalidateQueries({ queryKey: ['staff-count'] });
  },
});
