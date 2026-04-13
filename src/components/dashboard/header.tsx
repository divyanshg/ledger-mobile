import { Link } from 'expo-router';
import { UserIcon } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { useGetProfile } from '@/api/auth/use-get-profile';

import { ProfileSwitcherTrigger } from '../profile-switcher';
import { Image } from '../ui/image';
import ScreenHeader from '../ui/screen-header';

interface DashboardHeaderProps {
  title?: string;
  description?: string;
}

function DashboardHeader({
  title = 'Accounts',
  description = 'Manage accounts and their transactions',
}: DashboardHeaderProps = {}) {
  const { data } = useGetProfile();
  const profilePictureUrl = data?.data?.profilePictureUrl;

  return (
    <View className="flex flex-row justify-between">
      <ScreenHeader
        title={title}
        desc={description}
        backBtnEnabled={false}
        darkMode
        className="flex-1"
      />
      <Link href={'/profile'}>
        <View className="-mt-4 flex flex-row items-center gap-x-2">
          {/* Profile switcher — only visible when the user has multiple roles */}
          <View>
            <ProfileSwitcherTrigger />
          </View>
          <View className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-white">
            {profilePictureUrl ? (
              <Image
                source={{ uri: profilePictureUrl }}
                style={{ width: 48, height: 48 }}
                contentFit="cover"
                transition={200}
              />
            ) : (
              <UserIcon size={24} color="#3B82F6" />
            )}
          </View>
        </View>
      </Link>
    </View>
  );
}

export default DashboardHeader;
