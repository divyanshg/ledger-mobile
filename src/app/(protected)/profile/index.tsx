import { format } from 'date-fns';
import { Link } from 'expo-router';
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  HandCoins,
  Pencil,
  ShoppingBag,
  ShoppingCart,
  TriangleAlert,
  User as UserIcon,
  Users,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { toast } from 'sonner-native';

import { useGetAgents } from '@/api/agents';
import { useGetProfile } from '@/api/auth/use-get-profile';
import { useGetStaffCount } from '@/api/staff';
import { useUpdateName } from '@/api/users';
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
  onEditName,
}: {
  fullName: string;
  profilePictureUrl?: string | null;
  onEditName: () => void;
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
      <View className="flex-row items-center gap-2">
        <Text className="text-2xl font-bold text-white">{fullName}</Text>
        <Pressable onPress={onEditName} hitSlop={8}>
          <Pencil size={16} color="rgba(255,255,255,0.8)" />
        </Pressable>
      </View>
    </View>
  );
}

type EditNameFormProps = {
  initialFirstName: string;
  initialMiddleName: string | null;
  initialLastName: string | null;
  onClose: () => void;
};

function EditNameFields({
  firstName,
  middleName,
  lastName,
  setFirstName,
  setMiddleName,
  setLastName,
  onClose,
  onSave,
  isPending,
}: {
  firstName: string;
  middleName: string;
  lastName: string;
  setFirstName: (v: string) => void;
  setMiddleName: (v: string) => void;
  setLastName: (v: string) => void;
  onClose: () => void;
  onSave: () => void;
  isPending: boolean;
}) {
  return (
    <Pressable
      className="w-full rounded-2xl bg-white p-6"
      onPress={(e) => e.stopPropagation()}
    >
      <Text className="mb-5 text-lg font-semibold text-gray-900">
        Edit Name
      </Text>
      <Text className="mb-1 text-xs text-gray-500">First Name *</Text>
      <TextInput
        value={firstName}
        onChangeText={setFirstName}
        className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
        placeholder="First name"
        autoCapitalize="words"
      />
      <Text className="mb-1 text-xs text-gray-500">Middle Name</Text>
      <TextInput
        value={middleName}
        onChangeText={setMiddleName}
        className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
        placeholder="Middle name (optional)"
        autoCapitalize="words"
      />
      <Text className="mb-1 text-xs text-gray-500">Last Name</Text>
      <TextInput
        value={lastName}
        onChangeText={setLastName}
        className="mb-6 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-base text-gray-900"
        placeholder="Last name (optional)"
        autoCapitalize="words"
      />
      <View className="flex-row gap-3">
        <Button
          label="Cancel"
          variant="outline"
          onPress={onClose}
          className="flex-1"
        />
        <Button
          label="Save"
          onPress={onSave}
          loading={isPending}
          className="flex-1"
        />
      </View>
    </Pressable>
  );
}

function EditNameForm({
  initialFirstName,
  initialMiddleName,
  initialLastName,
  onClose,
}: EditNameFormProps) {
  const [firstName, setFirstName] = useState(initialFirstName);
  const [middleName, setMiddleName] = useState(initialMiddleName ?? '');
  const [lastName, setLastName] = useState(initialLastName ?? '');
  const { mutateAsync: updateName, isPending } = useUpdateName();

  const handleSave = async () => {
    if (!firstName.trim()) {
      toast.error('First name is required');
      return;
    }
    try {
      await updateName({
        firstName: firstName.trim(),
        middleName: middleName.trim() || undefined,
        lastName: lastName.trim() || undefined,
      });
      toast.success('Name updated');
      onClose();
    } catch {
      toast.error('Failed to update name');
    }
  };

  return (
    <EditNameFields
      firstName={firstName}
      middleName={middleName}
      lastName={lastName}
      setFirstName={setFirstName}
      setMiddleName={setMiddleName}
      setLastName={setLastName}
      onClose={onClose}
      onSave={handleSave}
      isPending={isPending}
    />
  );
}

