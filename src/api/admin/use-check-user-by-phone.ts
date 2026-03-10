import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

type Response = {
  exists: boolean;
  user?: {
    id: string;
    firstName: string;
    middleName: string | null;
    lastName: string | null;
    phoneNumber: string;
    email: string | null;
    profilePictureUrl?: string | null;
    accountId?: string;
  };
};

type Variables = {
  phoneNumber: string;
};

export const useCheckUserByPhone = createQuery<Response, Variables, APIError>({
  queryKey: ['check-user-by-phone'],
  fetcher: async (variables) => {
    const response = await api.get<APIResponse<Response>>(
      `admin/check-user-by-phone?phoneNumber=${encodeURIComponent(variables.phoneNumber)}`
    );
    return response.data.data!;
  },
});
