/* eslint-disable max-lines-per-function */
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Text, TextInput, TouchableOpacity } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, ControlledInput, View } from '@/components/ui';

// New type for email form data
export type EmailFormData = {
  email: string;
  password: string;
};

export type LoginFormProps = {
  onSubmit: any;
  mode?: 'phone' | 'email';
  isLoggingIn: boolean;
};

export const LoginForm = ({
  onSubmit = () => { },
  mode = 'phone',
  isLoggingIn,
}: LoginFormProps) => {
  const { control, handleSubmit } = useFormContext<any>();
  const router = useRouter();

  return (
    <View className="flex-1 bg-brand-blue">
      {/* 1. BACKGROUND & HEADER 
         Using a deep dark background (slate-900) creates a B2B/Financial premium feel.
         It contrasts sharply with the white form card below.
      */}
      <SafeAreaView className="flex-1">
        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 flex-col justify-end">
            {/* BRANDING SECTION */}
            <View className="flex px-6 pb-8 pt-10">
              <Text className="text-4xl font-bold text-white opacity-95">
                Right<Text className="text-blue-400">Khata</Text>
              </Text>
              <Text className="mt-2 text-lg font-medium text-slate-300">
                Manage your business.
              </Text>
            </View>

            {/* 2. THE "GLASSY" FORM CARD
               This white container with rounded-t-3xl (top corners rounded)
               simulates a sheet of paper or a ledger sliding up.
            */}
            <View className="h-auto w-full rounded-t-[40px] bg-white px-6 pb-12 pt-10 shadow-2xl">
              {/* Form Header */}
              <View className="mb-8 flex-row items-center justify-between">
                <Text
                  className="text-2xl font-bold text-brand-blue"
                  testID={
                    mode === 'phone'
                      ? 'phone-login-title'
                      : 'secure-login-title'
                  }
                >
                  {mode === 'phone' ? 'Phone Login' : 'Secure Login'}
                </Text>
                {/* Visual indicator of active mode */}
                <View className="rounded-full bg-blue-50 px-3 py-1">
                  <Text className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    {mode === 'phone' ? 'MOBILE' : 'EMAIL'}
                  </Text>
                </View>
              </View>

              <View className="gap-y-5">
                {mode === 'phone' ? (
                  // Phone Login Form
                  <View>
                    <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Mobile Number
                    </Text>
                    <Controller
                      control={control}
                      name="phoneNumber"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <View className="flex-row items-center gap-x-2 rounded-2xl border-0 bg-slate-50 px-4">
                          <Text className="font-medium text-slate-700">
                            +91
                          </Text>
                          <TextInput
                            onBlur={onBlur}
                            onChangeText={(text) => {
                              // Only allow digits and limit to 10 characters
                              const cleaned = text
                                .replace(/[^0-9]/g, '')
                                .slice(0, 10);
                              onChange(cleaned);
                            }}
                            value={value}
                            placeholder="Enter your mobile number"
                            keyboardType="phone-pad"
                            maxLength={10}
                            className="flex-1 py-4 font-medium text-slate-900"
                            testID="phone-input-field"
                          />
                        </View>
                      )}
                    />
                  </View>
                ) : (
                  // Email Login Form
                  <>
                    <View>
                      <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Email
                      </Text>
                      <ControlledInput
                        testID="email"
                        control={control}
                        name="email"
                        placeholder="name@company.com"
                        keyboardType="email-address"
                        className="rounded-2xl border-0 bg-slate-50 px-4 py-5 text-base font-medium text-slate-900"
                      />
                    </View>

                    <View>
                      <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Password
                      </Text>
                      <ControlledInput
                        testID="password"
                        control={control}
                        name="password"
                        placeholder="••••••••"
                        secureTextEntry
                        className="rounded-2xl border-0 bg-slate-50 px-4 py-5 text-base font-medium text-slate-900"
                      />
                      {/* <TouchableOpacity className="mt-2 self-end">
                        <Text className="text-sm font-medium text-blue-600">
                          Forgot?
                        </Text>
                      </TouchableOpacity> */}
                      <TouchableOpacity
                        className="mt-2 self-end"
                        onPress={() =>
                          router.push(
                            '/forgot-password?provider=email_password'
                          )
                        }
                      >
                        <Text className="text-sm font-medium text-blue-600">
                          Forgot Password?
                        </Text>
                      </TouchableOpacity>
                    </View>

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
                            // A darker border or background for the select to differentiate it
                            className="rounded-2xl border border-slate-200 bg-white p-4"
                          />
                        )}
                      />
                    </View> */}
                  </>
                )}

                <View className="android:mt-6 ios:mb-6">
                  <Button
                    label={isLoggingIn ? 'Verifying...' : 'Login'}
                    onPress={handleSubmit(onSubmit)}
                    disabled={isLoggingIn}
                    loading={isLoggingIn}
                    // Making the button massive and bold
                    className="h-14 w-full rounded-2xl bg-brand-blue py-4 shadow-lg shadow-blue-900/20"
                    textClassName="text-white font-bold"
                    testID="submit-phone-button"
                  />
                </View>
              </View>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </View>
  );
};
