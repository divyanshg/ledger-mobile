import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { useSendOTP } from '@/api';
import { LoginForm } from '@/components/login-form';
import { BaseView } from '@/components/ui';
import { useAuth } from '@/lib';
import { type PhoneFormData, phoneSchema } from '@/lib/schemas/login.schemas';

export default function PhoneLogin() {
  const { mutateAsync: sendOtp, isPending } = useSendOTP();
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
    sendOtp(
      {
        phoneNumber: formData.phoneNumber,
      },
      {
        onSuccess: () => {
          setPhoneNumber(formData.phoneNumber);
          router.push('/otp');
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
        <LoginForm onSubmit={onSubmit} isLoggingIn={isPending} mode="phone" />
      </FormProvider>
    </BaseView>
  );
}
