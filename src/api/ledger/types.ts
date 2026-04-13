import { type Attachment } from '@/api/upload/types';
import { type User } from '@/types';

export type LedgerEntry = {
  id: string;
  credit: number;
  debit: number;
  balance: number;
  type: string;
  billType: string;
  description: string | null;
  reference: string | null;
  metadata: Record<string, unknown> | null;
  processedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  accountId: string;
  isApproved: boolean;
  editAllowed: boolean;
  isInterestEntry: boolean;
  stage: 'A' | 'B' | 'C';
  paymentMode?: 'CASH' | 'CHEQUE' | 'E_TRANSFER';
  transactionDate?: string | null;
  isPendingDate?: boolean;
  attachments?: Attachment[];
  history: BaseTransaction[];
  notes: TransactionNote[];
  user: {
    id: string;
    firstName: string;
    middleName: string;
    lastName: string;
  };
};

export interface TransactionNote {
  id: string;
  createdAt: Date;
  transactionId: string | null;
  fromUserId: string;
  from: User;
  isSeen: boolean;
  content: string;
}

export interface BaseTransaction {
  id: string;
  amount: number;
  description: string;
  type: 'PURCHASE' | 'PAYMENT';
  billType: 'GST' | 'NON_GST' | 'FINAL';
  paymentMode?: 'CASH' | 'CHEQUE' | 'E_TRANSFER';
  reference?: string;
  createdAt: string;
  transactionDate?: string | null;
  accountId?: string;
}

export type AdjustedTransaction = {
  id: string;
  accountId: string;
  amount: number;
  pending: number;
  paid: number;
  createdAt: Date;
  transactionDate?: Date | string | null;
  description?: string;
  type: string;
  billType: string;
  reference?: string;
  paymentAllocations: PaymentAllocation[];
  attachments?: Attachment[];
};

export type PaymentAllocation = {
  paymentId: string;
  amount: number;
  paymentDate: Date;
  paymentMode: string;
  reference?: string;
};

export type Payment = {
  id: string;
  amount: number;
  type: string;
  billType: string;
  description: string | null;
  reference: string | null;
  metadata: Record<string, unknown> | null;
  processedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  accountId: string;
};

export type ChequeStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type PendingCheque = {
  id: string;
  currentVersion: BaseTransaction & {
    metadata?: {
      status?: ChequeStatus;
      reason?: string;
      rejectedAt?: string;
    } | null;
  };
};
