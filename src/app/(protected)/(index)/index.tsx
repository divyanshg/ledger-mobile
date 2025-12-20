import { FlashList } from '@shopify/flash-list';
import Fuse from 'fuse.js';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { useGetAccounts } from '@/api/accounts';
import AccountCard from '@/components/accounts-page/account-card';
import AddCustomerBtn from '@/components/dashboard/add-customer-btn';
import BalanceCard from '@/components/dashboard/balance-card';
import DashboardHeader from '@/components/dashboard/header';
import { BaseView } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import SearchInput from '@/components/ui/search';

export default function AccountsPage() {
  const { data, isLoading, error, refetch, isRefetching } = useGetAccounts();
  const [searchQuery, setSearchQuery] = useState('');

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
    <View className="h-screen w-full">
      <View className="ios:pt-[76px] android:pt-[24px] h-auto bg-brand-blue px-[16px] pb-4">
        <DashboardHeader />
        <BalanceCard />
      </View>
      <View className="flex-1 bg-brand-dark-gray p-4 pb-32">
        <View className="flex flex-row items-center gap-x-4 pb-4">
          <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
          <AddCustomerBtn />
        </View>
        <View className="mb-2 flex-1">
          <FlashList
            data={filteredAccounts}
            renderItem={({ item }) => <AccountCard {...item} />}
            estimatedItemSize={70}
            ListEmptyComponent={<EmptyList isLoading={isLoading} />}
            className="h-full flex-1 pb-12"
            onRefresh={refetch}
            refreshing={isRefetching}
          />
        </View>
      </View>
    </View>
  );
}
