import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError } from '@/types';

import { type LedgerEntry } from './types';

export type GetInterestEntriesVariables = {
  accountId: string;
  parentTransactionId: string;
};

type Response = LedgerEntry[];

export const useGetInterestEntries = createQuery<
  Response,
  GetInterestEntriesVariables,
  APIError
>({
  queryKey: ['interest-entries'],
  fetcher: (variables) => {
    return api
      .get(
        `ledger/transactions/${variables.accountId}/interest-entries/${variables.parentTransactionId}`
      )
      .then((response) => response.data.data);
  },
});
