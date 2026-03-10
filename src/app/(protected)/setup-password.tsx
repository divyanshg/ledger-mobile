import React from 'react';
import { toast } from 'sonner-native';

import { useSetPassword } from '@/api';
import {
  SetupPasswordForm,
  type SetupPasswordFormData,
} from '@/components/auth/setup-password-form';
import { BaseView } from '@/components/ui';
import { useAuth } from '@/lib';
import { useCurrentUser } from '@/lib/stores';

export default function SetupPassword() {
  const { setUserExists } = useAuth();
  const { mutateAsync: setPassword, isPending, error } = useSetPassword();
  const { user, setUser } = useCurrentUser();

  const onSubmit = (data: SetupPasswordFormData) => {
    setPassword(
      {
        password: data.password,
      },
      {
        onSuccess: () => {
          setUserExists(true);
          toast.success('Password set successfully');
          setUser({
            ...user,
            hasPassword: true,
          } as any);
        },
        onError: (err) => {
          toast.error(err.response?.data.message ?? 'Failed to set password');
        },
      }
    );
  };

  return (
    <BaseView className="p-0 !py-0">
      <SetupPasswordForm
        onSubmit={onSubmit}
        isLoading={isPending}
        error={error?.message}
      />
    </BaseView>
  );
}
