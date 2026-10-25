import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

export type ReferralTreeNode = {
  id: string;
  name: string;
  roles: string[];
  isActive: boolean;
  createdAt: string;
  referralCode: string | null;
  usageCount: number;
  maxUsage: number | null;
  children: ReferralTreeNode[];
};

type Response = APIResponse<ReferralTreeNode>;

export const useGetReferralTree = createQuery<Response, void, APIError>({
  queryKey: ['referral-tree'],
  fetcher: () => api.get('users/referral-tree').then((res) => res.data),
  refetchOnWindowFocus: false,
});
