import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  agentLinkId: string;
};

type Response = APIResponse<{
  message: string;
}>;

export const useDeleteAgent = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    (await api.delete(`/agents/${variables.agentLinkId}`)).data,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['agents'] });
  },
});
