import { FlashList } from '@shopify/flash-list';
import { Link } from 'expo-router';
import Fuse from 'fuse.js';
import { GitBranch, UserIcon, UserPlus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';

import { useGetAllAdmins } from '@/api/admin/use-get-admins';
import { BaseView } from '@/components/ui/base-view';
import DashboardHeader from '@/components/dashboard/header';
import { EmptyList } from '@/components/ui/list';
import SearchInput from '@/components/ui/search';
import { usePullToRefresh } from '@/lib/hooks';
import { type User } from '@/types';

function AdminCard({ admin }: { admin: User }) {
  const fullName =
    [admin.firstName, admin.middleName, admin.lastName]
      .filter(Boolean)
      .join(' ') || 'Unknown';

  return (
    <Link href={`/assign-agent/${admin.id}`} asChild>
      <TouchableOpacity className="mb-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <View className="flex-row items-center gap-x-3">
          <View className="size-11 items-center justify-center rounded-full bg-blue-50">
            <UserIcon size={22} color="#3B82F6" />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-gray-900">
              {fullName}
            </Text>
            <View
              className={`mt-0.5 self-start rounded-full px-2 py-0.5 ${admin.isActive ? 'bg-green-50' : 'bg-gray-100'
                }`}
            >
              <Text
                className={`text-xs font-medium ${admin.isActive ? 'text-green-700' : 'text-gray-500'
                  }`}
              >
                {admin.isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
        </View>
        <Text className="mt-2 text-xs text-blue-500">
          Manage agent assignments →
        </Text>
      </TouchableOpacity>
    </Link>
  );
}

function AdminsList({
  admins,
  isLoading,
  isRefreshing,
  onRefresh,
  searchQuery,
  onSearchChange,
}: {
  admins: User[];
  isLoading: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}) {
  return (
    <View className="flex-1 rounded-t-xl bg-white pt-4">
      <View className="px-4 pb-3">
        <SearchInput value={searchQuery} onChangeText={onSearchChange} />
      </View>
      <FlashList
        data={admins}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <AdminCard admin={item} />}
        estimatedItemSize={80}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={<EmptyList isLoading={isLoading} />}
      />
    </View>
  );
}

export default function DistributorHomePage() {
  const { data, isLoading, error, refetch } = useGetAllAdmins({
    variables: { role: 'ADMIN' },
  });
  const [searchQuery, setSearchQuery] = useState('');
  const { isRefreshing, onRefresh } = usePullToRefresh(refetch);

  const admins = useMemo(() => data?.data ?? [], [data]);

  const fuse = useMemo(
    () =>
      new Fuse(admins, {
        keys: ['firstName', 'lastName', 'middleName'],
        threshold: 0.3,
        ignoreLocation: true,
        isCaseSensitive: false,
      }),
    [admins]
  );

  const filteredAdmins = useMemo(() => {
    if (!searchQuery.trim()) return admins;
    return fuse.search(searchQuery).map((r) => r.item);
  }, [admins, searchQuery, fuse]);

  if (isLoading && !data) {
    return (
      <BaseView>
        <ActivityIndicator className="mt-8" />
      </BaseView>
    );
  }

  if (error) {
    return (
      <BaseView>
        <Text className="mt-8 text-center text-red-500">{error.message}</Text>
      </BaseView>
    );
  }

  return (
    <View className="w-full flex-1 bg-brand-blue">
      <View className="ios:pt-[56px] android:pt-[40px] bg-brand-blue px-2 pb-4">
        <DashboardHeader
          title="Admins"
          description="Manage your downstream admins"
        />
        <View className="mt-3 flex-row gap-x-2">
          <Link asChild href="/add-admin">
            <TouchableOpacity className="flex-1 flex-row items-center justify-center gap-x-2 rounded-xl bg-white/20 py-2.5">
              <UserPlus size={16} color="#fff" />
              <Text className="text-sm font-semibold text-white">Add Admin</Text>
            </TouchableOpacity>
          </Link>
          <Link asChild href="/referral-tree">
            <TouchableOpacity className="flex-1 flex-row items-center justify-center gap-x-2 rounded-xl bg-white/20 py-2.5">
              <GitBranch size={16} color="#fff" />
              <Text className="text-sm font-semibold text-white">Referral Tree</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
      <AdminsList
        admins={filteredAdmins}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={onRefresh}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
    </View>
  );
}
