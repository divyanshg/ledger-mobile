import { createQuery } from 'react-query-kit';

import { type User } from '@/types';

import api from '../common/client';
import { type APIError, type APIResponse } from '../types';

type Response = APIResponse<User>;
type Variables = void;

export const useGetProfile = createQuery<Response, Variables, APIError>({
  queryKey: ['user-profile'],
  fetcher: () => {
    return api.get(`/auth/me`).then((response) => response.data);
  },
  refetchInterval: 10000, // in milliseconds (10 seconds)
});
