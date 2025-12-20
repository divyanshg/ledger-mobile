import { Stack } from 'expo-router';

import { useAuth } from '@/lib';

export default function AuthLayout() {
  const { status, userExists } = useAuth();

  return (
    <Stack>
      <Stack.Protected guard={['signOut', 'idle'].includes(status)}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="email-login" options={{ headerShown: false }} />
        <Stack.Screen name="phone-number" options={{ headerShown: false }} />
        <Stack.Screen name="otp" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={status === 'signIn' && !userExists}>
        <Stack.Screen name="register" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
