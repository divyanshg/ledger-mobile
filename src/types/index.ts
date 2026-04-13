export interface APIResponse<T> {
  code: number;
  message: string;
  data?: T;
}

export interface PaginatedAPIResponse<T> extends APIResponse<T> {
  pagination: {
    totalPages: number;
    totalCount: number;
    currentPage: number;
    limit: number;
  };
}

export type APIError = Omit<APIResponse<void>, 'data'>;

export type Role = {
  id: string;
  userId: string;
  roleId: string;
  scopeType: 'ADMIN' | 'USER';
  scopeId: string | null;
  assignedAt: string; // ISO date string
  role: {
    id: string;
    name: string;
    description: string | null;
  };
};

export type UserProfile = {
  id: string;
  name: string;
  isDefault: boolean;
  role: {
    name: string;
  };
};

// export type User = {
//   id: string;
//   username: string;
//   firstName: string;
//   middleName: string | null;
//   lastName: string;
//   isActive: boolean;
//   createdAt: string; // ISO date string
//   updatedAt: string; // ISO date string
//   roles: Role[];
// };

export interface User {
  id: string;
  username: string;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  roles: string[];
  profiles: UserProfile[];
  resetRequired: boolean;
  referralCode?: {
    code: string;
  };
  authIds: { identifier: string }[];
  profilePictureKey?: string | null;
  profilePictureUrl?: string | null;
}

export enum TransactionTypeEnum {
  PURCHASE,
  PAYMENT,
}

export type TransactionType = typeof TransactionTypeEnum;

export type RegisterVariables = {
  firstName: string;
  middleName?: string | null;
  lastName: string;
  provider: string;
  identifier: string;
  password?: string;
  email?: string;
  role?: string;
  referralCode?: string;
};
