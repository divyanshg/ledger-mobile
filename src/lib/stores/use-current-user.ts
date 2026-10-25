import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type User } from '@/types';

import { _storage } from '../storage';

interface CurrentUserState {
  user: (User & { hasPassword: boolean }) | null;
  activeProfileId: string | null;
  // Which admin this user's AGENT profile currently acts for, when linked
  // to more than one admin. Separate from activeProfileId (that picks a
  // ROLE; this picks a parent-scope within the AGENT role).
  activeAgentAdminId: string | null;
  setUser: (user: User & { hasPassword: boolean }) => void;
  setActiveProfileId: (profileId: string | null) => void;
  setActiveAgentAdminId: (adminUserId: string | null) => void;
  resetUser: () => void;
}

const storage = _storage('user-storage');

export const useCurrentUser = create<CurrentUserState>()(
  persist(
    (set) => ({
      user: null,
      activeProfileId: null,
      activeAgentAdminId: null,
      setUser: (user) => {
        set({ user });
      },
      setActiveProfileId: (profileId) => {
        set({ activeProfileId: profileId });
      },
      setActiveAgentAdminId: (adminUserId) => {
        set({ activeAgentAdminId: adminUserId });
      },
      resetUser: () => {
        set({ user: null, activeProfileId: null, activeAgentAdminId: null });
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => storage),
    }
  )
);

export const resetUser = () => useCurrentUser.getState().resetUser();
