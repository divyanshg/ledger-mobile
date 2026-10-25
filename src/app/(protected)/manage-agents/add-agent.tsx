import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { HandCoins, Phone, ShieldCheck, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useCreateAgent } from '@/api/agents';
import api from '@/api/common/client';
import { BaseView, Button, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import type { APIResponse } from '@/types';

type ExistingUser = {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  phoneNumber: string;
  profilePictureUrl: string | null;
};

const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian mobile number'),
});

const nameSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
});

type WizardStep = 'phone' | 'agent-exists' | 'create-agent';

function FormField({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mb-4">
      <Text className="mb-1 text-sm font-medium text-gray-700">{label}</Text>
      <View className="flex-row items-center rounded-lg border border-gray-200 bg-white px-3">
        <View className="mr-2">{icon}</View>
        {children}
      </View>
      {error ? (
        <Text className="mt-1 text-xs text-red-500">{error}</Text>
      ) : null}
    </View>
  );
}

function InfoBanner() {
  return (
    <View className="mb-6 rounded-lg bg-blue-50 p-4">
      <View className="flex-row items-center gap-2">
        <HandCoins size={20} color="#3B82F6" />
        <Text className="text-sm font-medium text-blue-800">
          Agents collect payments on your behalf
        </Text>
      </View>
      <Text className="mt-1 text-xs text-blue-600">
        Every collection they record needs your approval before it&apos;s
        confirmed. Rejected collections restore the user&apos;s balance.
      </Text>
    </View>
  );
}

// Splits "First Middle Last" into the firstName/middleName/lastName shape
// the API expects - lets the create-agent form use a single field while
// backend/DB fields stay unchanged.
function splitFullName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0],
    middleName: parts.length > 2 ? parts.slice(1, -1).join(' ') : undefined,
    lastName: parts.length > 1 ? parts[parts.length - 1] : undefined,
  };
}

// eslint-disable-next-line max-lines-per-function
export default function AddAgentScreen() {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [existingUser, setExistingUser] = useState<ExistingUser | null>(null);
  const [isCheckingUser, setIsCheckingUser] = useState(false);

  const { mutateAsync: createAgent, isPending } = useCreateAgent();

  const phoneForm = useForm({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phoneNumber: '' },
  });
  const nameForm = useForm({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: '' },
  });

  const handlePhoneSubmit = async (data: { phoneNumber: string }) => {
    const formattedPhone = `+91${data.phoneNumber}`;
    setPhoneNumber(formattedPhone);
    setIsCheckingUser(true);
    try {
      const response = await api.get<
        APIResponse<{
          exists: boolean;
          user: ExistingUser | null;
        }>
      >(
        `admin/check-user-by-phone?phoneNumber=${encodeURIComponent(formattedPhone)}`
      );
      if (response.data.data?.exists && response.data.data.user) {
        setExistingUser(response.data.data.user);
        setStep('agent-exists');
      } else {
        setStep('create-agent');
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? 'Network error');
    } finally {
      setIsCheckingUser(false);
    }
  };

  const handleAddExistingAsAgent = async () => {
    if (!existingUser) return;
    try {
      await createAgent({
        phoneNumber,
        firstName: existingUser.firstName,
        middleName: existingUser.middleName ?? undefined,
        lastName: existingUser.lastName ?? undefined,
      });
      toast.success('Agent added successfully');
      router.back();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.errors?.[0] ??
          err?.response?.data?.message ??
          'Failed to add agent'
      );
    }
  };

  const handleCreateAgent = async (data: { name: string }) => {
    try {
      await createAgent({ phoneNumber, ...splitFullName(data.name) });
      toast.success('Agent added successfully');
      router.back();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.errors?.[0] ??
          err?.response?.data?.message ??
          'Failed to add agent'
      );
    }
  };

  return (
    <BaseView>
      <ScreenHeader
        title={
          step === 'phone'
            ? 'Add Agent'
            : step === 'agent-exists'
              ? 'Add Existing'
              : 'New Agent'
        }
        backBtnEnabled={step !== 'phone'}
        onClose={() => setStep('phone')}
      />
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 16 }}
      >
        {step === 'phone' && (
          <>
            <InfoBanner />
            <Controller
              control={phoneForm.control}
              name="phoneNumber"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormField
                  label="Phone Number *"
                  icon={<Phone size={18} color="#6B7280" />}
                  error={phoneForm.formState.errors.phoneNumber?.message}
                >
                  <Text className="text-base text-gray-500">+91</Text>
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Enter 10-digit number"
                    keyboardType="phone-pad"
                    maxLength={10}
                    className="flex-1 py-3 pl-1 text-base text-gray-900"
                  />
                </FormField>
              )}
            />
            <Button
              label="Continue"
              onPress={phoneForm.handleSubmit(handlePhoneSubmit)}
              loading={isCheckingUser}
              className="mt-4 h-14"
            />
          </>
        )}

        {step === 'agent-exists' && existingUser && (
          <>
            <View className="mb-6 flex-row items-center rounded-2xl border border-green-100 bg-green-50 p-4">
              <ShieldCheck size={20} color="#16a34a" />
              <Text className="ml-2 font-semibold text-green-700">
                This person already has an account
              </Text>
            </View>
            <View className="mb-8 items-center">
              {existingUser.profilePictureUrl ? (
                <Image
                  source={{ uri: existingUser.profilePictureUrl }}
                  className="size-24 rounded-full border-4 border-white shadow-sm"
                />
              ) : (
                <View className="size-24 items-center justify-center rounded-full border-4 border-white bg-brand-blue shadow-sm">
                  <Text className="text-3xl font-bold text-white">
                    {existingUser.firstName?.[0]}
                    {existingUser.lastName?.[0]}
                  </Text>
                </View>
              )}
              <Text className="mt-4 text-2xl font-bold text-gray-900">
                {existingUser.firstName} {existingUser.lastName}
              </Text>
              <Text className="font-medium text-gray-500">
                {existingUser.phoneNumber}
              </Text>
            </View>
            <Text className="mb-6 text-center text-sm text-gray-500">
              They&apos;ll also become your agent, without changing anything
              about their existing account.
            </Text>
            <Button
              label="Add as Agent"
              onPress={handleAddExistingAsAgent}
              loading={isPending}
              className="h-14"
            />
          </>
        )}

        {step === 'create-agent' && (
          <>
            <InfoBanner />
            <View className="mb-4 flex-row items-center rounded-lg bg-gray-100 p-3 opacity-60">
              <Phone size={18} color="#6B7280" />
              <Text className="ml-3 text-base font-bold text-gray-600">
                {phoneNumber}
              </Text>
            </View>
            <Controller
              control={nameForm.control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <FormField
                  label="Full Name *"
                  icon={<User size={18} color="#6B7280" />}
                  error={nameForm.formState.errors.name?.message}
                >
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="e.g. Rahul Sharma"
                    autoCapitalize="words"
                    autoFocus
                    className="flex-1 py-3 text-base text-gray-900"
                  />
                </FormField>
              )}
            />
            <Button
              label="Add Agent"
              onPress={nameForm.handleSubmit(handleCreateAgent)}
              loading={isPending}
              className="mt-4 h-14"
            />
          </>
        )}
      </KeyboardAwareScrollView>
    </BaseView>
  );
}
