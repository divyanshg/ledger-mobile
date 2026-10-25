import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { queryClient } from '@/api/common/api-provider';

import { _storage } from '../storage';
import { resetUser } from '../stores';
import { createSelectors } from '../utils';
import type { TokenType } from './utils';

export type Scope = 'CONSUMER' | 'MERCHANT_ADMIN';

interface AuthState {
  scope: Scope;
  token: TokenType | null;
  status: 'idle' | 'signOut' | 'signIn' | 'authenticating';
  phone_number: string | null;
  userExists: boolean;
  isLocalAuthEnabled: boolean;
  setScope: (scope: Scope) => void;
  signIn: (data: TokenType | null) => void;
  signOut: () => void;
  setPhoneNumber: (number: string) => void;
  setUserExists: (data: boolean) => void;
  setLocalAuth: (status: boolean) => void;
  authenticateAndRestoreSession: () => Promise<void>;
}

const storage = _storage('auth-storage');

const _useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      scope: 'CONSUMER',
      status: 'idle',
      token: null,
      userExists: false,
      isLocalAuthEnabled: false,
      phone_number: null,

      setScope: (scope) => {
        set({
          scope,
        });
      },

      setPhoneNumber: (number) => {
        set({
          phone_number: number,
        });
      },

      signIn: (token) => {
        set({ status: 'signIn', token });
        queryClient.invalidateQueries();
      },

      signOut: () => {
        set({
          status: 'signOut',
          token: null,
          userExists: false,
          phone_number: null,
        });
        queryClient.clear();
        resetUser();
      },

      setUserExists: (userExists) => {
        set({ userExists });
      },

      setLocalAuth: (status) => {
        set({
          isLocalAuthEnabled: status,
        });
      },

      authenticateAndRestoreSession: async () => {
        const userExists = get().userExists;
        const status = get().status;

        if (status === 'idle' && !userExists) {
          set({ status: 'signOut' });
        }

        if (
          (status === 'signIn' && !userExists) ||
          (status === 'signOut' && userExists)
        ) {
          set({
            status: 'signOut',
            token: null,
            phone_number: null,
            userExists: false,
          });
          resetUser();
        }

        if (!['signIn', 'signOut', 'idle'].includes(status)) {
          set({ status: 'idle' });
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => storage),
    }
  )
);

export const useAuth = createSelectors(_useAuth);

// Convenience exports
export const signOut = () => _useAuth.getState().signOut();
export const signIn = (token: TokenType) => _useAuth.getState().signIn(token);
export const authenticateAndRestoreSession = () =>
  _useAuth.getState().authenticateAndRestoreSession();
