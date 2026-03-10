/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { Button, Select } from '@/components/ui';
import { useOtpTimer } from '@/lib';

import { OtpInput } from '../ui/otp-input';

const otpSchema = z.object({
  otp: z
    .string()
    .min(6, 'OTP must be at least 6 digits')
    .max(6, 'OTP must be at most 6 digits')
    .regex(/^\d+$/, 'OTP must contain only numbers'),
  role: z.string().min(1, 'Role is required'),
});

type OtpFormData = z.infer<typeof otpSchema>;

interface OtpFormProps {
  onSubmit: (data: OtpFormData) => void;
  isLoading: boolean;
  error?: string;
}

export default function OtpForm({ onSubmit, isLoading, error }: OtpFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    mode: 'onChange',
    defaultValues: {
      otp: '',
      role: 'USER',
    },
  });

  const { resendTimer, canResend, resetTimer, formatTimer } = useOtpTimer();

  const handleFormSubmit = (data: OtpFormData) => {
    onSubmit(data);
  };

  const handleResend = () => {
    if (canResend) {
      console.log('Resending OTP...');
      resetTimer();
      // Add your resend OTP logic here
    }
  };

  return (
    // 1. BACKGROUND - Matches Login Screen
    <View className="flex-1 bg-brand-blue">
      <SafeAreaView className="flex-1">
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 flex-col justify-end">
            <View className="flex px-6 pt-10">
              <Text className="text-4xl font-bold text-white opacity-95">
                Right<Text className="text-blue-400">Khata</Text>
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                Manage your business.
              </Text>
            </View>
            {/* HEADER SECTION */}
            <View className="flex px-6 pb-8 pt-10">
              <Text className="text-3xl font-bold text-white">
                Verify Access
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                Enter the 6-digit code sent to your device to continue.
              </Text>
            </View>

            {/* 2. THE "GLASSY" FORM CARD */}
            <View className="h-auto w-full rounded-t-[40px] bg-white px-6 py-12 shadow-2xl">
              {/* OTP Section */}
              <View className="mb-8 flex flex-col items-center gap-y-4">
                <Controller
                  control={control}
                  name="otp"
                  render={({ field: { onChange, value } }) => (
                    <OtpInput
                      testID="otp-input"
                      onChangeOtp={onChange}
                      value={value}
                      error={errors.otp?.message || error}
                      // Assuming your OtpInput component accepts className or style,
                      // ensuring it looks big and tappable
                    />
                  )}
                />

                {/* Error Display */}
                {(errors.otp?.message || error) && (
                  <View className="rounded-lg bg-red-50 px-4 py-2">
                    <Text className="text-sm font-medium text-red-600">
                      {errors.otp?.message || error}
                    </Text>
                  </View>
                )}

                {/* Resend Button */}
                <View className="flex-row items-center">
                  <Text className="text-slate-500">
                    Didn&apos;t receive code?{' '}
                  </Text>
                  <TouchableOpacity
                    onPress={handleResend}
                    disabled={!canResend || isLoading}
                  >
                    <Text
                      className={`font-bold ${
                        canResend && !isLoading
                          ? 'text-brand-blue'
                          : 'text-slate-400'
                      }`}
                    >
                      {canResend
                        ? 'Resend'
                        : `Resend (${formatTimer(resendTimer)})`}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Form Inputs */}
              <View className="gap-y-6">
                {/* Role Selector */}
                <View>
                  <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Confirm Role
                  </Text>
                  <Controller
                    control={control}
                    name="role"
                    render={({ field: { onChange, value } }) => (
                      <Select
                        options={[
                          { label: 'Admin Access', value: 'ADMIN' },
                          { label: 'User', value: 'USER' },
                        ]}
                        onSelect={onChange}
                        value={value}
                        placeholder="Select Role"
                        // Consistent Styling with Login
                        className="rounded-2xl border border-slate-200 bg-white p-4"
                      />
                    )}
                  />
                </View>

                {/* Action Button */}
                <View className="mt-2">
                  <Button
                    testID="verify-otp-button"
                    label={isLoading ? 'Verifying...' : 'Secure Login'}
                    onPress={handleSubmit(handleFormSubmit)}
                    disabled={!isValid || isLoading}
                    loading={isLoading}
                    // Big, Dark, Premium Button
                    className="h-14 w-full rounded-2xl bg-brand-blue py-4 shadow-lg shadow-blue-900/20"
                    textClassName="text-white font-bold"
                  />
                </View>
              </View>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </View>
  );
}
