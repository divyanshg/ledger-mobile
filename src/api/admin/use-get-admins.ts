import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse, type User } from '@/types';

type Response = APIResponse<User[]>;
type Variables = {
  role: 'ADMIN' | 'DISTRIBUTOR' | 'REFERRAL_PARTNER';
};

export const useGetAllAdmins = createQuery<Response, Variables, APIError>({
  queryKey: ['admins'],
  fetcher: (variables) => {
    return api
      .get(`admin?role=${variables.role ?? 'ADMIN'}`)
      .then((response) => response.data);
  },
  refetchOnWindowFocus: false,
});
