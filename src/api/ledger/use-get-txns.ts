import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type AdjustedTransaction } from './types';

type Variables = {
  id: string; //account id
};

type Response = APIResponse<AdjustedTransaction[]>;

export const useGetTxns = createQuery<Response, Variables, APIError>({
  queryKey: ['account-txns'],
  fetcher: (variables) => {
    return api
      .get(`ledger/transactions/${variables.id}`)
      .then((response) => response.data);
  },
});
