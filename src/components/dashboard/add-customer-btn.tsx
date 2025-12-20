import { Link } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import RoleGate from '../role-gate';
import { Button } from '../ui';

function AddCustomerBtn() {
  return (
    <RoleGate allowRoles={['ADMIN']}>
      <View className="flex flex-row items-center justify-end">
        <Link asChild href={'/add-user'}>
          <Button
            label="Add User"
            className="h-12 rounded-lg bg-brand-primary"
            textClassName="font-bold text-lg"
          />
        </Link>
      </View>
    </RoleGate>
  );
}

export default AddCustomerBtn;
