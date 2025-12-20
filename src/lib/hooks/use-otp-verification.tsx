import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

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
        const user_exists = Boolean(data?.user_exists);

        switch (user_exists) {
          case true: {
            setUserExists(user_exists);

            signIn({
              access: data?.access_token!,
              refresh: data?.refresh_token!,
            });

            if (data?.user) {
              setUser(data?.user as any);
            }
            router.replace('/(protected)/(index)');
            break;
          }
          case false: {
            console.log('user not found', user_exists);
            Alert.alert(
              'User Not Found',
              'No account associated with this phone number.'
            );
            break;
          }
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
