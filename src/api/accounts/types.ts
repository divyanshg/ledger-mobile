import { type User } from '@/types';

type AccountUser = Pick<
  User,
  | 'id'
  | 'firstName'
  | 'lastName'
  | 'middleName'
  | 'authIds'
  | 'profilePictureUrl'
> & {
  roles: string[];
};

export interface Account {
  user: AccountUser;
  admin: AccountUser;
  /** Set by the admin – their custom label for this user */
  adminDisplayName: string | null;
  /** Set by the user – their custom label for this admin */
  userDisplayName: string | null;
  isActive: boolean;
  isFrozen: boolean;
  createdAt: string;
  updatedAt: string;
  currency: string;
  balance: string;
  userId: string;
  adminId: string;
  id: string;
  adminProfileId: string;
  assignedAgentUserId: string | null;
  _count: {
    transactions: number;
  };
}
