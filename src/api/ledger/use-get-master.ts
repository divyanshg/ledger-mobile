import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type LedgerEntry } from './types';

type Response = APIResponse<LedgerEntry[]>;

export const useGetMasterLedger = createQuery<Response, void, APIError>({
  queryKey: ['master-ledger'],
  fetcher: () => {
    return api.get(`ledger/master`).then((response) => response.data);
  },
});
