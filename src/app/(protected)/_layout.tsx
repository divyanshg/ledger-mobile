import { Stack } from 'expo-router';
import * as Updates from 'expo-updates';
import React, { useEffect } from 'react';
import { Alert } from 'react-native';

import RoleGate from '@/components/role-gate';
import AuthProvider from '@/lib/auth/provider';
import RolesProvider from '@/lib/providers/roles-provider';

export default function ProtectedLayout() {
  useEffect(() => {
    async function checkForUpdates() {
      if (__DEV__) {
        // Skip update checks in development
        return;
      }

      try {
        const update = await Updates.checkForUpdateAsync();

        if (update.isAvailable) {
          await Updates.fetchUpdateAsync();
          Alert.alert(
            'Update Downloaded',
            'A new update has been downloaded and will be applied now.',
            [
              {
                text: 'OK',
                onPress: async () => {
                  await Updates.reloadAsync();
                },
              },
            ],
            { cancelable: false }
          );
        }
      } catch (error) {
        console.error('Error checking for updates:', error);
        // Silently fail - don't alert users about update check failures
      }
    }

    checkForUpdates();
  }, []);
  return (
    <AuthProvider>
      <RolesProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="(index)" />
          {/* <Stack.Screen name="accounts" /> */}
          {/* <Stack.Screen name="entries" /> */}
          {/* <Stack.Screen name="profile" /> */}
          <Stack.Screen name="reset-password" />
          <RoleGate allowRoles={['ADMIN']}>
            <Stack.Screen name="add-transaction" />
            <Stack.Screen name="add-user" />
            <Stack.Screen name="dashboard" />
          </RoleGate>
        </Stack>
      </RolesProvider>
    </AuthProvider>
  );
}
