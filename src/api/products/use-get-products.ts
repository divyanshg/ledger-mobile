import { createQuery } from 'react-query-kit';

import api from '@/api/common/client';
import { type APIError, type APIResponse } from '@/types';

import { type Product } from './types';

type Response = APIResponse<Product[]>;
type Variables = void;

export const useGetProducts = createQuery<Response, Variables, APIError>({
  queryKey: ['products'],
  fetcher: () => {
    return api.get(`products`).then((response) => response.data);
  },
});
