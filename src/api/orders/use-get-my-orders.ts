import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import api from '../common/client';
import type { Order } from './use-get-all';

type Response = Order[];
type Variables = void;

export const useGetMyOrders = createQuery<Response, Variables, AxiosError>({
  queryKey: ['my-orders'],
  fetcher: () => {
    return api
      .get(`orders/my-orders?include=orderItems.product`)
      .then((response) => response.data.data);
  },
});
