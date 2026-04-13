/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Fuse from 'fuse.js';
import { Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { useGetCommittees } from '@/api/committee';
import { CommitteeCard } from '@/components/committee';
import DashboardHeader from '@/components/dashboard/header';
import RoleGate from '@/components/role-gate';
import { BaseView, Text } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import SearchInput from '@/components/ui/search';
import { usePullToRefresh } from '@/lib/hooks';

export default function CommitteesPage() {
  const { data, isLoading, error, refetch } = useGetCommittees({
    variables: {},
  });
  const [searchQuery, setSearchQuery] = useState('');
  const { isRefreshing, onRefresh } = usePullToRefresh(refetch);

  const committees = useMemo(() => data ?? [], [data]);

  // Configure Fuse.js for fuzzy + case-insensitive matching
  const fuse = useMemo(() => {
    return new Fuse(committees, {
      keys: ['name', 'description', 'id'],
      threshold: 0.3,
      ignoreLocation: true,
      isCaseSensitive: false,
    });
  }, [committees]);

  const filteredCommittees = useMemo(() => {
    if (!searchQuery.trim()) return committees;
    const results = fuse.search(searchQuery);
    return results.map((res) => res.item);
  }, [committees, searchQuery, fuse]);

  if (isLoading) {
    return (
      <BaseView>
        <ActivityIndicator />
      </BaseView>
    );
  }

  if (error) {
    return (
      <BaseView>
        <Text>Error: {error.message}</Text>
      </BaseView>
    );
  }

  return (
    <View className="h-screen w-full">
      <StatusBar style="dark" />
      <View className="ios:pt-4 android:pt-[24px] h-auto bg-brand-blue px-[16px] pb-4">
        <DashboardHeader
          title="Committees"
          description="Manage committees and their members"
        />
        {/* Summary Card */}
        <View className="flex min-h-[100px] flex-row items-center justify-between rounded-xl bg-white p-4">
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Total</Text>
            <Text className="text-2xl font-bold text-gray-900">
              {committees.length}
            </Text>
          </View>
          <View className="h-full border border-gray-200" />
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Active</Text>
            <Text className="text-2xl font-bold text-green-600">
              {committees.filter((c) => c.status === 'ACTIVE').length}
            </Text>
          </View>
          <View className="h-full border border-gray-200" />
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Completed</Text>
            <Text className="text-2xl font-bold text-blue-600">
              {committees.filter((c) => c.status === 'COMPLETED').length}
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-1 bg-brand-dark-gray p-4 pb-32">
        <View className="flex flex-row items-center gap-x-4 pb-4">
          <View className="flex-1">
            <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
          </View>
          <RoleGate allowRoles={['ADMIN']}>
            <Link href="/committees/create" asChild>
              <Pressable className="flex size-12 items-center justify-center rounded-xl bg-brand-blue">
                <Plus size={24} className="text-white" />
              </Pressable>
            </Link>
          </RoleGate>
        </View>

        <View className="mb-2 flex-1">
          <FlashList
            data={filteredCommittees}
            renderItem={({ item }) => <CommitteeCard committee={item} />}
            estimatedItemSize={180}
            ListEmptyComponent={
              <EmptyList isLoading={isLoading} message="No committees found" />
            }
            className="h-full flex-1 pb-12"
            onRefresh={onRefresh}
            refreshing={isRefreshing}
          />
        </View>
      </View>
    </View>
  );
}
