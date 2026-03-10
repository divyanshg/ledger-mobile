import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type LedgerEntry } from './types';

export type GetEntriesVariables = {
  id: string; //account id
  interestEntries?: boolean;
};

export type EntriesResponse = APIResponse<{
  gst: LedgerEntry[];
  non_gst: LedgerEntry[];
  final: LedgerEntry[];
}>;

export const useGetEntries = createQuery<
  EntriesResponse,
  GetEntriesVariables,
  APIError
>({
  queryKey: ['account-entries'],
  fetcher: (variables) => {
    return api
      .get(`ledger/transactions/${variables.id}/entries`, {
        params: {
          interestEntries: variables.interestEntries,
        },
      })
      .then((response) => response.data);
  },
});
