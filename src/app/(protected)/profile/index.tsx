import { format } from 'date-fns';
import { Link } from 'expo-router';
import {
  Calendar,
  ShoppingBag,
  ShoppingCart,
  User as UserIcon,
} from 'lucide-react-native';
import React from 'react';
import { ScrollView, View } from 'react-native';

import { useGetProfile } from '@/api/auth/use-get-profile';
import LogoutBtn from '@/components/logout-btn';
import { ProfilePicturePicker } from '@/components/profile-picture-picker';
import RoleGate from '@/components/role-gate';
import { BaseView, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import { useCart } from '@/lib/stores';

function ProfileInfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <View className="mb-4 flex-row items-center rounded-lg border border-gray-200 bg-white p-4">
      <View className="mr-4">{icon}</View>
      <View className="flex-1">
        <Text className="text-xs text-gray-500">{label}</Text>
        <Text className="mt-1 text-base font-semibold text-gray-900">
          {value || 'N/A'}
        </Text>
      </View>
    </View>
  );
}

function ProfileHeader({
  fullName,
  role,
  profilePictureUrl,
}: {
  fullName: string;
  role: string;
  profilePictureUrl?: string | null;
}) {
  return (
    <View className="mb-6 items-center rounded-lg bg-brand-blue p-6">
      <View className="mb-4">
        <ProfilePicturePicker
          currentPictureUrl={profilePictureUrl}
          size={96}
          editable={true}
        />
      </View>
      <Text className="text-2xl font-bold text-white">{fullName}</Text>
      {/* <View className="mt-2 rounded-full bg-white/20 px-4 py-1">
        <Text className="text-sm font-semibold text-white">{role}</Text>
      </View> */}
    </View>
  );
}

function ShoppingStats({
  totalCarts,
  totalItems,
}: {
  totalCarts: number;
  totalItems: number;
}) {
  return (
    <View className="mb-6">
      <Text className="mb-4 text-lg font-semibold text-gray-900">
        Shopping Stats
      </Text>
      <View className="flex-row gap-3">
        <View className="flex-1 items-center rounded-lg border border-gray-200 bg-white p-4">
          <ShoppingCart size={32} color="#3B82F6" />
          <Text className="mt-2 text-2xl font-bold text-gray-900">
            {totalCarts}
          </Text>
          <Text className="text-sm text-gray-500">Active Carts</Text>
        </View>
        <View className="flex-1 items-center rounded-lg border border-gray-200 bg-white p-4">
          <ShoppingBag size={32} color="#3B82F6" />
          <Text className="mt-2 text-2xl font-bold text-gray-900">
            {totalItems}
          </Text>
          <Text className="text-sm text-gray-500">Total Items</Text>
        </View>
      </View>
    </View>
  );
}

type AdminCart = {
  adminId: string;
  adminName: string;
  items: { product: any; quantity: number }[];
};

function ActiveCarts({ carts }: { carts: AdminCart[] }) {
  if (carts.length === 0) return null;

  return (
    <View className="mb-6">
      <Text className="mb-4 text-lg font-semibold text-gray-900">
        Active Carts
      </Text>
      {carts.map((cart) => (
        <Link key={cart.adminId} href={`/cart/${cart.adminId}`} asChild>
          <View className="mb-3 flex-row items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900">
                {cart.adminName}
              </Text>
              <Text className="text-sm text-gray-500">
                {cart.items.length} product
                {cart.items.length !== 1 ? 's' : ''} ·{' '}
                {cart.items.reduce((sum, item) => sum + item.quantity, 0)} item
                {cart.items.reduce((sum, item) => sum + item.quantity, 0) !== 1
                  ? 's'
                  : ''}
              </Text>
            </View>
            <ShoppingCart size={24} color="#3B82F6" />
          </View>
        </Link>
      ))}
    </View>
  );
}

type ProfileUser = {
  id: string;
  username: string;
  createdAt: Date;
  isActive: boolean;
  referralCode?: { code: string };
  authIds: { identifier: string }[];
};

function AccountInfo({ user }: { user: ProfileUser }) {
  return (
    <View className="mb-6">
      <Text className="mb-4 text-lg font-semibold text-gray-900">
        Account Information
      </Text>
      {/* <ProfileInfoItem
        icon={<Mail size={24} color="#3B82F6" />}
        label="Username"
        value={user.username}
      /> */}
      <ProfileInfoItem
        icon={<UserIcon size={24} color="#3B82F6" />}
        label="User ID"
        value={user.authIds[0]?.identifier}
      />
      <ProfileInfoItem
        icon={<Calendar size={24} color="#3B82F6" />}
        label="Member Since"
        value={format(new Date(user.createdAt), 'MMM dd, yyyy')}
      />
      {user.referralCode && (
        <ProfileInfoItem
          icon={<UserIcon size={24} color="#3B82F6" />}
          label="Referral Code"
          value={user.referralCode.code}
        />
      )}
    </View>
  );
}

function AccountStatus({ isActive }: { isActive: boolean }) {
  return (
    <View className="mb-6">
      <Text className="mb-4 text-lg font-semibold text-gray-900">
        Account Status
      </Text>
      <View className="mb-3 flex-row items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
        <Text className="text-base text-gray-700">Account Status</Text>
        <View
          className={`rounded-full px-3 py-1 ${isActive ? 'bg-green-100' : 'bg-red-100'}`}
        >
          <Text
            className={`text-sm font-semibold ${isActive ? 'text-green-800' : 'text-red-800'}`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </View>
    </View>
  );
}

function ProfilePage() {
  const { data, isLoading } = useGetProfile();
  const { getAllCarts } = useCart();
  const user = data?.data;

  const allCarts = getAllCarts();
  const totalCartsWithItems = allCarts.length;
  const totalItemsInCarts = allCarts.reduce(
    (total, cart) =>
      total + cart.items.reduce((sum, item) => sum + item.quantity, 0),
    0
  );

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Profile" backBtnEnabled={false} />
        <LoadingState message="Loading profile..." />
      </BaseView>
    );
  }

  if (!user) {
    return (
      <BaseView>
        <ScreenHeader title="Profile" backBtnEnabled={false} />
        <View className="flex-1 items-center justify-center">
          <Text className="text-red-600">Unable to load profile</Text>
        </View>
      </BaseView>
    );
  }

  const fullName =
    `${user.firstName} ${user.middleName || ''} ${user.lastName || ''}`.trim();

  return (
    <BaseView>
      <ScreenHeader title="Profile" backBtnEnabled={true} />
      <ScrollView className="flex-1">
        <ProfileHeader
          fullName={fullName}
          role={user.role}
          profilePictureUrl={user.profilePictureUrl}
        />

        <AccountInfo user={user} />

        {/* User Stats */}
        <RoleGate allowRoles={['USER']}>
          <ShoppingStats
            totalCarts={totalCartsWithItems}
            totalItems={totalItemsInCarts}
          />

          <ActiveCarts carts={allCarts} />
        </RoleGate>

        {/* <AccountStatus isActive={user.isActive} /> */}
        <View className="mb-8">
          <LogoutBtn />
        </View>
      </ScrollView>
    </BaseView>
  );
}

export default ProfilePage;
