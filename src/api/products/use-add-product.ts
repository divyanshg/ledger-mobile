import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import { queryClient } from '../common/api-provider';
import api from '../common/client';

export type CreateProductDto = {
  name: string;
  description?: string;
  price: number;
  image?: string;
  images?: string[];
};

export type Product = {
  id: string;
  createdAt: Date;
  adminId: string;
  name: string;
  description: string | null;
  updatedAt: Date;
  price: number;
  image: string | null;
};

type Variables = CreateProductDto;
type Response = Product;

export const useAddProduct = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) =>
    api({
      url: 'products',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['admin-products'] });
  },
});
