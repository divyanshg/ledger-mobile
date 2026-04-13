import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type User } from '@/types';

import { _storage } from '../storage';

interface CurrentUserState {
  user: (User & { hasPassword: boolean }) | null;
  activeProfileId: string | null;
  setUser: (user: User & { hasPassword: boolean }) => void;
  setActiveProfileId: (profileId: string | null) => void;
  resetUser: () => void;
}

const storage = _storage('user-storage');

export const useCurrentUser = create<CurrentUserState>()(
  persist(
    (set) => ({
      user: null,
      activeProfileId: null,
      setUser: (user) => {
        set({ user });
      },
      setActiveProfileId: (profileId) => {
        set({ activeProfileId: profileId });
      },
      resetUser: () => {
        set({ user: null, activeProfileId: null });
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => storage),
    }
  )
);

export const resetUser = () => useCurrentUser.getState().resetUser();
