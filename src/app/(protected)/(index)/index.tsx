/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Fuse from 'fuse.js';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { useGetAccounts } from '@/api/accounts';
import { useGetOverview } from '@/api/accounts/use-get-overview';
import AccountCard from '@/components/accounts-page/account-card';
import AddCustomerBtn from '@/components/dashboard/add-customer-btn';
import BalanceCard from '@/components/dashboard/balance-card';
import DashboardHeader from '@/components/dashboard/header';
import { BaseView } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import SearchInput from '@/components/ui/search';
import { usePullToRefresh } from '@/lib/hooks';
import { ROLE_HOME_ROUTE, useRoles } from '@/lib/providers/roles-provider';

export default function IndexRoute() {
  const { activeRole } = useRoles();
  const home = activeRole ? ROLE_HOME_ROUTE[activeRole] : undefined;
  if (home) return <Redirect href={home as any} />;
  return <AccountsPage />;
}

function AccountsPage() {
  const { data, isLoading, error, refetch } = useGetAccounts();
  const { refetch: refetchOverview } = useGetOverview();
  const [searchQuery, setSearchQuery] = useState('');
  const { isRefreshing, onRefresh: handleRefresh } = usePullToRefresh(
    refetch,
    refetchOverview
  );

  const accounts = useMemo(() => data?.data ?? [], [data]);

  // Configure Fuse.js for fuzzy + case-insensitive matching
  const fuse = useMemo(() => {
    return new Fuse(accounts, {
      keys: [
        'user.firstName',
        'user.lastName',
        'user.middleName',
        'user.id',
        'id',
        'currency',
      ],
      threshold: 0.3,
      ignoreLocation: true,
      isCaseSensitive: false,
    });
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    if (!searchQuery.trim()) return accounts;
    const results = fuse.search(searchQuery);
    return results.map((res) => res.item);
  }, [accounts, searchQuery, fuse]);

  if (isLoading)
    return (
      <BaseView>
        <ActivityIndicator />
      </BaseView>
    );

  if (error)
    return (
      <BaseView>
        <Text>Error: {error.message}</Text>
      </BaseView>
    );

  return (
    // Changed h-screen to flex-1 for better device compatibility
    <View className="w-full flex-1 bg-brand-blue">
      <StatusBar style="light" />
      <View className="ios:pt-[56px] android:pt-[40px] bg-brand-blue px-2 pb-4">
        <DashboardHeader />
        <BalanceCard />
      </View>

      {/* Removed pb-32 and changed py-4 to pt-4 so the bottom touches the tab bar */}
      <View className="flex-1 rounded-t-xl bg-white pt-4">
        <View className="flex flex-row items-center gap-x-4 px-2 pb-4">
          <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
          <AddCustomerBtn />
        </View>

        {/* Removed static bottom margins/padding from this wrapper */}
        <View className="flex-1">
          <FlashList
            data={filteredAccounts}
            renderItem={({ item }) => <AccountCard {...item} />}
            estimatedItemSize={70}
            ListEmptyComponent={<EmptyList isLoading={isLoading} />}
            onRefresh={handleRefresh}
            refreshing={isRefreshing}
            // Added padding inside the list itself so the last item isn't hidden under your tabs
            contentContainerStyle={{ paddingBottom: 80 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </View>
  );
}
