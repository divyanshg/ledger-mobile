import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type CommitteeRound } from './types';

type Response = CommitteeRound[];
type Variables = {
  committeeId: string;
};

export const useGetCommitteeRounds = createQuery<Response, Variables, APIError>(
  {
    queryKey: ['committee-rounds'],
    fetcher: async (variables) => {
      const response = await api.get<APIResponse<CommitteeRound[]>>(
        `committees/${variables.committeeId}/rounds`
      );
      return response.data.data!;
    },
  }
);
