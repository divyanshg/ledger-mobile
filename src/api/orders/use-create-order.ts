import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { queryClient } from '../common/api-provider';
import api from '../common/client';

export type CreateOrderDto = {
  accountId: string;
  items: {
    productId: string;
    quantity: number;
  }[];
};

type Variables = CreateOrderDto;
type Response = {
  id: string;
  status: string;
  createdAt: Date;
};

export const useCreateOrder = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) =>
    api({
      url: 'products/orders',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    queryClient.invalidateQueries({ queryKey: ['my-orders'] });
  },
});
