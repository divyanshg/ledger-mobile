'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';

import { useGetProfile } from '@/api/auth/use-get-profile';
import { useCurrentUser } from '@/lib/stores/use-current-user';
import { type UserProfile } from '@/types';

type RolesContextType = {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  activeRole: string | null;
  setActiveProfile: (profile: UserProfile) => void;
  roles: string[];
  isLoading: boolean;
};

const RolesContext = createContext<RolesContextType | undefined>(undefined);

function RolesProvider({ children }: React.PropsWithChildren) {
  const { data, isLoading } = useGetProfile();
  const { setUser, user, activeProfileId, setActiveProfileId } = useCurrentUser();

  const profiles: UserProfile[] = useMemo(
    () => data?.data?.profiles ?? [],
    [data]
  );

  const roles: string[] = useMemo(
    () => [...new Set(profiles.map((p) => p.role.name))],
    [profiles]
  );

  const activeProfile: UserProfile | null = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null,
    [profiles, activeProfileId]
  );

  const activeRole: string | null = activeProfile?.role.name ?? null;

  useEffect(() => {
    if (data && !isLoading) {
      setUser({
        ...data.data!,
        hasPassword: user?.hasPassword!,
      });
    }
  }, [data, isLoading, setUser]);

  // Auto-initialize or correct activeProfileId whenever profiles change
  useEffect(() => {
    if (profiles.length === 0) return;

    if (activeProfileId === null) {
      // First-time init: default to the default profile, or first
      const defaultProfile =
        profiles.find((p) => p.isDefault) ?? profiles[0];
      setActiveProfileId(defaultProfile.id);
    } else if (!profiles.find((p) => p.id === activeProfileId)) {
      // Stored profile was removed — reset to the default/first
      const defaultProfile =
        profiles.find((p) => p.isDefault) ?? profiles[0];
      setActiveProfileId(defaultProfile.id);
    }
  }, [profiles, activeProfileId, setActiveProfileId]);

  function setActiveProfile(profile: UserProfile) {
    setActiveProfileId(profile.id);
  }

  return (
    <RolesContext.Provider
      value={{ profiles, activeProfile, activeRole, setActiveProfile, roles, isLoading }}
    >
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

