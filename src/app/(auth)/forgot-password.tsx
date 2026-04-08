/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useForgotPassword, useResetPasswordOtp } from '@/api';
import { Button } from '@/components/ui';
import { OtpInput } from '@/components/ui/otp-input';
import { useOtpTimer } from '@/lib';

// ─── Schemas ─────────────────────────────────────────────────────────────────

const identifierSchema = z.discriminatedUnion('provider', [
  z.object({
    provider: z.literal('email_password'),
    identifier: z.string().email('Enter a valid email address'),
  }),
  z.object({
    provider: z.literal('phone_password'),
    identifier: z
      .string()
      .min(10, 'Phone number must be 10 digits')
      .max(10, 'Phone number must be 10 digits')
      .regex(/^[6-9]\d{9}$/, 'Enter a valid phone number'),
  }),
]);

const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'OTP must be 6 digits')
    .regex(/^\d+$/, 'OTP must contain only numbers'),
});

const newPasswordSchema = z
  .object({
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type IdentifierForm = z.infer<typeof identifierSchema>;
type OtpForm = z.infer<typeof otpSchema>;
type NewPasswordForm = z.infer<typeof newPasswordSchema>;

// ─── Step 1 ───────────────────────────────────────────────────────────────────

function StepIdentifier({
  initialProvider,
  onSuccess,
}: {
  initialProvider: 'email_password' | 'phone_password';
  onSuccess: (
    identifier: string,
    provider: 'email_password' | 'phone_password'
  ) => void;
}) {
  const [provider, setProvider] = useState<'email_password' | 'phone_password'>(
    initialProvider
  );
  const { mutateAsync: forgotPassword, isPending } = useForgotPassword();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<IdentifierForm>({
    resolver: zodResolver(identifierSchema),
    mode: 'onChange',
    defaultValues: {
      provider: initialProvider,
      identifier: '',
    },
  });

  const switchProvider = (next: 'email_password' | 'phone_password') => {
    setProvider(next);
    setValue('provider', next as any, { shouldValidate: false });
    setValue('identifier', '', { shouldValidate: false });
  };

  const onSubmit = async (data: IdentifierForm) => {
    await forgotPassword(
      { identifier: data.identifier, provider: data.provider },
      {
        onSuccess: () => {
          onSuccess(data.identifier, data.provider);
        },
        onError: () => {
          // Always advance to step 2 — server returns 200 regardless
          onSuccess(data.identifier, data.provider);
        },
      }
    );
  };

  return (
    <View className="gap-y-5">
      {/* Provider toggle */}
      <View className="flex-row gap-x-2">
        <TouchableOpacity
          onPress={() => switchProvider('phone_password')}
          className={`flex-1 rounded-xl py-2 ${provider === 'phone_password' ? 'bg-brand-blue' : 'bg-slate-100'
            }`}
        >
          <Text
            className={`text-center text-sm font-semibold ${provider === 'phone_password' ? 'text-white' : 'text-slate-600'
              }`}
          >
            Phone
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => switchProvider('email_password')}
          className={`flex-1 rounded-xl py-2 ${provider === 'email_password' ? 'bg-brand-blue' : 'bg-slate-100'
            }`}
        >
          <Text
            className={`text-center text-sm font-semibold ${provider === 'email_password' ? 'text-white' : 'text-slate-600'
              }`}
          >
            Email
          </Text>
        </TouchableOpacity>
      </View>

      {provider === 'phone_password' ? (
        <View>
          <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Phone Number
          </Text>
          <Controller
            control={control}
            name="identifier"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="flex-row items-center gap-x-2 rounded-2xl bg-slate-50 px-4">
                <Text className="font-medium text-slate-700">+91</Text>
                <TextInput
                  onBlur={onBlur}
                  onChangeText={(text) =>
                    onChange(text.replace(/[^0-9]/g, '').slice(0, 10))
                  }
                  value={value}
                  placeholder="Enter mobile number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  className="flex-1 py-4 font-medium text-slate-900"
                />
              </View>
            )}
          />
          {errors.identifier && (
            <Text className="ml-1 mt-1 text-xs text-red-500">
              {errors.identifier.message}
            </Text>
          )}
        </View>
      ) : (
        <View>
          <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Email Address
          </Text>
          <Controller
            control={control}
            name="identifier"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="rounded-2xl bg-slate-50 px-4">
                <TextInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="name@company.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="py-4 font-medium text-slate-900"
                />
              </View>
            )}
          />
          {errors.identifier && (
            <Text className="ml-1 mt-1 text-xs text-red-500">
              {errors.identifier.message}
            </Text>
          )}
        </View>
      )}

      {/* Info banner */}
      <View className="rounded-2xl bg-blue-50 px-4 py-3">
        <Text className="text-xs font-medium text-blue-700">
          If an account exists, you&apos;ll receive a one-time password (OTP)
          shortly.
        </Text>
      </View>

      <Button
        label={isPending ? 'Sending...' : 'Send OTP'}
        onPress={handleSubmit(onSubmit)}
        disabled={!isValid || isPending}
        loading={isPending}
        className="h-14 w-full rounded-2xl bg-brand-blue py-4 shadow-lg shadow-blue-900/20"
        textClassName="text-white font-bold"
      />
    </View>
  );
}

