import { createMutation, createQuery } from 'react-query-kit';

import { queryClient } from '@/api';
import type { APIError } from '@/types';

import api from '../common/client';
import type {
  AdvancePaymentResponse,
  BulkInterestPaymentRequest,
  BulkInterestPaymentResponse,
  CompleteConfigRequest,
  CompleteConfigResponse,
  CreateAdvancePaymentRequest,
  CreateInterestConfigRequest,
  CreateInterestPaymentRequest,
  CreatePrincipalPaymentRequest,
  InterestConfigResponse,
  InterestConfigsResponse,
  InterestEntriesResponse,
  InterestEntry,
  InterestPaymentResponse,
  PaymentHistoryResponse,
  PrincipalPaymentResponse,
  UpdateInterestConfigRequest,
} from './types';

export * from './types';

// Create Interest Entry
export const useCreateInterest = createMutation<
  InterestConfigResponse,
  CreateInterestConfigRequest,
  APIError
>({
  mutationFn: async (variables) =>
    api({
      url: 'interest/configurations',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations', variables.accountId],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations'],
    });
  },
});

// Get all Interest Entries for an account
export type GetInterestConfigsVariables = {
  accountId: string;
};

export const useGetInterestConfigs = createQuery<
  InterestConfigsResponse,
  GetInterestConfigsVariables,
  APIError
>({
  queryKey: ['interest-configurations'],
  fetcher: (variables) => {
    return api
      .get(`interest/configurations/${variables.accountId}`)
      .then((response) => response.data);
  },
});

// Get single Interest Entry
export type GetInterestConfigVariables = {
  id: string;
};

export const useGetInterestConfig = createQuery<
  InterestConfigResponse,
  GetInterestConfigVariables,
  APIError
>({
  queryKey: ['interest-configuration'],
  fetcher: (variables) => {
    return api
      .get(`interest/configurations/single/${variables.id}`)
      .then((response) => response.data);
  },
});

// Update Interest Entry
export type UpdateInterestVariables = {
  id: string;
  data: UpdateInterestConfigRequest;
};

export const useUpdateInterest = createMutation<
  InterestConfigResponse,
  UpdateInterestVariables,
  APIError
>({
  mutationFn: async ({ id, data }) =>
    api({
      url: `interest/configurations/${id}`,
      method: 'PATCH',
      data,
    }).then((response) => response.data),
  onSuccess: (response) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations', response.data.accountId],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations'],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-configuration', response.data.id],
    });
  },
});

// Delete Interest Entry (soft delete)
export type DeleteInterestVariables = {
  id: string;
};

export const useDeleteInterest = createMutation<
  InterestConfigResponse,
  DeleteInterestVariables,
  APIError
>({
  mutationFn: async ({ id }) =>
    api({
      url: `interest/configurations/${id}`,
      method: 'DELETE',
    }).then((response) => response.data),
  onSuccess: (response) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations', response.data.accountId],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations'],
    });
  },
});

// Get interest entries for an account
export type GetInterestEntriesVariables = {
  accountId: string;
  configId?: string;
};

export const useGetInterestEntries = createQuery<
  InterestEntriesResponse,
  GetInterestEntriesVariables,
  APIError
>({
  queryKey: ['interest-entries'],
  fetcher: (variables) => {
    const url = variables.configId
      ? `interest/entries/${variables.accountId}/${variables.configId}`
      : `interest/entries/${variables.accountId}`;
    return api.get(url).then((response) => response.data);
  },
});

// Calculate interest for a configuration
export type CalculateInterestVariables = {
  configId: string;
  periodStart?: string;
  periodEnd?: string;
};

export const useCalculateInterest = createMutation<
  InterestEntriesResponse,
  CalculateInterestVariables,
  APIError
>({
  mutationFn: async (variables) =>
    api({
      url: 'interest/entries/calculate',
      method: 'POST',
      data: variables,
    }).then((response) => response.data),
  onSuccess: (_) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-entries'],
    });
  },
});

// Mark interest entry as paid (legacy - use recordInterestPayment instead)
export type MarkInterestEntryPaidVariables = {
  entryId: string;
  accountId: string;
};

export const useMarkInterestEntryPaid = createMutation<
  { success: boolean; message: string },
  MarkInterestEntryPaidVariables,
  APIError
>({
  mutationFn: async ({ entryId }) =>
    api({
      url: `interest/entries/${entryId}/mark-paid`,
      method: 'POST',
    }).then((response) => response.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-entries'],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-entries', variables.accountId],
    });
  },
});

// ==================== Payment Recording Hooks ====================

