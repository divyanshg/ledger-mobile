import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type PendingCheque } from './types';

type Response = APIResponse<PendingCheque[]>;
type Variables = {
  accountId: string;
};

export const useGetPendingCheques = createQuery<Response, Variables, APIError>({
  queryKey: ['pending-cheques'],
  fetcher: (variables) => {
    return api
      .get(`ledger/pending-cheques/${variables.accountId}`)
      .then((response) => response.data);
  },
});