// ─── Step 2 ───────────────────────────────────────────────────────────────────

function StepOtp({
  identifier,
  provider,
  onSuccess,
}: {
  identifier: string;
  provider: 'email_password' | 'phone_password';
  onSuccess: (otp: string) => void;
}) {
  const { mutateAsync: forgotPassword, isPending: isResending } =
    useForgotPassword();
  const { resendTimer, canResend, resetTimer, formatTimer } = useOtpTimer(60);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<OtpForm>({
    resolver: zodResolver(otpSchema),
    mode: 'onChange',
    defaultValues: { otp: '' },
  });

  const handleResend = async () => {
    if (!canResend) return;
    await forgotPassword(
      { identifier, provider },
      {
        onSuccess: () => {
          resetTimer();
          toast.success('OTP resent successfully');
        },
        onError: () => {
          resetTimer();
          toast.success("If an account exists, you'll receive an OTP shortly");
        },
      }
    );
  };

  const onSubmit = (data: OtpForm) => {
    onSuccess(data.otp);
  };

  return (
    <View className="gap-y-6">
      {/* OTP input */}
      <View className="items-center gap-y-4">
        <Controller
          control={control}
          name="otp"
          render={({ field: { onChange, value } }) => (
            <OtpInput
              onChangeOtp={onChange}
              value={value}
              error={errors.otp?.message}
            />
          )}
        />
        {errors.otp && (
          <Text className="text-xs text-red-500">{errors.otp.message}</Text>
        )}
      </View>

      {/* Destination hint */}
      <View className="rounded-2xl bg-slate-50 px-4 py-3">
        <Text className="text-xs font-medium text-slate-500">
          Code sent to{' '}
          <Text className="font-semibold text-slate-700">{identifier}</Text>
        </Text>
      </View>

      {/* Resend */}
      <TouchableOpacity
        onPress={handleResend}
        disabled={!canResend || isResending}
        className="self-start"
      >
        <Text
          className={`text-sm font-semibold ${canResend ? 'text-brand-primary' : 'text-slate-400'
            }`}
        >
          {canResend
            ? isResending
              ? 'Resending...'
              : 'Resend OTP'
            : `Resend OTP (${formatTimer(resendTimer)})`}
        </Text>
      </TouchableOpacity>

      <Button
        label="Verify OTP"
        onPress={handleSubmit(onSubmit)}
        disabled={!isValid}
        className="h-14 w-full rounded-2xl bg-brand-blue py-4 shadow-lg shadow-blue-900/20"
        textClassName="text-white font-bold"
      />
    </View>
  );
}

// ─── Step 3 ───────────────────────────────────────────────────────────────────

