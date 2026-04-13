import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import api from '../common/client';

type Variables = { orderId: string };
type Response = { id: string; status: string };

export const useMarkOrderProcessed = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationFn: ({ orderId }) =>
    api
      .patch(`admin/orders/${orderId}/process`)
      .then((response) => response.data),
});
