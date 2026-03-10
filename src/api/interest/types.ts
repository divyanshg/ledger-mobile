export type InterestFrequency = 'DAILY' | 'MONTHLY';

export type InterestPaymentMode =
  | 'CASH'
  | 'CHEQUE'
  | 'UPI'
  | 'BANK_TRANSFER'
  | 'OTHER';

export type InterestPayment = {
  id: string;
  interestEntryId: string;
  interestConfigId: string;
  accountId: string;
  amount: number;
  paymentDate: string;
  paymentMode: InterestPaymentMode;
  reference: string | null;
  note: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
};

export type PrincipalPayment = {
  id: string;
  interestConfigId: string;
  accountId: string;
  amount: number;
  paymentDate: string;
  paymentMode: InterestPaymentMode;
  remainingPrincipal: number;
  reference: string | null;
  note: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
};

export type InterestConfiguration = {
  id: string;
  accountId: string;
  principalAmount: number;
  interestRate: number;
  frequency: InterestFrequency;
  isActive: boolean;
  startDate: string;
  endDate: string | null;
  completedAt: string | null;
  description: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, unknown> | null;
  principalPayments?: PrincipalPayment[];
};

export type InterestEntry = {
  id: string;
  interestConfigId: string;
  accountId: string;
  amount: number;
  periodStart: string;
  periodEnd: string;
  isPosted: boolean;
  isPaid: boolean;
  paidAt: string | null;
  ledgerEntryId: string | null;
  calculatedAt: string;
  createdAt: string;
  updatedAt: string;
  // Payment tracking
  payments?: InterestPayment[];
  totalPaid?: number;
  remainingAmount?: number;
};

export type CreateInterestConfigRequest = {
  accountId: string;
  principalAmount: number;
  interestRate: number;
  frequency: InterestFrequency;
  isActive: boolean;
  startDate: string;
  description?: string;
};

export type UpdateInterestConfigRequest = Partial<
  Omit<CreateInterestConfigRequest, 'accountId'>
>;

export type InterestConfigResponse = {
  success: boolean;
  data: InterestConfiguration;
  message: string;
};

export type InterestConfigsResponse = {
  success: boolean;
  data: InterestConfiguration[];
  message: string;
};

export type InterestEntriesResponse = {
  success: boolean;
  data: InterestEntry[];
  totalAmount: number;
  message: string;
};

// Payment Request Types
export type CreateInterestPaymentRequest = {
  entryId: string;
  amount: number;
  paymentDate: string;
  paymentMode: InterestPaymentMode;
  reference?: string;
  note?: string;
};

export type BulkPaymentItem = {
  entryId: string;
  amount: number;
};

export type BulkInterestPaymentRequest = {
  payments: BulkPaymentItem[];
  paymentDate: string;
  paymentMode: InterestPaymentMode;
  reference?: string;
  note?: string;
};

export type CreatePrincipalPaymentRequest = {
  configId: string;
  amount: number;
  paymentDate: string;
  paymentMode: InterestPaymentMode;
  reference?: string;
  note?: string;
  newInterestRate?: number;
};

export type CreateAdvancePaymentRequest = {
  configId: string;
  periodsCount: number;
  paymentDate: string;
  paymentMode: InterestPaymentMode;
  reference?: string;
  note?: string;
};

export type CompleteConfigRequest = {
  completionDate?: string;
};

// Payment Response Types
export type InterestPaymentResponse = {
  payment: InterestPayment;
  isFullyPaid: boolean;
  totalPaid: number;
  remainingAmount: number;
};

export type BulkPaymentResult = {
  entryId: string;
  paymentId: string;
  amount: number;
  isFullyPaid: boolean;
};

export type BulkInterestPaymentResponse = {
  totalPayments: number;
  totalAmount: number;
  results: BulkPaymentResult[];
};

export type PrincipalPaymentResponse = {
  payment: PrincipalPayment;
  previousPrincipal: number;
  remainingPrincipal: number;
  previousInterestRate?: number;
  newInterestRate?: number;
};

export type AdvancePaymentPeriod = {
  entryId: string;
  periodStart: string;
  periodEnd: string;
  amount: number;
};

export type AdvancePaymentResponse = {
  configId: string;
  accountId: string;
  totalEntriesCreated: number;
  totalAmountPaid: number;
  periodsPrePaid: AdvancePaymentPeriod[];
};

export type CompleteConfigSummary = {
  totalInterestDue: number;
  totalInterestPaid: number;
  totalInterestUnpaid: number;
  totalPrincipalPaid: number;
  remainingPrincipal: number;
};

export type CompleteConfigResponse = {
  configId: string;
  completedAt: string;
  finalInterestCalculated: number;
  totalEntriesCreated: number;
  summary: CompleteConfigSummary;
};

export type PaymentHistorySummary = {
  totalInterestPaid: number;
  totalPrincipalPaid: number;
  totalPayments: number;
};

export type PaymentHistoryResponse = {
  configId: string;
  interestPayments: InterestPayment[];
  principalPayments: PrincipalPayment[];
  summary: PaymentHistorySummary;
};
