import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';

import { useRegister } from '@/api/auth';
import { useAuth } from '@/lib';
import {
  type RegisterFormData,
  registerSchema,
} from '@/lib/schemas/register.schema';
import { type RegisterVariables, type User } from '@/types';

import { useCurrentUser } from '../stores';

const parseUserName = (fullName: string) => {
  const names = fullName.trim().split(' ');
  return {
    firstName: names[0],
    middleName: names.length > 1 ? names.slice(1).join(' ') : null,
  };
};

export const useRegistrationForm = () => {
  const router = useRouter();
  const {
    mutateAsync: registerUser,
    isPending,
    isError,
    error,
  } = useRegister();
  const { signIn, setUserExists, phone_number } = useAuth();
  const { setUser } = useCurrentUser();

  const methods = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      firstName: '',
      lastName: '',
      // day: '',
      // month: '',
      // year: '',
    },
  });

  const handleRegistrationSuccess = (data: any) => {
    const { access_token, refresh_token, user } = data;

    signIn({ access: access_token, refresh: refresh_token, expiresAt: Date.now() + (data.expires_in ?? 900) * 1000 });
    setUserExists(true);
    setUser({
      ...(user as User),
      hasPassword: true,
    });
    router.push('/');
  };

  const handleContinue = async (formData: RegisterFormData) => {
    const { firstName: fullName, lastName } = formData;
    const { firstName, middleName } = parseUserName(fullName);

    const userData: RegisterVariables = {
      firstName,
      middleName,
      lastName,
      provider: 'phone_otp',
      identifier: phone_number!,
    };

    try {
      const response = await registerUser(userData);
      handleRegistrationSuccess(response.data);
    } catch (err) {
      console.log('Registration error:', err);
    }
  };

  return {
    methods,
    handleContinue,
    isPending,
    isError,
    error,
  };
};
