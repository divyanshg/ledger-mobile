import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Committee } from './types';

type Response = Committee;
type Variables = {
  id: string;
};

export const useGetCommitteeById = createQuery<Response, Variables, APIError>({
  queryKey: ['committee'],
  fetcher: async (variables) => {
    const response = await api.get<APIResponse<Committee>>(
      `committees/${variables.id}`
    );
    return response.data.data!;
  },
});
