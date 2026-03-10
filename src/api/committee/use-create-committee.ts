import { router } from 'expo-router';
import { createMutation } from 'react-query-kit';

import { queryClient } from '@/api/common/api-provider';
import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Committee, type CreateCommitteeInput } from './types';

type Variables = CreateCommitteeInput;
type Response = Committee;

export const useCreateCommittee = createMutation<Response, Variables, APIError>(
  {
    mutationFn: async (variables) => {
      const response = await api.post<APIResponse<Committee>>(
        'committees',
        variables
      );
      return response.data.data!;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['committees'],
      });
      router.back();
    },
  }
);
