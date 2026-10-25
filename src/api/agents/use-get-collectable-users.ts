import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

export type CollectableUser = {
  accountId: string;
  userId: string;
  name: string;
  phoneNumber: string | null;
  outstanding: string;
  pendingAmount: string;
  collectedAmount: string;
};

type Response = APIResponse<CollectableUser[]>;
type Variables = void;

export const useGetCollectableUsers = createQuery<
  Response,
  Variables,
  APIError
>({
  queryKey: ['agent-collectable-users'],
  fetcher: () => {
    return api.get('/agents/users').then((response) => response.data);
  },
});