function EditNameModal({
  visible,
  initialFirstName,
  initialMiddleName,
  initialLastName,
  onClose,
}: {
  visible: boolean;
  initialFirstName: string;
  initialMiddleName: string | null;
  initialLastName: string | null;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50 px-6"
        onPress={onClose}
      >
        <EditNameForm
          initialFirstName={initialFirstName}
          initialMiddleName={initialMiddleName}
          initialLastName={initialLastName}
          onClose={onClose}
        />
      </Pressable>
    </Modal>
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
        <Link href="/referral-tree" asChild>
          <Pressable>
            <ProfileInfoItem
              icon={<UserIcon size={24} color="#3B82F6" />}
              label="Referral Code"
              value={user.referralCode.code}
            />
          </Pressable>
        </Link>
      )}
    </View>
  );
}

function ManageStaffLink() {
  const { data } = useGetStaffCount();
  const count = data?.data ?? 0;

  return (
    <View className="mb-6">
      <Link href="/manage-staff" asChild>
        <Pressable className="flex-row items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
          <View className="flex-row items-center gap-3">
            <View className="items-center justify-center rounded-full bg-brand-blue/10 p-2">
              <Users size={24} color="#3B82F6" />
            </View>
            <View>
              <Text className="text-base font-semibold text-gray-900">
                Manage Staff
              </Text>
              <Text className="text-sm text-gray-500">
                {count}/5 staff members
              </Text>
            </View>
          </View>
          <ChevronRight size={20} color="#9CA3AF" />
        </Pressable>
      </Link>
    </View>
  );
}

function ManageAgentsLink() {
  const { data } = useGetAgents();
  const count = data?.data?.length ?? 0;

  return (
    <View className="mb-6">
      <Link href="/manage-agents" asChild>
        <Pressable className="flex-row items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
          <View className="flex-row items-center gap-3">
            <View className="items-center justify-center rounded-full bg-brand-blue/10 p-2">
              <HandCoins size={24} color="#3B82F6" />
            </View>
            <View>
              <Text className="text-base font-semibold text-gray-900">
                Manage Agents
              </Text>
              <Text className="text-sm text-gray-500">
                {count} agent{count === 1 ? '' : 's'}
              </Text>
            </View>
          </View>
          <ChevronRight size={20} color="#9CA3AF" />
        </Pressable>
      </Link>
    </View>
  );
}

function PendingCollectionsLink() {
  return (
    <View className="mb-6">
      <Link href="/pending-collections" asChild>
        <Pressable className="flex-row items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
          <View className="flex-row items-center gap-3">
            <View className="items-center justify-center rounded-full bg-brand-blue/10 p-2">
              <ClipboardList size={24} color="#3B82F6" />
            </View>
            <View>
              <Text className="text-base font-semibold text-gray-900">
                Agent Collections
              </Text>
              <Text className="text-sm text-gray-500">
                Review pending payment approvals
              </Text>
            </View>
          </View>
          <ChevronRight size={20} color="#9CA3AF" />
        </Pressable>
      </Link>
    </View>
  );
}

// eslint-disable-next-line max-lines-per-function
function ProfilePage() {
  const [isDangerZoneOpen, setIsDangerZoneOpen] = useState(false);
  const [isEditNameOpen, setIsEditNameOpen] = useState(false);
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
          onEditName={() => setIsEditNameOpen(true)}
        />

        <AccountInfo user={user} />

        {/* Manage Staff - Admin only */}
        <RoleGate allowRoles={['ADMIN']}>
          <ManageStaffLink />
        </RoleGate>

        {/* Manage Agents / Agent Collections - Admin only */}
        <RoleGate allowRoles={['ADMIN']}>
          <ManageAgentsLink />
          <PendingCollectionsLink />
        </RoleGate>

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

      <EditNameModal
        visible={isEditNameOpen}
        initialFirstName={user.firstName}
        initialMiddleName={user.middleName ?? null}
        initialLastName={user.lastName ?? null}
        onClose={() => setIsEditNameOpen(false)}
      />
    </BaseView>
  );
}

export default ProfilePage;
