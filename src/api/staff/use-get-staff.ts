import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

export type StaffMember = {
  id: string;
  userId: string;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  isActive: boolean;
  createdAt: string;
  phoneNumber: string | null;
  staffLinkCreatedAt: string;
};

type Response = APIResponse<StaffMember[]>;
type Variables = void;

export const useGetStaff = createQuery<Response, Variables, APIError>({
  queryKey: ['staff-members'],
  fetcher: () => {
    return api.get('/staff').then((response) => response.data);
  },
});
