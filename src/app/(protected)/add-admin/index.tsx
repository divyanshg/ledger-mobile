/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Mail, Phone, User, UserPlus } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useCreateAdmin } from '@/api/admin/use-create-admin';
import { BaseView, Button, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

const schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required'),
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    .regex(/^[6-9]\d{9}$/, 'Enter a valid Indian mobile number'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  package: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : 0)),
});

type FormData = z.input<typeof schema>;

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
            className={`flex-row items-center rounded-xl border bg-gray-50 px-4 ${error ? 'border-red-500' : 'border-gray-200'}`}
          >
            {icon && <View className="mr-2">{icon}</View>}
            <TextInput
              secureTextEntry={secure}
              keyboardType={keyboardType}
              placeholder={placeholder}
              placeholderTextColor="#9CA3AF"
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

export default function AddAdminPage() {
  const router = useRouter();
  const { mutateAsync: createAdmin } = useCreateAdmin();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      middleName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      password: '',
      package: '0',
    },
  });

  const emailValue = form.watch('email');

  const handleSubmit = (data: FormData) => {
    const payload = {
      firstName: data.firstName,
      middleName: data.middleName || undefined,
      lastName: data.lastName,
      phoneNumber: `+91${data.phoneNumber}`,
      email: data.email || undefined,
      password: data.password,
      package: Number(data.package ?? 0),
      role: 'ADMIN' as const,
    };

    toast.promise(createAdmin(payload), {
      loading: 'Creating admin...',
      success: () => {
        router.back();
        return 'Admin created successfully';
      },
      error: (err: any) =>
        err?.response?.data?.message ?? 'Failed to create admin',
    });
  };

  return (
    <BaseView className="bg-white">
      <ScreenHeader title="Create Admin" />

      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View className="px-0 pt-4">
          <View className="mb-6 flex-row items-center">
            <View className="mr-4 rounded-xl bg-blue-100 p-3">
              <UserPlus size={24} color="#2563eb" />
            </View>
            <View>
              <Text className="text-xl font-bold text-gray-900">New Admin</Text>
              <Text className="text-gray-500">
                Fill in the details to create an admin account
              </Text>
            </View>
          </View>

          <View className="space-y-1">
            <FormInput
              control={form.control}
              name="firstName"
              label="First Name"
              placeholder="e.g. Ramesh"
              icon={<User size={18} color="#6B7280" />}
            />
            <FormInput
              control={form.control}
              name="middleName"
              label="Middle Name (Optional)"
              placeholder="e.g. Kumar"
            />
            <FormInput
              control={form.control}
              name="lastName"
              label="Last Name"
              placeholder="e.g. Sharma"
            />

            {/* Phone number with +91 prefix */}
            <Controller
              control={form.control}
              name="phoneNumber"
              render={({
                field: { onChange, value },
                fieldState: { error },
              }) => (
                <View className="mb-4">
                  <Text className="mb-1.5 ml-1 text-sm font-bold text-gray-600">
                    Phone Number
                  </Text>
                  <View
                    className={`flex-row items-center rounded-xl border bg-gray-50 px-4 ${error ? 'border-red-500' : 'border-gray-200'}`}
                  >
                    <Phone size={18} color="#6B7280" />
                    <Text className="ml-2 mr-1 text-base font-bold text-gray-600">
                      +91
                    </Text>
                    <View className="mx-2 h-6 w-px bg-gray-300" />
                    <TextInput
                      keyboardType="phone-pad"
                      placeholder="00000 00000"
                      placeholderTextColor="#9CA3AF"
                      className="flex-1 py-4 text-base text-gray-900"
                      maxLength={10}
                      value={value}
                      onChangeText={(t) =>
                        onChange(t.replace(/[^0-9]/g, '').slice(0, 10))
                      }
                    />
                  </View>
                  {error && (
                    <Text className="mt-1 text-xs text-red-500">
                      {error.message}
                    </Text>
                  )}
                </View>
              )}
            />

            <FormInput
              control={form.control}
              name="email"
              label="Email (Optional)"
              placeholder="admin@example.com"
              icon={<Mail size={18} color="#6B7280" />}
              keyboardType="email-address"
            />

            <FormInput
              control={form.control}
              name="password"
              label="Password"
              placeholder="Min 6 characters"
              secure
            />

            <FormInput
              control={form.control}
              name="package"
              label="Max Users (Package)"
              placeholder="e.g. 20  (0 = unlimited)"
              keyboardType="number-pad"
            />
          </View>

          <Button
            onPress={form.handleSubmit(handleSubmit)}
            className="mb-10 mt-6 h-16 rounded-2xl bg-blue-600"
            label="Create Admin"
            textClassName="text-lg font-bold"
          />
        </View>
      </KeyboardAwareScrollView>
    </BaseView>
  );
}
