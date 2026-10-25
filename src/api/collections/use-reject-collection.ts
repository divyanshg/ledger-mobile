import { createMutation } from 'react-query-kit';

import { invalidateLedgerQueries } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Variables = {
  collectionId: string;
  reason: string;
};

type Response = APIResponse<{
  message: string;
}>;

export const useRejectCollection = createMutation<
  Response,
  Variables,
  APIError
>({
  mutationFn: async (variables) =>
    (
      await api.post(`/collections/${variables.collectionId}/reject`, {
        reason: variables.reason,
      })
    ).data,
  onSuccess: () => {
    invalidateLedgerQueries();
  },
});
