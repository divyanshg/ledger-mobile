import React from 'react';
import { View } from 'react-native';

import { Button, Text } from '@/components/ui';
import { useAuth } from '@/lib';

function Register() {
  const { signOut } = useAuth();
  return (
    <View>
      <Text> Register</Text>
      <Button onPress={() => signOut()} label="Logout" />
    </View>
  );
}

export default Register;
