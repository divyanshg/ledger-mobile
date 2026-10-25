import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Phone, User, UserPlus } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useCreateStaff } from '@/api/staff';
import { BaseView, Button, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

const addStaffSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid Indian mobile number'),
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required'),
});

type AddStaffForm = z.infer<typeof addStaffSchema>;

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
        <UserPlus size={20} color="#3B82F6" />
        <Text className="text-sm font-medium text-blue-800">
          Staff members get read-only access
        </Text>
      </View>
      <Text className="mt-1 text-xs text-blue-600">
        They can view your accounts, ledgers, interest, and committees but
        cannot create or modify anything.
      </Text>
    </View>
  );
}

function PhoneField({ control, error }: { control: any; error?: string }) {
  return (
    <Controller
      control={control}
      name="phoneNumber"
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label="Phone Number *"
          icon={<Phone size={18} color="#6B7280" />}
          error={error}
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
  );
}

function NameField({
  control,
  name,
  label,
  placeholder,
  error,
}: {
  control: any;
  name: 'firstName' | 'middleName' | 'lastName';
  label: string;
  placeholder: string;
  error?: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <FormField
          label={label}
          icon={<User size={18} color="#6B7280" />}
          error={error}
        >
          <TextInput
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            autoCapitalize="words"
            className="flex-1 py-3 text-base text-gray-900"
          />
        </FormField>
      )}
    />
  );
}

function useAddStaffSubmit() {
  const router = useRouter();
  const { mutateAsync: createStaff, isPending } = useCreateStaff();

  const onSubmit = async (data: AddStaffForm) => {
    try {
      await createStaff({
        phoneNumber: `+91${data.phoneNumber}`,
        firstName: data.firstName.trim(),
        middleName: data.middleName?.trim() || undefined,
        lastName: data.lastName.trim(),
      });
      toast.success('Staff member added successfully');
      router.back();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to add staff member';
      toast.error(message);
    }
  };

  return { onSubmit, isPending };
}

export default function AddStaffScreen() {
  const { onSubmit, isPending } = useAddStaffSubmit();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AddStaffForm>({
    resolver: zodResolver(addStaffSchema),
    defaultValues: {
      phoneNumber: '',
      firstName: '',
      middleName: '',
      lastName: '',
    },
  });

  return (
    <BaseView>
      <ScreenHeader title="Add Staff Member" />
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 16 }}
      >
        <InfoBanner />
        <PhoneField control={control} error={errors.phoneNumber?.message} />
        <NameField
          control={control}
          name="firstName"
          label="First Name *"
          placeholder="First name"
          error={errors.firstName?.message}
        />
        <NameField
          control={control}
          name="middleName"
          label="Middle Name"
          placeholder="Middle name (optional)"
        />
        <NameField
          control={control}
          name="lastName"
          label="Last Name *"
          placeholder="Last name"
          error={errors.lastName?.message}
        />
        <View className="mt-4">
          <Button
            label="Add Staff Member"
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            className="h-14"
          />
        </View>
      </KeyboardAwareScrollView>
    </BaseView>
  );
}
