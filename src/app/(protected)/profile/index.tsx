import { format } from 'date-fns';
import { Link } from 'expo-router';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  ShoppingCart,
  TriangleAlert,
  User as UserIcon,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { toast } from 'sonner-native';

import { useGetProfile } from '@/api/auth/use-get-profile';
import { useDeleteAccount } from '@/api/users/use-delete-account';
import LogoutBtn from '@/components/logout-btn';
import { ProfilePicturePicker } from '@/components/profile-picture-picker';
import RoleGate from '@/components/role-gate';
import { BaseView, Button, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import { useAuth } from '@/lib';
import { useCart } from '@/lib/stores';
import { useCurrentUser } from '@/lib/stores/use-current-user';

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
  profilePictureUrl,
}: {
  fullName: string;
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

// eslint-disable-next-line max-lines-per-function
function ProfilePage() {
  const [isDangerZoneOpen, setIsDangerZoneOpen] = useState(false);
  const { signOut } = useAuth();
  const { resetUser } = useCurrentUser();
  const { data, isLoading } = useGetProfile();
  const { mutateAsync: deleteAccount, isPending: isDeletingAccount } =
    useDeleteAccount();
  const { getAllCarts } = useCart();
  const user = data?.data;

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete account permanently?',
      'This will permanently delete your account access in RightKhata. This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final confirmation',
              'Do you want to permanently delete your account now?',
              [
                {
                  text: 'Keep Account',
                  style: 'cancel',
                },
                {
                  text: 'Yes, Delete',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await deleteAccount();
                      resetUser();
                      signOut();
                      toast.success('Account deleted successfully');
                    } catch {
                      toast.error('Unable to delete account', {
                        description:
                          'Please try again in a few moments. If the issue continues, contact support.',
                      });
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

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

        <View className="mb-8">
          <LogoutBtn />
        </View>

        {/* <AccountStatus isActive={user.isActive} /> */}
        <View className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Pressable
            onPress={() => setIsDangerZoneOpen((prev) => !prev)}
            className="flex-row items-center justify-between rounded-md border border-amber-300 bg-amber-100 p-3"
          >
            <View className="flex-row items-center gap-2">
              <TriangleAlert size={16} color="#92400e" />
              <Text className="text-sm font-semibold text-amber-900">
                Danger Zone
              </Text>
            </View>
            {isDangerZoneOpen ? (
              <ChevronUp size={18} color="#92400e" />
            ) : (
              <ChevronDown size={18} color="#92400e" />
            )}
          </Pressable>

          {isDangerZoneOpen ? (
            <View className="mt-3">
              <Text className="mb-2 text-xs text-amber-800">
                This action is permanent and cannot be undone.
              </Text>
              <Button
                onPress={handleDeleteAccount}
                label="Delete Account Permanently"
                variant="destructive"
                loading={isDeletingAccount}
                className="h-12"
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </BaseView>
  );
}

export default ProfilePage;
