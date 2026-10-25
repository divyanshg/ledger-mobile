/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Gift,
  Mail,
  Phone,
  Shield,
  User,
  UserPlus,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';
import { toast } from 'sonner-native';

import { useCheckUser, useLogin, useSendOTP, useSignup } from '@/api';
import { Button, Text } from '@/components/ui';
import { OtpInput } from '@/components/ui/otp-input';
import { useAuth, useOtpTimer } from '@/lib';
import { phoneSchema } from '@/lib/schemas/login.schemas';
import {
  type ReferralCodeFormData,
  referralCodeSchema,
  type SignupProfileFormData,
  signupProfileSchema,
} from '@/lib/schemas/signup.schema';
import { useCurrentUser } from '@/lib/stores';
import type { User as UserType } from '@/types';

type WizardStep = 'phone' | 'otp' | 'profile' | 'referral';

export default function SignupScreen() {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [_registrationToken, setRegistrationToken] = useState<string | null>(
    null
  );

  const { resendTimer, canResend, resetTimer, formatTimer } = useOtpTimer();
  const { mutateAsync: sendOtp, isPending: isSendingOtp } = useSendOTP();
  const { mutateAsync: checkUser, isPending: isCheckingUser } = useCheckUser();
  const {
    mutateAsync: loginUser,
    isPending: isLoggingIn,
    error: loginError,
  } = useLogin();
  const { mutateAsync: signup, isPending: isSigningUp } = useSignup();
  const { signIn, setUserExists } = useAuth();
  const { setUser } = useCurrentUser();

  // Phone form
  const phoneForm = useForm({
    resolver: zodResolver(phoneSchema),
    mode: 'onChange',
    defaultValues: { phoneNumber: '' },
  });

  // OTP form
  const [otp, setOtp] = useState('');

  // Profile form
  const profileForm = useForm<SignupProfileFormData>({
    resolver: zodResolver(signupProfileSchema),
    mode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
    },
  });
  const emailValue = profileForm.watch('email');

  // Referral form
  const referralForm = useForm<ReferralCodeFormData>({
    resolver: zodResolver(referralCodeSchema),
    defaultValues: { referralCode: '' },
  });

  // --- STEP HANDLERS ---

  const handlePhoneSubmit = async (data: { phoneNumber: string }) => {
    const fullPhone = `+91${data.phoneNumber}`;

    let userStatus: { exists: boolean; hasPassword: boolean };
    try {
      userStatus = await checkUser({ phoneNumber: fullPhone });
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to verify number');
      return;
    }

    if (userStatus.exists) {
      toast.error('An account with this number already exists. Please log in.');
      router.replace('/phone-number');
      return;
    }

    setPhoneNumber(fullPhone);
    sendOtp(
      { phoneNumber: fullPhone },
      {
        onSuccess: () => {
          toast.success('OTP sent to your phone');
          resetTimer();
          setStep('otp');
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message ?? 'Failed to send OTP');
        },
      }
    );
  };

  const handleResendOtp = () => {
    if (!canResend || isSendingOtp) return;
    sendOtp(
      { phoneNumber },
      {
        onSuccess: () => {
          toast.success('OTP resent to your phone');
          resetTimer();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message ?? 'Failed to resend OTP');
        },
      }
    );
  };

  const handleOtpVerify = () => {
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    loginUser(
      {
        // role: 'ADMIN',
        provider: 'phone_otp',
        identifier: phoneNumber,
        credential: otp,
      } as any,
      {
        onSuccess: ({ data }) => {
          // For new users, we get a registration token
          if (data?.access_token) {
            setRegistrationToken(data.access_token);
          }
          // If user already exists, they should log in instead
          if (data?.user_exists && data?.user) {
            toast.info('Account already exists. Logging you in.');
            signIn({
              access: data.access_token!,
              refresh: data.refresh_token!,
              expiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
            });
            setUserExists(true);
            setUser({
              ...(data.user as unknown as UserType),
              hasPassword: false,
            });
            return;
          }
          // New user — proceed to profile step
          setStep('profile');
        },
        onError: (err: any) => {
          toast.error(
            err?.response?.data?.message ?? 'OTP verification failed'
          );
        },
      }
    );
  };

  const handleProfileSubmit = (_data: SignupProfileFormData) => {
    // Store profile data and go to referral step
    setStep('referral');
  };

  const handleFinalSubmit = (referralData?: ReferralCodeFormData) => {
    const profileData = profileForm.getValues();

    const signupPayload = {
      provider: 'phone_otp' as const,
      identifier: phoneNumber,
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      role: 'ADMIN',
      ...(profileData.email && { email: profileData.email }),
      ...(profileData.email &&
        profileData.password && { password: profileData.password }),
      ...(referralData?.referralCode && {
        referralCode: referralData.referralCode,
      }),
    };

    toast.promise(signup(signupPayload), {
      loading: 'Creating your account...',
      success: (response) => {
        const data = response.data;
        if (data) {
          signIn({
            access: data.access_token,
            refresh: data.refresh_token,
            expiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
          });
          setUserExists(true);
          setUser({
            ...(data.user as unknown as UserType),
            hasPassword: !!profileData.email,
          });
        }
        return 'Account created successfully!';
      },
      error: (err: any) =>
        err?.response?.data?.message ?? 'Failed to create account',
    });
  };

  const handleBack = () => {
    switch (step) {
      case 'otp':
        setStep('phone');
        break;
      case 'profile':
        setStep('otp');
        break;
      case 'referral':
        setStep('profile');
        break;
      default:
        router.back();
    }
  };

  const stepIndex = ['phone', 'otp', 'profile', 'referral'].indexOf(step);

  return (
    <View className="flex-1 bg-brand-blue">
      <SafeAreaView className="flex-1">
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 flex-col justify-end">
            {/* Header */}
            <View className="flex px-6 pt-10">
              <TouchableOpacity
                onPress={handleBack}
                className="mb-4 size-10 items-center justify-center rounded-full bg-white/10"
              >
                <ArrowLeft size={20} color="#fff" />
              </TouchableOpacity>
              <Text className="text-4xl font-bold text-white opacity-95">
                Create Account
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                {step === 'phone' && 'Enter your phone number to get started'}
                {step === 'otp' && 'Verify your phone number'}
                {step === 'profile' && 'Tell us about yourself'}
                {step === 'referral' && 'Got a referral code?'}
              </Text>

              {/* Progress Indicator */}
              <View className="mt-6 flex-row gap-x-2">
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    className={`h-1 flex-1 rounded-full ${i <= stepIndex ? 'bg-white' : 'bg-white/20'
                      }`}
                  />
                ))}
              </View>
            </View>

            {/* Form Card */}
            <View className="mt-8 h-auto w-full rounded-t-[40px] bg-white px-6 py-10 shadow-2xl">
              {/* STEP 1: PHONE */}
              {step === 'phone' && (
                <View>
                  <Controller
                    control={phoneForm.control}
                    name="phoneNumber"
                    render={({
                      field: { onChange, value },
                      fieldState: { error },
                    }) => (
                      <View>
                        <Text className="mb-2 ml-1 text-sm font-bold uppercase tracking-wider text-gray-500">
                          Phone Number
                        </Text>
                        <View
                          className={`flex flex-row items-center rounded-2xl border-2 bg-gray-50 p-4 ${error ? 'border-red-500' : 'border-gray-100'
                            }`}
                        >
                          <Phone size={18} color="#6B7280" />
                          <Text className="ml-2 text-xl font-bold text-gray-500">
                            +91
                          </Text>
                          <View className="mx-3 h-8 w-px bg-gray-300" />
                          <TextInput
                            autoFocus
                            keyboardType="phone-pad"
                            placeholder="Enter mobile number"
                            placeholderTextColor="#9CA3AF"
                            className="-mt-1.5 flex-1 text-xl font-bold text-gray-900"
                            maxLength={10}
                            value={value}
                            onChangeText={onChange}
                          />
                        </View>
                        {error && (
                          <Text className="mt-2 font-medium text-red-500">
                            {error.message}
                          </Text>
                        )}
                      </View>
                    )}
                  />
                  <Button
                    onPress={phoneForm.handleSubmit(handlePhoneSubmit)}
                    className="mt-8 h-16 rounded-2xl bg-brand-blue"
                    disabled={isSendingOtp || isCheckingUser}
                    loading={isCheckingUser || isSendingOtp}
                    label={isCheckingUser ? 'Checking...' : 'Send OTP'}
                    textClassName="text-lg font-bold"
                  />
                </View>
              )}

              {/* STEP 2: OTP */}
              {step === 'otp' && (
                <View>
                  <View className="mb-6 items-center">
                    <OtpInput
                      testID="signup-otp-input"
                      onChangeOtp={setOtp}
                      value={otp}
                      error={loginError?.response?.data?.message}
                    />
                    {loginError?.response?.data?.message && (
                      <View className="mt-3 rounded-lg bg-red-50 px-4 py-2">
                        <Text className="text-sm font-medium text-red-600">
                          {loginError.response.data.message}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View className="mb-4 flex-row items-center justify-center">
                    <Text className="text-slate-500">
                      Didn&apos;t receive code?{' '}
                    </Text>
                    <TouchableOpacity
                      onPress={handleResendOtp}
                      disabled={!canResend || isSendingOtp}
                    >
                      <Text
                        className={`font-bold ${canResend && !isSendingOtp
                            ? 'text-brand-blue'
                            : 'text-slate-400'
                          }`}
                      >
                        {canResend
                          ? isSendingOtp
                            ? 'Sending...'
                            : 'Resend'
                          : `Resend (${formatTimer(resendTimer)})`}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Button
                    onPress={handleOtpVerify}
                    className="h-16 rounded-2xl bg-brand-blue"
                    disabled={otp.length !== 6 || isLoggingIn}
                    loading={isLoggingIn}
                    label="Verify OTP"
                    textClassName="text-lg font-bold"
                  />
                </View>
              )}

              {/* STEP 3: PROFILE */}
              {step === 'profile' && (
                <View>
                  <View className="mb-6 flex-row items-center">
                    <View className="mr-4 rounded-xl bg-blue-100 p-3">
                      <UserPlus size={24} color="#2563eb" />
                    </View>
                    <View>
                      <Text className="text-xl font-bold text-gray-900">
                        Your Details
                      </Text>
                      <Text className="text-gray-500">
                        Fill in your profile information
                      </Text>
                    </View>
                  </View>

                  <View className="space-y-4">
                    <FormInput
                      control={profileForm.control}
                      name="firstName"
                      label="First Name"
                      placeholder="e.g. Rahul"
                      icon={<User size={18} color="#6B7280" />}
                    />
                    <FormInput
                      control={profileForm.control}
                      name="lastName"
                      label="Last Name"
                      placeholder="e.g. Sharma"
                    />

                    <View className="flex-row items-center rounded-xl bg-gray-100 p-4 opacity-60">
                      <Phone size={18} color="#6B7280" />
                      <Text className="ml-3 text-base font-bold text-gray-600">
                        {phoneNumber}
                      </Text>
                    </View>

                    <FormInput
                      control={profileForm.control}
                      name="email"
                      label="Email (Optional)"
                      placeholder="email@example.com"
                      icon={<Mail size={18} color="#6B7280" />}
                      keyboardType="email-address"
                    />

                    {emailValue ? (
                      <FormInput
                        control={profileForm.control}
                        name="password"
                        label="Password"
                        placeholder="Min 6 characters"
                        secure
                        icon={<Shield size={18} color="#6B7280" />}
                      />
                    ) : null}
                  </View>

                  <Button
                    onPress={profileForm.handleSubmit(handleProfileSubmit)}
                    className="mb-10 mt-8 h-16 rounded-2xl bg-brand-blue"
                    label="Continue"
                    textClassName="text-lg font-bold"
                  />
                </View>
              )}

              {/* STEP 4: REFERRAL */}
              {step === 'referral' && (
                <View>
                  <View className="mb-6 items-center">
                    <View className="mb-4 rounded-full bg-purple-50 p-6">
                      <Gift size={40} color="#7c3aed" />
                    </View>
                    <Text className="text-2xl font-bold text-gray-900">
                      Referral Code
                    </Text>
                    <Text className="mt-2 px-4 text-center text-gray-500">
                      If someone referred you, enter their code below. This is
                      optional — you can skip this step.
                    </Text>
                  </View>

                  <Controller
                    control={referralForm.control}
                    name="referralCode"
                    render={({
                      field: { onChange, value },
                      fieldState: { error },
                    }) => (
                      <View className="mb-6">
                        <View
                          className={`flex-row items-center rounded-2xl border-2 bg-gray-50 px-4 ${error ? 'border-red-500' : 'border-gray-100'
                            }`}
                        >
                          <Gift size={18} color="#6B7280" />
                          <TextInput
                            placeholder="Enter referral code"
                            placeholderTextColor="#9CA3AF"
                            className="flex-1 py-5 text-lg font-bold text-gray-900"
                            value={value}
                            onChangeText={onChange}
                            autoCapitalize="characters"
                            style={{
                              paddingBottom: 28,
                              paddingLeft: 12,
                            }}
                          />
                        </View>
                        {error && (
                          <Text className="mt-2 font-medium text-red-500">
                            {error.message}
                          </Text>
                        )}
                      </View>
                    )}
                  />

                  <Button
                    onPress={referralForm.handleSubmit(handleFinalSubmit)}
                    className="h-16 rounded-2xl bg-brand-blue"
                    disabled={isSigningUp}
                    loading={isSigningUp}
                    label="Create Account"
                    textClassName="text-lg font-bold"
                  />

                  <TouchableOpacity
                    onPress={() => handleFinalSubmit()}
                    disabled={isSigningUp}
                    className="mt-4 items-center py-3"
                  >
                    <Text className="text-base font-semibold text-gray-500">
                      Skip for now
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </View>
  );
}

function FormInput({
  control,
  name,
  label,
  placeholder,
  icon,
  secure = false,
  keyboardType = 'default',
}: any) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <View className="mb-4">
          <Text className="mb-1.5 ml-1 text-sm font-bold text-gray-600">
            {label}
          </Text>
          <View
            className={`flex-row items-center rounded-xl border bg-gray-50 px-4 ${error ? 'border-red-500' : 'border-gray-200'
              }`}
          >
            {icon && <View className="mr-2">{icon}</View>}
            <TextInput
              secureTextEntry={secure}
              placeholder={placeholder}
              placeholderTextColor="#9CA3AF"
              className="flex-1 py-4 pb-[20px] text-base text-gray-900"
              value={value}
              onChangeText={onChange}
              keyboardType={keyboardType}
              autoCapitalize={secure ? 'none' : 'words'}
            />
          </View>
          {error && (
            <Text className="mt-1 text-xs text-red-500">{error.message}</Text>
          )}
        </View>
      )}
    />
  );
}
