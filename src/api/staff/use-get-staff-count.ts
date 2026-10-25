import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Response = APIResponse<number>;
type Variables = void;

export const useGetStaffCount = createQuery<Response, Variables, APIError>({
  queryKey: ['staff-count'],
  fetcher: () => {
    return api.get('/staff/count').then((response) => response.data);
  },
});
