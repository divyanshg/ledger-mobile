import type React from 'react';
import { useCallback, useEffect, useMemo } from 'react';
import { toast } from 'sonner-native';

import { useGetProfile } from '@/api';

import { useAuth } from '.';

// eslint-disable-next-line max-lines-per-function
export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data, isLoading, status, error, refetch } = useGetProfile();
  const { signOut, status: authStatus } = useAuth();

  const isAuthenticated = useMemo(() => {
    return authStatus === 'signIn';
  }, [authStatus]);

  // Handle authentication errors
  const handleAuthError = useCallback(async () => {
    try {
      toast.warning('Session Expired', {
        description: 'Please sign in again to continue',
        duration: 4000,
      });

      await signOut();
    } catch (signOutError) {
      console.error('Error during sign out:', signOutError);
      toast.error('Error', {
        description:
          'There was an issue signing you out. Please restart the app.',
        duration: 4000,
      });
    }
  }, [signOut]);

  // Handle network/server errors
  const handleNetworkError = useCallback(() => {
    toast.error('Connection Error', {
      description:
        'Unable to verify your session. Please check your connection.',
      duration: 4000,
    });
  }, []);

  // Main effect to handle profile data and errors
  useEffect(() => {
    // Only process if we're authenticated and not loading
    if (!isAuthenticated || isLoading) {
      return;
    }

    // Handle successful response with error code
    // Only sign out on 401 if this is a genuine auth failure
    // (the interceptor already retried with a refreshed token)
    if (error?.response?.data.code === 401 && error?.config?._retry) {
      console.log('AUTH CONTEXT: 401 after refresh retry - signing out');
      handleAuthError();
      return;
    }

    // Success case - log the user data
    if (data && status === 'success') {
      console.log('AUTH CONTEXT: Profile loaded successfully', data);
    }
  }, [
    data,
    isLoading,
    status,
    error,
    isAuthenticated,
    handleAuthError,
    handleNetworkError,
  ]);

  // Retry mechanism for failed requests
  const retryProfileFetch = useCallback(() => {
    if (isAuthenticated && (status === 'error' || error)) {
      console.log('AUTH CONTEXT: Retrying profile fetch');
      refetch();
    }
  }, [isAuthenticated, status, error, refetch]);

  // Auto-retry after network errors (with exponential backoff could be added here)
  useEffect(() => {
    if (error && isAuthenticated) {
      const retryTimer = setTimeout(() => {
        retryProfileFetch();
      }, 5000); // Retry after 5 seconds

      return () => clearTimeout(retryTimer);
    }
  }, [error, isAuthenticated, retryProfileFetch]);

  // Don't render children if we're in an error state that requires sign out
  if (data?.code === 401 || (error && !isAuthenticated)) {
    return null; // Or render a loading/error state
  }

  return children;
}
