import React from 'react';
import { Alert, View } from 'react-native';

import { Button } from '@/components/ui';
import { useAuth } from '@/lib';
import { useCurrentUser } from '@/lib/stores';

function LogoutBtn() {
  const { resetUser } = useCurrentUser();
  const { signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Confirm Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            resetUser();
            signOut();
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View>
      <Button
        onPress={handleLogout}
        label="Logout"
        className="h-14 bg-brand-primary py-4"
      />
    </View>
  );
}

export default LogoutBtn;
