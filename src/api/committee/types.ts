import { type Account } from '@/api/accounts';
import { type User } from '@/types';

export type CommitteeStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'DRAFT';

export type CommitteePaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE';

export interface CommitteeMember {
  id: string;
  committeeId: string;
  accountId: string;
  account: Account;
  joinedAt: string;
  position: number | null; // The position in which they will receive the pot (if decided)
  hasReceivedPot: boolean;
  potReceivedAt: string | null;
  status: 'ACTIVE' | 'WITHDRAWN' | 'REMOVED';
  createdAt: string;
  updatedAt: string;
}

export interface CommitteeRound {
  id: string;
  committeeId: string;
  roundNumber: number;
  scheduledDate: string;
  completedDate: string | null;
  potAmount: number;
  winnerMemberId: string | null;
  winnerMember?: CommitteeMember;
  bidAmount: number | null; // Amount bid by winner (discount offered)
  dividendPerMember: number | null; // Dividend distributed to other members
  status: 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
  createdAt: string;
  updatedAt: string;
}

export interface CommitteeContribution {
  id: string;
  committeeId: string;
  memberId: string;
  member: CommitteeMember;
  roundId: string;
  round: CommitteeRound;
  amount: number;
  dueDate: string;
  paidDate: string | null;
  status: CommitteePaymentStatus;
  ledgerEntryId: string | null; // Link to ledger transaction
  createdAt: string;
  updatedAt: string;
}

export interface Committee {
  id: string;
  name: string;
  description: string | null;
  adminId: string;
  admin: Pick<User, 'id' | 'firstName' | 'lastName' | 'middleName'>;
  totalMembers: number;
  contributionAmount: number; // Fixed monthly contribution
  totalRounds: number; // Usually equals totalMembers
  currentRound: number;
  startDate: string;
  endDate: string | null;
  frequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
  status: CommitteeStatus;
  members: CommitteeMember[];
  rounds?: CommitteeRound[];
  createdAt: string;
  updatedAt: string;
  _count?: {
    members: number;
    rounds: number;
  };
}

export interface CreateCommitteeInput {
  name: string;
  description?: string;
  contributionAmount: number;
  totalMembers: number;
  startDate: string;
  frequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
}

export interface AddCommitteeMemberInput {
  committeeId: string;
  accountId: string;
  position?: number;
}

export interface RecordContributionInput {
  committeeId: string;
  memberId: string;
  roundId: string;
  amount: number;
  paidDate?: string;
}

export interface CompleteRoundInput {
  committeeId: string;
  roundId: string;
  winnerMemberId: string;
  bidAmount?: number;
}

export interface CommitteeSummary {
  totalCommittees: number;
  activeCommittees: number;
  totalContributions: number;
  pendingContributions: number;
}
