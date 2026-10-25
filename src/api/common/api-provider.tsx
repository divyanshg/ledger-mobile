import { useReactQueryDevTools } from '@dev-plugins/react-query';
import {
  focusManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import * as React from 'react';
import { AppState, Platform } from 'react-native';

export const queryClient = new QueryClient();

// RN has no window focus: refetch stale queries when the app returns to foreground
AppState.addEventListener('change', (status) => {
  if (Platform.OS !== 'web') focusManager.setFocused(status === 'active');
});

/**
 * Refetch everything that shows an account balance or entry list.
 * Prefix keys, so all accounts' variants are covered; only active queries refetch.
 */
export const invalidateLedgerQueries = () =>
  Promise.all(
    [
      'account',
      'account-txns',
      'account-entries',
      'ledger-entry',
      'accounts',
      'balance-overview',
      'dashboard',
      'dashboard-metrics',
      'pending-cheques',
      'pending-collections',
      'agent-collectable-users',
      'my-collections',
    ].map((key) => queryClient.invalidateQueries({ queryKey: [key] }))
  );

export function APIProvider({ children }: { children: React.ReactNode }) {
  useReactQueryDevTools(queryClient);
  return (
    // Provide the client to your App
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