// Record a single interest payment (supports partial payments)
export type RecordInterestPaymentVariables = CreateInterestPaymentRequest & {
  accountId: string;
  configId: string;
};

export const useRecordInterestPayment = createMutation<
  InterestPaymentResponse,
  RecordInterestPaymentVariables,
  APIError
>({
  mutationFn: async ({ accountId, configId, ...data }) =>
    api({
      url: 'interest/payments',
      method: 'POST',
      data,
    }).then((response) => response.data.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-entries'],
    });
    queryClient.invalidateQueries({
      queryKey: [
        'interest-entries-with-payments',
        { accountId: variables.accountId, configId: variables.configId },
      ],
    });
    queryClient.invalidateQueries({
      queryKey: ['payment-history', { configId: variables.configId }],
    });
  },
});

// Record bulk interest payments
export type RecordBulkInterestPaymentVariables = BulkInterestPaymentRequest & {
  accountId: string;
  configId: string;
};

export const useRecordBulkInterestPayment = createMutation<
  BulkInterestPaymentResponse,
  RecordBulkInterestPaymentVariables,
  APIError
>({
  mutationFn: async ({ accountId, configId, ...data }) =>
    api({
      url: 'interest/payments/bulk',
      method: 'POST',
      data,
    }).then((response) => response.data.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-entries'],
    });
    queryClient.invalidateQueries({
      queryKey: [
        'interest-entries-with-payments',
        { accountId: variables.accountId, configId: variables.configId },
      ],
    });
    queryClient.invalidateQueries({
      queryKey: ['payment-history', { configId: variables.configId }],
    });
  },
});

// Record a principal payment
export type RecordPrincipalPaymentVariables = CreatePrincipalPaymentRequest & {
  accountId: string;
};

export const useRecordPrincipalPayment = createMutation<
  PrincipalPaymentResponse,
  RecordPrincipalPaymentVariables,
  APIError
>({
  mutationFn: async ({ accountId, ...data }) =>
    api({
      url: 'interest/principal-payments',
      method: 'POST',
      data,
    }).then((response) => response.data.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations', variables.accountId],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations'],
    });
    queryClient.invalidateQueries({
      queryKey: ['payment-history', { configId: variables.configId }],
    });
  },
});

// Record advance interest payment
export type RecordAdvancePaymentVariables = CreateAdvancePaymentRequest & {
  accountId: string;
};

export const useRecordAdvancePayment = createMutation<
  AdvancePaymentResponse,
  RecordAdvancePaymentVariables,
  APIError
>({
  mutationFn: async ({ accountId, ...data }) =>
    api({
      url: 'interest/advance-payments',
      method: 'POST',
      data,
    }).then((response) => response.data.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-entries'],
    });
    queryClient.invalidateQueries({
      queryKey: [
        'interest-entries-with-payments',
        { accountId: variables.accountId, configId: variables.configId },
      ],
    });
    queryClient.invalidateQueries({
      queryKey: ['payment-history', { configId: variables.configId }],
    });
  },
});

// Mark configuration as complete
export type MarkConfigCompleteVariables = CompleteConfigRequest & {
  configId: string;
  accountId: string;
};

export const useMarkConfigComplete = createMutation<
  CompleteConfigResponse,
  MarkConfigCompleteVariables,
  APIError
>({
  mutationFn: async ({ configId, accountId, ...data }) =>
    api({
      url: `interest/configurations/${configId}/complete`,
      method: 'POST',
      data,
    }).then((response) => response.data.data),
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations', variables.accountId],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-configurations'],
    });
    queryClient.invalidateQueries({
      queryKey: ['interest-entries'],
    });
  },
});

// Get payment history for a configuration
export type GetPaymentHistoryVariables = {
  configId: string;
};

export const useGetPaymentHistory = createQuery<
  PaymentHistoryResponse,
  GetPaymentHistoryVariables,
  APIError
>({
  queryKey: ['payment-history'],
  fetcher: (variables) => {
    return api
      .get(`interest/configurations/${variables.configId}/payments`)
      .then((response) => response.data.data);
  },
});

// Get interest entries with payment details
export type GetEntriesWithPaymentsVariables = {
  accountId: string;
  configId: string;
};

export const useGetEntriesWithPayments = createQuery<
  InterestEntry[],
  GetEntriesWithPaymentsVariables,
  APIError
>({
  queryKey: ['interest-entries-with-payments'],
  fetcher: (variables) => {
    return api
      .get(
        `interest/entries/${variables.accountId}/${variables.configId}/with-payments`
      )
      .then((response) => response.data.data);
  },
});
