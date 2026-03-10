import type { AxiosError } from 'axios';
import { createQuery } from 'react-query-kit';

import api from '../common/client';

type Response = {
  totalPayments: {
    count: number;
    amount: number;
  };
  totalPurchases: {
    count: number;
    amount: number;
  };
  pendingEntries: number;
  completedEntries: number;
  gstEntries: number;
  nonGstEntries: number;
  finalEntries: number;
  pendingCheques: number;
};
type Variables = {
  from?: string;
  to?: string;
};

export const useGetDashboard = createQuery<Response, Variables, AxiosError>({
  queryKey: ['dashboard'],
  fetcher: ({ from, to }) => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);

    return api
      .get(`/accounts/dashboard?${params.toString()}`)
      .then((response) => response.data.data);
  },
  // initialData: {
  //   totalPayments: 0,
  //   totalPurchases: 0,
  //   pendingEntries: 0,
  //   completedEntries: 0,
  //   gstEntries: 0,
  //   nonGstEntries: 0,
  //   finalEntries: 0,
  //   pendingCheques: 0,
  // },
});

type MetricVariables = {
  from?: string;
  to?: string;
  metricType: string;
};

export const useGetDashboardMetrics = createQuery<
  Response,
  MetricVariables,
  AxiosError
>({
  queryKey: ['dashboard-metrics'],
  fetcher: (variables) => {
    const params = new URLSearchParams();
    if (variables.from) params.append('from', variables.from);
    if (variables.to) params.append('to', variables.to);
    if (variables.metricType) params.append('metricType', variables.metricType);

    return api
      .get(`/accounts/dashboard-metrics?${params.toString()}`)
      .then((response) => response.data.data);
  },
});
