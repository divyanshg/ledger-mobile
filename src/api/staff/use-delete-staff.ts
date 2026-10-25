import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { queryClient } from '@/api/common/api-provider';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  staffLinkId: string;
};

type Response = APIResponse<{
  message: string;
}>;

export const useDeleteStaff = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    (await api.delete(`/staff/${variables.staffLinkId}`)).data,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['staff-members'] });
    queryClient.invalidateQueries({ queryKey: ['staff-count'] });
  },
});
