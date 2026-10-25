/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import {
  Mail,
  Phone,
  Search,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useAddExistingUser } from '@/api/admin/use-add-existing-user';
import { useCreateUser } from '@/api/admin/use-create-user';
import { useGetAgents } from '@/api/agents';
import api from '@/api/common/client';
import AgentPicker from '@/components/agent-picker';
import { BaseView, Button, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import type { APIResponse } from '@/types';

// ... (Schemas remain the same as your logic is correct) ...
const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian mobile number'),
});

const createUserSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    middleName: z.string().optional(),
    lastName: z.string().min(1, 'Last name is required'),
    displayName: z.string().optional(),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    phoneNumber: z.string().length(10),
    password: z.string().optional(),
  })
  .refine(
    (data) => !data.email || (data.password && data.password.length >= 6),
    {
      message: 'Password required for email users',
      path: ['password'],
    }
  );

const addExistingUserSchema = z.object({ displayName: z.string().optional() });

type WizardStep = 'phone' | 'user-exists' | 'create-user';

export default function AddUserPage() {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>('phone');
  const [existingUser, setExistingUser] = useState<any>(null);
  const [isCheckingUser, setIsCheckingUser] = useState(false);
  const [assignedAgentUserId, setAssignedAgentUserId] = useState<
    string | undefined
  >(undefined);

  const { mutateAsync: createUser } = useCreateUser();
  const { mutateAsync: addExistingUser } = useAddExistingUser();
  const { data: agentsData } = useGetAgents();
  const agents = agentsData?.data ?? [];

  const phoneForm = useForm({ resolver: zodResolver(phoneSchema) });
  const createUserForm = useForm({ resolver: zodResolver(createUserSchema) });
  const addExistingUserForm = useForm({
    resolver: zodResolver(addExistingUserSchema),
  });

  const emailValue = createUserForm.watch('email');

  const handlePhoneSubmit = async (data: { phoneNumber: string }) => {
    const formattedPhone = `+91${data.phoneNumber}`;
    setIsCheckingUser(true);
    try {
      const response = await api.get<APIResponse<any>>(
        `admin/check-user-by-phone?phoneNumber=${encodeURIComponent(formattedPhone)}`
      );
      if (response.data.data?.exists) {
        setExistingUser(response.data.data.user);
        setStep('user-exists');
      } else {
        createUserForm.setValue('phoneNumber', data.phoneNumber);
        setStep('create-user');
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? 'Network error');
    } finally {
      setIsCheckingUser(false);
    }
  };

  const handleCreateUser = (data: any) => {
    const { displayName, ...rest } = data;
    toast.promise(
      createUser({
        ...rest,
        phoneNumber: `+91${data.phoneNumber}`,
        adminDisplayName: displayName || undefined,
        role: 'USER',
        assignedAgentUserId,
      } as any),
      {
        success: () => {
          router.back();
          return 'User created';
        },
        error: (err: any) => err.response?.data?.message ?? 'Error',
        loading: 'Creating...',
      }
    );
  };

  const handleAddExistingUser = (data: any) => {
    toast.promise(
      addExistingUser({
        userId: existingUser.id,
        adminDisplayName: data.displayName || undefined,
        assignedAgentUserId,
      }),
      {
        success: () => {
          router.back();
          return 'User added';
        },
        error: (err: any) => err.response?.data?.message ?? 'Error',
        loading: 'Adding...',
      }
    );
  };

  return (
    <BaseView className="bg-white">
      <ScreenHeader
        title={
          step === 'phone'
            ? 'Find User'
            : step === 'user-exists'
              ? 'Add Existing'
              : 'New User'
        }
        backBtnEnabled={step !== 'phone'}
        onClose={() => setStep('phone')}
      />

      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View className="px-0 pt-4">
          {/* STEP 1: PHONE SEARCH */}
          {step === 'phone' && (
            <View className="mt-4">
              <View className="mb-8 items-center">
                <View className="mb-4 rounded-full bg-blue-50 p-6">
                  <Search size={40} color="#2563eb" />
                </View>
                <Text className="text-2xl font-bold text-gray-900">
                  Add User
                </Text>
                <Text className="mt-2 px-4 text-center text-gray-500">
                  Search by phone number to link an existing user or create a
                  new profile.
                </Text>
              </View>

              <Controller
                control={phoneForm.control}
                name="phoneNumber"
                render={({
                  field: { onChange, value },
                  fieldState: { error },
                }) => (
                  <View>
                    <View
                      className={`flex-row items-center rounded-2xl border-2 bg-gray-50 px-4 ${error ? 'border-red-500' : 'border-gray-100'}`}
                    >
                      <Text className="text-xl font-bold text-gray-500">
                        +91
                      </Text>
                      <View className="mx-3 h-8 w-px bg-gray-300" />
                      <TextInput
                        autoFocus
                        keyboardType="phone-pad"
                        placeholder="Enter mobile number"
                        placeholderTextColor="#9CA3AF"
                        className="flex-1 py-5 text-xl font-bold text-gray-900"
                        maxLength={10}
                        value={value}
                        onChangeText={(text) =>
                          onChange(text.replace(/[^0-9]/g, '').slice(0, 10))
                        }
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
                className="mt-8 h-16 rounded-2xl bg-blue-600"
                disabled={isCheckingUser}
                loading={isCheckingUser}
                label="Search User"
                textClassName="text-lg font-bold"
              />
            </View>
          )}

          {/* STEP 2A: USER EXISTS */}
          {step === 'user-exists' && existingUser && (
            <View className="mt-2">
              <View className="mb-6 flex-row items-center rounded-2xl border border-green-100 bg-green-50 p-4">
                <ShieldCheck size={20} color="#16a34a" />
                <Text className="ml-2 font-semibold text-green-700">
                  Verified User Found
                </Text>
              </View>

              <View className="mb-8 items-center">
                {existingUser.profilePictureUrl ? (
                  <Image
                    source={{ uri: existingUser.profilePictureUrl }}
                    className="size-24 rounded-full border-4 border-white shadow-sm"
                  />
                ) : (
                  <View className="size-24 items-center justify-center rounded-full border-4 border-white bg-blue-600 shadow-sm">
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

              <View className="mb-6">
                <Text className="mb-2 ml-1 text-sm font-bold uppercase tracking-wider text-gray-600">
                  Account Display Name
                </Text>
                <Controller
                  control={addExistingUserForm.control}
                  name="displayName"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      placeholder="e.g. John (Main Branch)"
                      className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-base"
                      value={value}
                      onChangeText={onChange}
                    />
                  )}
                />
                <Text className="mt-2 px-1 text-xs text-gray-400">
                  This name is only visible to you for record-keeping.
                </Text>
              </View>

              <AgentPicker
                agents={agents}
                value={assignedAgentUserId}
                onChange={setAssignedAgentUserId}
              />

              <Button
                onPress={addExistingUserForm.handleSubmit(
                  handleAddExistingUser
                )}
                className="h-16 rounded-2xl bg-blue-600"
                label="Add to My Ledger"
                textClassName="text-lg font-bold"
              />
            </View>
          )}

          {/* STEP 2B: CREATE NEW USER */}
          {step === 'create-user' && (
            <View className="mt-2">
              <View className="mb-6 flex-row items-center">
                <View className="mr-4 rounded-xl bg-orange-100 p-3">
                  <UserPlus size={24} color="#ea580c" />
                </View>
                <View>
                  <Text className="text-xl font-bold text-gray-900">
                    New Profile
                  </Text>
                  <Text className="text-gray-500">
                    Add details to create a new record
                  </Text>
                </View>
              </View>

              <View className="space-y-4">
                <FormInput
                  control={createUserForm.control}
                  name="firstName"
                  label="First Name"
                  placeholder="e.g. Rahul"
                  icon={<User size={18} color="#6B7280" />}
                />
                <FormInput
                  control={createUserForm.control}
                  name="lastName"
                  label="Last Name"
                  placeholder="e.g. Sharma"
                />
                <FormInput
                  control={createUserForm.control}
                  name="displayName"
                  label="Display Name (Your View)"
                  placeholder="e.g. Rahul Contractor"
                />

                <View className="flex-row items-center rounded-xl bg-gray-100 p-4 opacity-60">
                  <Phone size={18} color="#6B7280" />
                  <Text className="ml-3 text-base font-bold text-gray-600">
                    +91 {createUserForm.getValues('phoneNumber')}
                  </Text>
                </View>

                <FormInput
                  control={createUserForm.control}
                  name="email"
                  label="Email (Optional)"
                  placeholder="email@example.com"
                  icon={<Mail size={18} color="#6B7280" />}
                />

                {emailValue && (
                  <FormInput
                    control={createUserForm.control}
                    name="password"
                    label="App Password"
                    placeholder="Min 6 characters"
                    secure
                  />
                )}
              </View>

              <AgentPicker
                agents={agents}
                value={assignedAgentUserId}
                onChange={setAssignedAgentUserId}
              />

              <Button
                onPress={createUserForm.handleSubmit(handleCreateUser)}
                className="mb-10 mt-8 h-16 rounded-2xl bg-blue-600"
                label="Save & Continue"
                textClassName="text-lg font-bold"
              />
            </View>
          )}
        </View>
      </KeyboardAwareScrollView>
    </BaseView>
  );
}

// Reusable Sub-component for form inputs to keep code clean
function FormInput({
  control,
  name,
  label,
  placeholder,
  icon,
  secure = false,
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
            className={`flex-row items-center rounded-xl border bg-gray-50 px-4 ${error ? 'border-red-500' : 'border-gray-200'}`}
          >
            {icon && <View className="mr-2">{icon}</View>}
            <TextInput
              secureTextEntry={secure}
              placeholder={placeholder}
              className="flex-1 py-4 text-base text-gray-900"
              value={value}
              onChangeText={onChange}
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
