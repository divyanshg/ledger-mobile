import { create } from 'zustand';

import { type RegisterVariables } from '@/types';

interface NewUserState {
  newUser: Partial<RegisterVariables & { phone_number: string }>; // Start with Partial to allow step-by-step filling
  setNewUser: (
    user: Partial<RegisterVariables & { phone_number: string }>
  ) => void;
  updateNewUser: (fields: Partial<RegisterVariables>) => void;
  resetNewUser: () => void;
}

export const useNewUser = create<NewUserState>((set) => ({
  newUser: {},

  setNewUser: (user) => set({ newUser: user }),

  updateNewUser: (fields) =>
    set((state) => ({
      newUser: {
        ...state.newUser,
        ...fields,
      },
    })),

  resetNewUser: () => set({ newUser: {} }),
}));
