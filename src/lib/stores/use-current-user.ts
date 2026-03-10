import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type User } from '@/types';

import { _storage } from '../storage';

interface CurrentUserState {
  user: (User & { hasPassword: boolean }) | null;
  setUser: (user: User & { hasPassword: boolean }) => void;
  resetUser: () => void;
}

const storage = _storage('user-storage');

export const useCurrentUser = create<CurrentUserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => {
        set({ user });
      },
      resetUser: () => {
        set({ user: null });
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => storage),
    }
  )
);

export const resetUser = () => useCurrentUser.getState().resetUser();
