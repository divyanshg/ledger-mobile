import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

export type Agent = {
  id: string;
  userId: string;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  isActive: boolean;
  createdAt: string;
  phoneNumber: string | null;
  agentLinkCreatedAt: string;
  assignedUsersCount: number;
};

type Response = APIResponse<Agent[]>;
type Variables = void;

export const useGetAgents = createQuery<Response, Variables, APIError>({
  queryKey: ['agents'],
  fetcher: () => {
    return api.get('/agents').then((response) => response.data);
  },
});
