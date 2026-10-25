import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Agent } from './use-get-agents';

type Response = APIResponse<Agent[]>;
type Variables = { adminUserId: string };

// Separate from useGetAgents (which always fetches the caller's own agents,
// no params) - this is for a DISTRIBUTOR picking one of their referred
// admin's agents during account reassignment.
export const useGetAgentsForAdmin = createQuery<Response, Variables, APIError>(
  {
    queryKey: ['agents', 'for-admin'],
    fetcher: (variables) =>
      api
        .get(`/agents?adminUserId=${variables.adminUserId}`)
        .then((response) => response.data),
  }
);
