import { useLogin } from '@/api';
import { useAuth } from '@/lib/auth';

import { useCurrentUser } from '../stores';

export const usePasswordLogin = () => {
  const {
    mutateAsync: loginUser,
    isPending: isLoggingIn,
    error: loginError,
  } = useLogin();

  const { setUser } = useCurrentUser();
  const { signIn, phone_number, setUserExists } = useAuth();

  const handleLogin = (data: { password: string }) => {
    if (!phone_number) return;

    loginUser(
      {
        // role: data.role as 'ADMIN' | 'USER' | 'DISTRIBUTOR',
        provider: 'phone_password',
        identifier: phone_number,
        credential: data.password,
      },
      {
        onSuccess: ({ data: resData }) => {
          setUserExists(true);
          signIn({
            access: resData?.access_token!,
            refresh: resData?.refresh_token!,
            expiresAt: Date.now() + (resData?.expires_in ?? 900) * 1000,
          });
          if (resData?.user) {
            setUser({
              ...(resData?.user as any),
              hasPassword: true,
            });
          }
        },
      }
    );
  };

  return {
    handleLogin,
    isLoggingIn,
    loginError,
    phone_number,
  };
};
