import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Committee } from './types';

type Response = Committee[];
type Variables = {
  status?: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'DRAFT';
};

export const useGetCommittees = createQuery<Response, Variables, APIError>({
  queryKey: ['committees'],
  fetcher: async (variables) => {
    const params = new URLSearchParams();
    if (variables?.status) {
      params.append('status', variables.status);
    }
    const queryString = params.toString();
    const url = queryString ? `committees?${queryString}` : 'committees';
    const response = await api.get<APIResponse<Committee[]>>(url);
    return response.data.data!;
  },
});
