'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';

import { useGetProfile } from '@/api/auth/use-get-profile';
import { useCurrentUser } from '@/lib/stores/use-current-user';

type RolesContextType = {
  roles: string[];
  isLoading: boolean;
};

const RolesContext = createContext<RolesContextType | undefined>(undefined);

function RolesProvider({ children }: React.PropsWithChildren) {
  const { data, isLoading } = useGetProfile();
  const { setUser, user } = useCurrentUser();

  // Adjust depending on your API shape
  const roles: string[] = useMemo(() => data?.data?.roles ?? [], [data]);

  useEffect(() => {
    if (data && !isLoading) {
      setUser({
        ...data.data!,
        hasPassword: user?.hasPassword!,
      });
    }
  }, [data, isLoading, setUser]);

  return (
    <RolesContext.Provider value={{ roles, isLoading }}>
      {children}
    </RolesContext.Provider>
  );
}

export function useRoles() {
  const context = useContext(RolesContext);
  if (context === undefined) {
    throw new Error('useRoles must be used within a RolesProvider');
  }
  return context;
}

export default RolesProvider;
