import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import api from '../common/client';
import { type Product } from './types';

type Response = Product[];
type Variables = {
  accountId: string;
};

export const useGetForAdmin = createQuery<Response, Variables, AxiosError>({
  queryKey: ['admin-products'],
  fetcher: (variables) => {
    return api
      .get(`products/for-admin/${variables.accountId}`)
      .then((response) => response.data.data);
  },
});
