import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError } from '@/types';

import { type LedgerEntry } from './types';

export type GetEntryVariables = {
  accountId: string;
  txnId: string;
};

type Response = LedgerEntry;

export const useGetEntry = createQuery<Response, GetEntryVariables, APIError>({
  queryKey: ['ledger-entry'],
  fetcher: (variables) => {
    return api
      .get(`ledger/transaction/${variables.txnId}`)
      .then((response) => response.data.data);
  },
});
