import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import api from '../common/client';

type Response = {
  you_will_get: number;
  you_will_give: number;
};
type Variables = void;

export const useGetOverview = createQuery<Response, Variables, AxiosError>({
  queryKey: ['balance-overview'],
  fetcher: () => {
    return api.get(`/accounts/overview`).then((response) => response.data.data);
  },
  initialData: {
    you_will_get: 0,
    you_will_give: 0,
  },
});
