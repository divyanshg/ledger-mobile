import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

export type AssignableAccount = {
  accountId: string;
  name: string;
  assignedAgentUserId: string | null;
};

type Response = APIResponse<AssignableAccount[]>;
type Variables = { adminId: string };

// DISTRIBUTOR-only: a minimal account list for one of their referred
// admins, for the "reassign which agent collects from this account" flow.
export const useGetAccountsForAssignment = createQuery<
  Response,
  Variables,
  APIError
>({
  queryKey: ['admin-accounts-for-assignment'],
  fetcher: (variables) =>
    api
      .get(`admin/${variables.adminId}/accounts-for-assignment`)
      .then((response) => response.data),
});
