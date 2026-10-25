import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner-native';

import { useLogin } from '@/api';
import { type EmailFormData, LoginForm } from '@/components/login-form';
import { BaseView } from '@/components/ui';
import { useAuth } from '@/lib';
import { emailSchema } from '@/lib/schemas/email.schemas';
import { useCurrentUser } from '@/lib/stores';

export default function EmailLogin() {
  const { mutateAsync: loginUser, isPending } = useLogin();
  const { setUser } = useCurrentUser();

  const { signIn, setUserExists } = useAuth();
  const router = useRouter();

  const methods = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      role: 'USER',
    },
  });

  const onSubmit = (formData: EmailFormData) => {
    loginUser(
      {
        provider: 'email_password',
        identifier: formData.email,
        credential: formData.password,
      },
      {
        onSuccess: ({ data }) => {
          const user_exists = Boolean(data?.user_exists);

          if (user_exists) {
            setUserExists(user_exists);

            signIn({
              access: data?.access_token!,
              refresh: data?.refresh_token!,
              expiresAt: Date.now() + (data?.expires_in ?? 900) * 1000,
            });

            if (data?.user) {
              setUser({
                ...(data?.user as any),
                hasPassword: true,
              });

              if (data.user.resetRequired) {
                router.replace('/(protected)/reset-password');
              } else {
                router.replace('/(protected)/(index)');
              }
            }
          } else {
            console.log('user not found', user_exists);
            toast.error('Account not found');
          }
        },
        onError: (err) => {
          toast.error(err.response?.data.message ?? 'Failed to login');
        },
      }
    );
  };

  return (
    <BaseView className="p-0 !py-0">
      {/* <ScreenHeader title="Login with Email" /> */}
      <FormProvider {...methods}>
        <LoginForm onSubmit={onSubmit} mode="email" isLoggingIn={isPending} />
      </FormProvider>
    </BaseView>
  );
}
