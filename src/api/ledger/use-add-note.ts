import { createMutation } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { queryClient } from '../common';

type Variables = {
  txnId: string;
  accountId: string;
  content: string;
};
type Response = APIResponse<{
  id: true;
}>;

export const useAddNote = createMutation<Response, Variables, APIError>({
  mutationFn: async (variables) =>
    api({
      url: 'ledger/transaction/add-note',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ['account-entries'],
    });
  },
});
