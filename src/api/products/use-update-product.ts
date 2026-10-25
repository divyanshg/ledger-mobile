import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { queryClient } from '../common/api-provider';
import api from '../common/client';
import type { Product } from './types';

export type UpdateProductDto = {
  name?: string;
  description?: string;
  price?: number;
  image?: string;
  images?: string[];
};

type Variables = { id: string } & UpdateProductDto;

export const useUpdateProduct = createMutation<Product, Variables, AxiosError>({
  mutationFn: async ({ id, ...dto }) =>
    api({
      url: `products/${id}`,
      method: 'PATCH',
      data: dto,
    }).then((response) => response.data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
  },
});
