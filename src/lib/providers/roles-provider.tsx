'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { NativeModules } from 'react-native';
import RNRestart from 'react-native-restart';

import { type MyAdmin, useGetMyAdmins } from '@/api/agents';
import { useGetProfile } from '@/api/auth/use-get-profile';
import { queryClient } from '@/api/common/api-provider';
import { useCurrentUser } from '@/lib/stores/use-current-user';
import { type UserProfile } from '@/types';

type RolesContextType = {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  activeRole: string | null;
  setActiveProfile: (profile: UserProfile) => void;
  roles: string[];
  isLoading: boolean;
  // Which admin the AGENT role is currently acting for, when linked to
  // more than one - separate from activeProfile (that picks a role).
  agentAdmins: MyAdmin[];
  activeAgentAdmin: MyAdmin | null;
  setActiveAgentAdmin: (admin: MyAdmin) => void;
};

const RolesContext = createContext<RolesContextType | undefined>(undefined);

// Each role's tab layout (see (index)/_layout.tsx) declares every other
// role's route with `href: null`, so `/` still resolves to the admin index
// screen for these roles - (index)/index.tsx redirects them here instead.
export const ROLE_HOME_ROUTE: Record<string, string> = {
  AGENT: '/agent-users',
  DISTRIBUTOR: '/distributor',
};

// eslint-disable-next-line max-lines-per-function
function RolesProvider({ children }: React.PropsWithChildren) {
  const { data, isLoading } = useGetProfile();
  const {
    setUser,
    user,
    activeProfileId,
    setActiveProfileId,
    activeAgentAdminId,
    setActiveAgentAdminId,
  } = useCurrentUser();

  const profiles: UserProfile[] = useMemo(
    () => data?.data?.profiles ?? [],
    [data]
  );

  const roles: string[] = useMemo(
    () => [...new Set(profiles.map((p) => p.role.name))],
    [profiles]
  );

  // Falls back to the same default the init-effect below would persist -
  // computing it inline (rather than just `profiles[0]`) avoids a one-render
  // flash where activeRole reflects the wrong profile before that effect
  // runs, which was flipping which screens RoleGate renders mid-mount and
  // crashing react-native-screens' fragment reconciliation on Android.
  const activeProfile: UserProfile | null = useMemo(() => {
    if (profiles.length === 0) return null;
    const stored = profiles.find((p) => p.id === activeProfileId);
    return stored ?? profiles.find((p) => p.isDefault) ?? profiles[0];
  }, [profiles, activeProfileId]);

  const activeRole: string | null = activeProfile?.role.name ?? null;

  const { data: myAdminsData } = useGetMyAdmins({
    enabled: activeRole === 'AGENT',
  });
  const agentAdmins: MyAdmin[] = useMemo(
    () => myAdminsData?.data ?? [],
    [myAdminsData]
  );

  // Same "compute inline, don't wait for the effect" reasoning as
  // activeProfile above - avoids a one-render flash with the wrong admin.
  const activeAgentAdmin: MyAdmin | null = useMemo(() => {
    if (agentAdmins.length === 0) return null;
    return (
      agentAdmins.find((a) => a.adminUserId === activeAgentAdminId) ??
      agentAdmins[0]
    );
  }, [agentAdmins, activeAgentAdminId]);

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

  // Auto-initialize or correct activeAgentAdminId whenever the agent's
  // admin list changes (mirrors the activeProfileId effect above).
  useEffect(() => {
    if (agentAdmins.length === 0) return;

    if (activeAgentAdminId === null) {
      setActiveAgentAdminId(agentAdmins[0].adminUserId);
    } else if (!agentAdmins.find((a) => a.adminUserId === activeAgentAdminId)) {
      // Stored admin link was removed - reset to the first
      setActiveAgentAdminId(agentAdmins[0].adminUserId);
    }
  }, [agentAdmins, activeAgentAdminId, setActiveAgentAdminId]);

  // Full reload on switch: swapping X-Active-Profile under the old role's
  // mounted screens made their refetches 403 and hung the app. The profile
  // id is persisted synchronously (MMKV), so the restart picks it up.
  function setActiveProfile(profile: UserProfile) {
    if (profile.id === activeProfile?.id) return;
    setActiveProfileId(profile.id);
    if (__DEV__) NativeModules.DevSettings.reload();
    else RNRestart.restart();
  }

  function setActiveAgentAdmin(admin: MyAdmin) {
    setActiveAgentAdminId(admin.adminUserId);
    queryClient.invalidateQueries({
      predicate: (query) => query.queryKey[0] !== 'user-profile',
    });
  }

  return (
    <RolesContext.Provider
      value={{
        profiles,
        activeProfile,
        activeRole,
        setActiveProfile,
        roles,
        isLoading,
        agentAdmins,
        activeAgentAdmin,
        setActiveAgentAdmin,
      }}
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

