import { User } from "@/types";

export interface Account {
  user: Pick<User, "id" | "firstName" | "lastName" | "middleName">;
  admin: Pick<User, "id" | "firstName" | "lastName" | "middleName">;
  isActive: boolean;
  isFrozen: boolean;
  createdAt: string;
  updatedAt: string;
  currency: string;
  balance: string;
  userId: string;
  adminId: string;
  id: string;
  _count: {
    transactions: number;
  };
}
