import { FlashList } from '@shopify/flash-list';
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Fuse from 'fuse.js';
import { HandCoins, Phone, User as UserIcon } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { type CollectableUser, useGetCollectableUsers } from '@/api/agents';
import { AgentAdminPickerTrigger } from '@/components/agent-admin-picker';
import { ProfileSwitcherTrigger } from '@/components/profile-switcher';
import { Text } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import SearchInput from '@/components/ui/search';
import { usePullToRefresh } from '@/lib/hooks';
import {
  formatAmount,
  formatSignedAmount,
  signedAmountColor,
} from '@/lib/utils';

// Same blue-bar treatment as the Admin dashboard's DashboardHeader (a plain
// full-bleed View, not BaseView - BaseView's own padding/status-bar would
// double up with this), so an agent gets the same profile-switching
// affordance/visual language other roles have - plus a second, separate
// control for which admin this Agent profile is currently acting for
// (self-hides when there's only one).
function AgentHeader({ title }: { title: string }) {
  return (
    <View className="ios:pt-[56px] android:pt-[40px] bg-brand-blue px-2 pb-4">
      <StatusBar style="light" />
      <View className="mb-1 flex-row items-center gap-2 px-2">
        <Image
          source={require('../../../../assets/transparent.png')}
          resizeMode="contain"
          style={{ width: 24, height: 24, borderRadius: 6 }}
        />
        <Text className="text-sm font-bold text-white">RightKhata</Text>
      </View>
      <View className="flex-row items-center justify-between">
        <ScreenHeader
          title={title}
          backBtnEnabled={false}
          darkMode
          className="flex-1"
        />
        <View className="-mt-4 flex-row items-center gap-x-1">
          <AgentAdminPickerTrigger />
          <ProfileSwitcherTrigger />
          <Link href="/profile" asChild>
            <Pressable className="size-10 items-center justify-center rounded-full bg-white active:bg-white/90">
              <UserIcon size={18} color="#3B82F6" />
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}

function CollectableUserCard({ user }: { user: CollectableUser }) {
  const router = useRouter();

  return (
    <View className="mb-3 rounded-lg border border-gray-200 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <Pressable
          className="flex-1"
          onPress={() =>
            router.push({
              pathname: '/agent-collections/[accountId]',
              params: { accountId: user.accountId, userName: user.name },
            })
          }
        >
          <Text className="text-base font-semibold text-gray-900">
            {user.name}
          </Text>
          {user.phoneNumber ? (
            <View className="mt-1 flex-row items-center gap-1">
              <Phone size={14} color="#6B7280" />
              <Text className="text-sm text-gray-500">{user.phoneNumber}</Text>
            </View>
          ) : null}
        </Pressable>
        <View className="flex-row gap-2">
          {(
            [
              ['PAYMENT', 'लेना', 'bg-emerald-600'],
              ['PURCHASE', 'देना', 'bg-red-700'],
            ] as const
          ).map(([type, label, bg]) => (
            <Pressable
              key={type}
              onPress={() =>
                router.push({
                  pathname: '/collect-payment/[accountId]',
                  params: {
                    accountId: user.accountId,
                    userName: user.name,
                    outstanding: user.outstanding,
                    type,
                  },
                })
              }
              className={`flex-row items-center gap-1.5 rounded-lg px-3 py-2 ${bg}`}
            >
              <HandCoins size={16} color="white" />
              <Text className="text-sm font-semibold text-white">{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View className="mt-3 flex-row justify-between border-t border-gray-100 pt-3">
        <View>
          <Text className="text-xs text-gray-400">Outstanding</Text>
          <Text
            className={`text-sm font-semibold ${signedAmountColor(user.outstanding)}`}
          >
            {formatSignedAmount(user.outstanding)}
          </Text>
        </View>
        <View>
          <Text className="text-xs text-gray-400">Pending</Text>
          <Text className="text-sm font-semibold text-amber-600">
            {formatAmount(user.pendingAmount)}
          </Text>
        </View>
        <View>
          <Text className="text-xs text-gray-400">Collected</Text>
          <Text className="text-sm font-semibold text-green-600">
            {formatAmount(user.collectedAmount)}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function AgentUsersScreen() {
  const { data, isLoading, refetch } = useGetCollectableUsers();
  const [searchQuery, setSearchQuery] = useState('');
  const { isRefreshing, onRefresh: handleRefresh } = usePullToRefresh(refetch);

  const users = useMemo(() => data?.data ?? [], [data]);

  const fuse = useMemo(() => {
    return new Fuse(users, {
      keys: ['name', 'phoneNumber'],
      threshold: 0.3,
      ignoreLocation: true,
      isCaseSensitive: false,
    });
  }, [users]);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    return fuse.search(searchQuery).map((res) => res.item);
  }, [users, searchQuery, fuse]);

  if (isLoading) {
    return (
      <View className="w-full flex-1 bg-brand-blue">
        <AgentHeader title="Collect Payments" />
        <View className="flex-1 rounded-t-xl bg-white">
          <LoadingState message="Loading users..." />
        </View>
      </View>
    );
  }

  return (
    <View className="w-full flex-1 bg-brand-blue">
      <AgentHeader title="Collect Payments" />
      <View className="flex-1 rounded-t-xl bg-white pt-4">
        <View className="px-4 pb-3">
          <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
        </View>
        <View className="flex-1 px-4">
          <FlashList
            data={filteredUsers}
            renderItem={({ item }) => <CollectableUserCard user={item} />}
            estimatedItemSize={110}
            ListEmptyComponent={<EmptyList isLoading={isLoading} />}
            onRefresh={handleRefresh}
            refreshing={isRefreshing}
            contentContainerStyle={{ paddingBottom: 80 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </View>
  );
}
