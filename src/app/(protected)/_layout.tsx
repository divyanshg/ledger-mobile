import { Stack } from 'expo-router';
import React from 'react';

import RoleGate from '@/components/role-gate';
import { useAuth } from '@/lib';
import AuthProvider from '@/lib/auth/provider';
import RolesProvider from '@/lib/providers/roles-provider';
import { useCurrentUser } from '@/lib/stores';

export default function ProtectedLayout() {
  const { user } = useCurrentUser();
  const { signOut } = useAuth();

  if (!user) {
    signOut();
  }

  return (
    <AuthProvider>
      <RolesProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Protected guard={!user?.hasPassword}>
            <Stack.Screen name="setup-password" />
          </Stack.Protected>
          <Stack.Protected guard={user?.hasPassword!}>
            <Stack.Screen name="(index)" />
            {/* <Stack.Screen name="accounts" /> */}
            {/* <Stack.Screen name="entries" /> */}
            <Stack.Screen name="reset-password" />
            <RoleGate allowRoles={['ADMIN']}>
              <Stack.Screen name="add-transaction" />
              <Stack.Screen name="add-user" />
              <Stack.Screen name="dashboard" />
              <Stack.Screen name="dashboard-metrics" />
              <Stack.Screen name="manage-staff" />
              <Stack.Screen name="manage-agents" />
              <Stack.Screen name="manage-agents/[agentId]/assign-users" />
              <Stack.Screen name="pending-collections" />
            </RoleGate>
            <RoleGate allowRoles={['AGENT']}>
              <Stack.Screen name="collect-payment" />
              <Stack.Screen name="agent-collections/[accountId]" />
            </RoleGate>
            <RoleGate allowRoles={['DISTRIBUTOR']}>
              <Stack.Screen name="add-admin" />
              <Stack.Screen name="assign-agent/[adminId]" />
            </RoleGate>
            <RoleGate allowRoles={['ADMIN', 'DISTRIBUTOR']}>
              <Stack.Screen name="referral-tree" />
            </RoleGate>
          </Stack.Protected>
        </Stack>
      </RolesProvider>
    </AuthProvider>
  );
}
