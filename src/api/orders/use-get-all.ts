import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import api from '../common/client';

import type { Product } from '../products/types';
import type { User } from '@/types';

export type OrderItem = {
  id: string;
  productId: string;
  quantity: number;
  status: string;
  orderId: string;
  product: Product;
};

export type Order = {
  id: string;
  adminId: string;
  createdAt: Date;
  userId: string;
  status: string;
  user?: User;
  orderItems?: OrderItem[];
};

type Response = Order[];
type Variables = void;

export const useGetAllOrders = createQuery<Response, Variables, AxiosError>({
  queryKey: ['orders'],
  fetcher: () => {
    return api
      .get(`admin/orders?include=user,orderItems.product`)
      .then((response) => response.data.data);
  },
});
