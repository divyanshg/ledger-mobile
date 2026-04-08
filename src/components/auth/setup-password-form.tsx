/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import {
  type SetupPasswordFormData,
  setupPasswordSchema,
} from '@/lib/schemas/login.schemas';

export type { SetupPasswordFormData };

interface SetupPasswordFormProps {
  onSubmit: (data: SetupPasswordFormData) => void;
  isLoading: boolean;
  error?: string;
}

export function SetupPasswordForm({
  onSubmit,
  isLoading,
  error,
}: SetupPasswordFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isValid, touchedFields },
  } = useForm<SetupPasswordFormData>({
    resolver: zodResolver(setupPasswordSchema),
    mode: 'onChange',
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');
  const confirmPassword = watch('confirmPassword');

  const rules = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
  ];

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
            <View className="flex px-6 pt-10">
              <Text className="text-4xl font-bold text-white opacity-95">
                Right<Text className="text-blue-400">Khata</Text>
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                Manage your business.
              </Text>
            </View>

            <View className="flex px-6 pb-8 pt-10">
              <Text className="text-3xl font-bold text-white">
                Secure Your Account
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                Create a strong password to protect your account.
              </Text>
            </View>

            <View className="h-auto w-full rounded-t-[40px] bg-white px-6 pb-12 pt-10 shadow-2xl">
              <View className="mb-8 flex-row items-center justify-between">
                <Text className="text-2xl font-bold text-brand-blue">
                  Set Password
                </Text>
                <View className="rounded-full bg-blue-50 px-3 py-1">
                  <Text className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    ONE TIME
                  </Text>
                </View>
              </View>

              <View className="gap-y-5">
                {/* Password Field */}
                <View>
                  <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    New Password
                  </Text>
                  <View className="flex-row items-center rounded-2xl bg-slate-50 px-4">
                    <TextInput
                      testID="password"
                      onChangeText={(v) =>
                        setValue('password', v, { shouldValidate: true })
                      }
                      onBlur={() => {
                        setValue('password', password, { shouldTouch: true });
                        trigger('password');
                      }}
                      value={password}
                      placeholder="••••••••"
                      secureTextEntry={!showPassword}
                      className="flex-1 py-5 text-base font-medium text-slate-900"
                      style={{ color: '#0f172a' }}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword((p) => !p)}
                    >
                      <Text className="text-sm font-medium text-blue-600">
                        {showPassword ? 'Hide' : 'Show'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {touchedFields.password && errors.password && (
                    <Text className="ml-1 mt-1 text-xs text-red-500">
                      {errors.password.message}
                    </Text>
                  )}
                </View>

                {/* Password strength rules */}
                <View className="flex-row flex-wrap gap-2">
                  {rules.map((rule) => (
                    <View
                      key={rule.label}
                      className={`rounded-full px-3 py-1 ${rule.met ? 'bg-green-100' : 'bg-slate-100'
                        }`}
                    >
                      <Text
                        className={`text-xs font-medium ${rule.met ? 'text-green-700' : 'text-slate-400'
                          }`}
                      >
                        {rule.met ? '✓ ' : ''}
                        {rule.label}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Confirm Password Field */}
                <View>
                  <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Confirm Password
                  </Text>
                  <View className="flex-row items-center rounded-2xl bg-slate-50 px-4">
                    <TextInput
                      testID="confirmPassword"
                      onChangeText={(v) =>
                        setValue('confirmPassword', v, { shouldValidate: true })
                      }
                      onBlur={() => {
                        setValue('confirmPassword', confirmPassword, {
                          shouldTouch: true,
                        });
                        trigger('confirmPassword');
                      }}
                      value={confirmPassword}
                      placeholder="••••••••"
                      secureTextEntry={!showConfirm}
                      className="flex-1 py-5 text-base font-medium text-slate-900"
                      style={{ color: '#0f172a' }}
                    />
                    <TouchableOpacity onPress={() => setShowConfirm((p) => !p)}>
                      <Text className="text-sm font-medium text-blue-600">
                        {showConfirm ? 'Hide' : 'Show'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {touchedFields.confirmPassword && errors.confirmPassword && (
                    <Text className="ml-1 mt-1 text-xs text-red-500">
                      {errors.confirmPassword.message}
                    </Text>
                  )}
                </View>

                {/* API error */}
                {error && (
                  <View className="rounded-lg bg-red-50 px-4 py-2">
                    <Text className="text-sm font-medium text-red-600">
                      {error}
                    </Text>
                  </View>
                )}

                <View className="mt-4">
                  <Button
                    testID="set-password-button"
                    label={isLoading ? 'Saving...' : 'Set Password & Continue'}
                    onPress={handleSubmit(onSubmit)}
                    disabled={!isValid || isLoading}
                    loading={isLoading}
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