function StepNewPassword({
  identifier,
  provider,
  otp,
}: {
  identifier: string;
  provider: 'email_password' | 'phone_password';
  otp: string;
}) {
  const router = useRouter();
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { mutateAsync: resetPassword, isPending } = useResetPasswordOtp();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<NewPasswordForm>({
    resolver: zodResolver(newPasswordSchema),
    mode: 'onChange',
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (data: NewPasswordForm) => {
    setApiError(null);
    await resetPassword(
      { identifier, provider, otp, newPassword: data.newPassword },
      {
        onSuccess: () => {
          toast.success('Password reset successfully. Please log in.');
          router.replace('/(auth)');
        },
        onError: (err) => {
          const message = err.response?.data?.message ?? 'Something went wrong';
          setApiError(message);
        },
      }
    );
  };

  return (
    <View className="gap-y-5">
      {/* New password */}
      <View>
        <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          New Password
        </Text>
        <Controller
          control={control}
          name="newPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="flex-row items-center rounded-2xl bg-slate-50 px-4">
              <TextInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="••••••••"
                secureTextEntry={!showNew}
                className="flex-1 py-5 text-base font-medium text-slate-900"
              />
              <TouchableOpacity onPress={() => setShowNew((p) => !p)}>
                <Text className="text-sm font-medium text-blue-600">
                  {showNew ? 'Hide' : 'Show'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
        {errors.newPassword && (
          <Text className="ml-1 mt-1 text-xs text-red-500">
            {errors.newPassword.message}
          </Text>
        )}
      </View>

      {/* Confirm password */}
      <View>
        <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Confirm Password
        </Text>
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="flex-row items-center rounded-2xl bg-slate-50 px-4">
              <TextInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="••••••••"
                secureTextEntry={!showConfirm}
                className="flex-1 py-5 text-base font-medium text-slate-900"
              />
              <TouchableOpacity onPress={() => setShowConfirm((p) => !p)}>
                <Text className="text-sm font-medium text-blue-600">
                  {showConfirm ? 'Hide' : 'Show'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
        {errors.confirmPassword && (
          <Text className="ml-1 mt-1 text-xs text-red-500">
            {errors.confirmPassword.message}
          </Text>
        )}
      </View>

      {/* Inline API error */}
      {apiError && (
        <View className="rounded-2xl bg-red-50 px-4 py-3">
          <Text className="text-sm font-medium text-red-600">{apiError}</Text>
        </View>
      )}

      <Button
        label={isPending ? 'Resetting...' : 'Reset Password'}
        onPress={handleSubmit(onSubmit)}
        disabled={!isValid || isPending}
        loading={isPending}
        className="h-14 w-full rounded-2xl bg-brand-blue py-4 shadow-lg shadow-blue-900/20"
        textClassName="text-white font-bold"
      />
    </View>
  );
}

// ─── Step header labels ───────────────────────────────────────────────────────

const STEP_META = {
  1: {
    title: 'Forgot Password',
    subtitle: 'Enter your account identifier to receive an OTP.',
  },
  2: {
    title: 'Verify OTP',
    subtitle: 'Enter the 6-digit code sent to your account.',
  },
  3: {
    title: 'New Password',
    subtitle: 'Choose a new password for your account.',
  },
} as const;

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ForgotPassword() {
  const router = useRouter();
  const params = useLocalSearchParams<{ provider?: string }>();
  const initialProvider: 'email_password' | 'phone_password' =
    params.provider === 'email_password' ? 'email_password' : 'phone_password';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [identifier, setIdentifier] = useState('');
  const [provider, setProvider] = useState<'email_password' | 'phone_password'>(
    initialProvider
  );
  const [otp, setOtp] = useState('');

  const insets = useSafeAreaInsets();
  const meta = STEP_META[step];

  const handleStep1Success = (
    id: string,
    prov: 'email_password' | 'phone_password'
  ) => {
    setIdentifier(id);
    setProvider(prov);
    setStep(2);
  };

  const handleStep2Success = (enteredOtp: string) => {
    setOtp(enteredOtp);
    setStep(3);
  };

  return (
    <View className="flex-1 bg-brand-blue">
      <SafeAreaView className="flex-1" edges={['top', 'left', 'right']}>
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'flex-end',
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bottomOffset={insets.bottom + 20}
        >
          {/* Top Section */}
          <View className="flex-1 justify-end px-6 pb-8 pt-10">
            {/* Branding */}
            <View className="mb-8">
              <Text className="text-4xl font-bold text-white opacity-95">
                Right<Text className="text-blue-400">Khata</Text>
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                Manage your business.
              </Text>
            </View>

            {/* Header */}
            <View>
              {/* Step indicator */}
              <View className="mb-4 flex-row gap-x-2">
                {([1, 2, 3] as const).map((s) => (
                  <View
                    key={s}
                    className={`h-1 flex-1 rounded-full ${s <= step ? 'bg-white' : 'bg-white/30'
                      }`}
                  />
                ))}
              </View>
              <Text className="text-3xl font-bold text-white">
                {meta.title}
              </Text>
              <Text className="mt-2 text-base font-medium text-slate-300">
                {meta.subtitle}
              </Text>
            </View>
          </View>

          {/* Form card */}
          <View className="w-full rounded-t-[40px] bg-white px-6 pb-12 pt-10 shadow-2xl">
            <View className="mb-6 flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-brand-blue">
                {meta.title}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  if (step === 1) {
                    router.back();
                  } else {
                    setStep((s) => (s - 1) as 1 | 2 | 3);
                  }
                }}
                className="rounded-full bg-slate-100 px-3 py-1"
              >
                <Text className="text-xs font-semibold text-slate-600">
                  ← Back
                </Text>
              </TouchableOpacity>
            </View>

            {step === 1 && (
              <StepIdentifier
                initialProvider={initialProvider}
                onSuccess={handleStep1Success}
              />
            )}
            {step === 2 && (
              <StepOtp
                identifier={identifier}
                provider={provider}
                onSuccess={handleStep2Success}
              />
            )}
            {step === 3 && (
              <StepNewPassword
                identifier={identifier}
                provider={provider}
                otp={otp}
              />
            )}
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </View>
  );
}