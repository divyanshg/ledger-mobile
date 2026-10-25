import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

export type PendingCollection = {
  id: string;
  accountId: string;
  amount: string;
  remarks: string | null;
  previousBalance: string;
  balanceAfter: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
  createdAt: string;
  transaction: { currentVersion: { type: 'PAYMENT' | 'PURCHASE' } | null };
  agentUser: {
    id: string;
    firstName: string;
    lastName: string | null;
  };
  account: {
    id: string;
    userProfile: {
      user: {
        id: string;
        firstName: string;
        lastName: string | null;
      };
    };
  };
};

type Response = APIResponse<PendingCollection[]>;
type Variables = void;

export const useGetPendingCollections = createQuery<
  Response,
  Variables,
  APIError
>({
  queryKey: ['pending-collections'],
  fetcher: () => {
    return api.get('/collections/pending').then((response) => response.data);
  },
});
