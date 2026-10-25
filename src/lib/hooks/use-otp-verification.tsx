import { useRouter } from 'expo-router';

import { useLogin } from '@/api';
import { useAuth } from '@/lib';

import { useCurrentUser, useNewUser } from '../stores';

export const useOtpVerification = () => {
  const router = useRouter();
  const {
    mutateAsync: loginUser,
    isPending: isLoggingIn,
    error: loginError,
  } = useLogin();

  const { setUser } = useCurrentUser();
  const { setNewUser } = useNewUser();
  const { signIn, phone_number, setUserExists } = useAuth();

  const handleVerify = (data: any) => {
    if (!phone_number) return;

    const requestBody = {
      role: data.role,
      provider: 'phone_otp',
      identifier: phone_number,
      credential: data.otp,
    };

    loginUser(requestBody as any, {
      onSuccess: ({ data }) => {
        // OTP login is only for first-time users (no password set yet).
        // After OTP verification, always redirect to setup-password.
        setUserExists(Boolean(data?.user_exists));
        setNewUser(true);
        signIn({
          access: data?.access_token!,
          refresh: data?.refresh_token!,
          expiresAt: Date.now() + (data?.expires_in ?? 900) * 1000,
        });
        if (data?.user) {
          setUser({
            ...(data?.user as any),
            hasPassword: false,
          });
        }
      },
    });
  };

  return {
    handleVerify,
    isLoggingIn,
    loginError,
    phone_number,
  };
};
