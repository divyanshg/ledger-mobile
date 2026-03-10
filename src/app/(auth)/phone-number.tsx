/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner-native';

import { useCheckUser, useSendOTP } from '@/api';
import { LoginForm } from '@/components/login-form';
import { BaseView } from '@/components/ui';
import { useAuth } from '@/lib';
import { type PhoneFormData, phoneSchema } from '@/lib/schemas/login.schemas';

export default function PhoneLogin() {
  const { mutateAsync: sendOtp, isPending: isSendingOtp } = useSendOTP();
  const { mutateAsync: checkUser, isPending: isCheckingUser } = useCheckUser();
  const { setPhoneNumber } = useAuth();
  const router = useRouter();
  const methods = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
    mode: 'onChange',
    defaultValues: {
      phoneNumber: '',
    },
  });

  const onSubmit = (formData: PhoneFormData) => {
    const fullPhoneNumber = `+91${formData.phoneNumber}`;
    checkUser(
      { phoneNumber: fullPhoneNumber },
      {
        onSuccess: (response) => {
          setPhoneNumber(fullPhoneNumber);

          if (!response.exists) {
            toast.error('No account found with this number');
            return;
          }

          if (response.hasPassword) {
            router.push('/(auth)/password-login');
          } else {
            sendOtp(
              {
                phoneNumber: fullPhoneNumber,
              },
              {
                onSuccess: () => {
                  router.push('/otp');
                },
              }
            );
          }
        },
        onError: () => {
          toast.error('Failed to verify user');
        },
      }
    );
  };
  return (
    <BaseView className="p-0 !py-0">
      {/* <ScreenHeader title="Login with Phone Number" /> */}

      <FormProvider {...methods}>
        {/* <View className="flex flex-col gap-y-2">
          <Text className="text-[48px] font-semibold text-gray-700">
            Welcome to{' '}
            <Text className="text-[48px] font-semibold text-brand-primary">
              GoldWise
            </Text>
          </Text>
          <Text className="text-[20px] font-medium">
            Let&apos; start saving together
          </Text>
        </View> */}
        <LoginForm
          onSubmit={onSubmit}
          isLoggingIn={isCheckingUser || isSendingOtp}
          mode="phone"
        />
      </FormProvider>
    </BaseView>
  );
}
