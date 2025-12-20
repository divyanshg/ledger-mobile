import { Link } from 'expo-router';
import { UserIcon } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import ScreenHeader from '../ui/screen-header';

function DashboardHeader() {
  return (
    <View className="flex flex-row justify-between">
      <ScreenHeader
        title="Accounts"
        desc="Manage accounts and their transactions"
        backBtnEnabled={false}
        darkMode
        className="flex-1"
      />
      <Link href={'/profile'}>
        <View className="-mt-4 flex size-12 items-center justify-center rounded-full bg-white">
          <UserIcon />
        </View>
      </Link>
    </View>
  );
}

export default DashboardHeader;
