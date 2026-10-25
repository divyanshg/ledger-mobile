/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { toast } from 'sonner-native';

import { Button } from '@/components/ui';
import { useAuth } from '@/lib';
import { usePasswordLogin } from '@/lib/hooks/use-password-login';
import {
  type PasswordLoginFormData,
  passwordLoginSchema,
} from '@/lib/schemas/login.schemas';

export default function PasswordLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { phone_number } = useAuth();
  const { handleLogin, isLoggingIn, loginError } = usePasswordLogin();
  const insets = useSafeAreaInsets();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PasswordLoginFormData>({
    resolver: zodResolver(passwordLoginSchema),
    mode: 'onSubmit',
    defaultValues: {
      password: '',
      // role: 'USER',
    },
  });

  const password = watch('password');

  const onSubmit = (data: PasswordLoginFormData) => {
    handleLogin(data);
  };

  // Show API error as toast
  React.useEffect(() => {
    if (loginError) {
      const message =
        (loginError as any).response?.data?.message ?? 'Login failed';
      toast.error(message);
    }
  }, [loginError]);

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
            <View>
              <Text className="text-4xl font-bold text-white opacity-95">
                Right<Text className="text-blue-400">Khata</Text>
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                Manage your business.
              </Text>
            </View>
          </View>

          {/* Form Card */}
          <View className="w-full rounded-t-[40px] bg-white px-6 pb-12 pt-10 shadow-2xl">
            <View className="mb-8 flex-row items-center justify-between">
              <Text
                className="text-2xl font-bold text-brand-blue"
                testID="welcome-back-title"
              >
                Welcome Back
              </Text>
              <View className="rounded-full bg-blue-50 px-3 py-1">
                <Text className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  SECURE
                </Text>
              </View>
            </View>

            {/* Phone display */}
            {phone_number && (
              <View className="mb-6 rounded-2xl bg-slate-50 px-4 py-3">
                <Text className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Logging in as
                </Text>
                <Text className="mt-1 text-base font-semibold text-slate-800">
                  {phone_number}
                </Text>
              </View>
            )}

            <View className="gap-y-5">
              {/* Password Field */}
              <View>
                <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Password
                </Text>
                <View className="flex-row items-center rounded-2xl bg-slate-50 px-4">
                  <TextInput
                    testID="password-input-field"
                    onChangeText={(v) => setValue('password', v)}
                    value={password}
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    className="flex-1 py-5 text-base font-medium text-slate-900"
                  />
                  <TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
                    <Text className="text-sm font-medium text-blue-600">
                      {showPassword ? 'Hide' : 'Show'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text
                  className={`ml-1 mt-1 text-xs text-red-500 ${errors.password ? 'opacity-100' : 'opacity-0'}`}
                >
                  {errors.password?.message || ' '}
                </Text>
              </View>

              {/* Role Selector */}
              {/* <View>
                <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Access Role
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
                      placeholder="Select Account Role"
                      className="rounded-2xl border border-slate-200 bg-white p-4"
                    />
                  )}
                />
              </View> */}

              {/* Use a different number */}
              <TouchableOpacity
                onPress={() => router.back()}
                className="self-start"
              >
                <Text className="text-sm font-medium text-blue-600">
                  ← Use a different number
                </Text>
              </TouchableOpacity>

              {/* Forgot Password */}
              <TouchableOpacity
                onPress={() =>
                  router.push('/forgot-password?provider=phone_password')
                }
                className="self-start"
              >
                <Text className="text-sm font-medium text-blue-600">
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              <View className="mt-4">
                <Button
                  testID="submit-password-button"
                  label={isLoggingIn ? 'Verifying...' : 'Login'}
                  onPress={handleSubmit(onSubmit)}
                  disabled={isLoggingIn}
                  loading={isLoggingIn}
                  className="h-14 w-full rounded-2xl bg-brand-blue py-4 shadow-lg shadow-blue-900/20"
                  textClassName="text-white font-bold"
                />
              </View>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </View>
  );
}
