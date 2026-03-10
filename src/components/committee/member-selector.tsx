/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { Check, User } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { type Account, useGetAccounts } from '@/api/accounts';
import { cn } from '@/lib';

import { Button, Input, Text } from '../ui';

interface MemberSelectorProps {
  selectedAccountIds: string[];
  onSelectionChange: (accountIds: string[]) => void;
  maxMembers?: number;
  excludeAccountIds?: string[];
}

function MemberItem({
  account,
  isSelected,
  onToggle,
  disabled,
}: {
  account: Account;
  isSelected: boolean;
  onToggle: () => void;
  disabled: boolean;
}) {
  return (
    <Pressable
      onPress={onToggle}
      disabled={disabled && !isSelected}
      className={cn(
        'mb-2 flex flex-row items-center rounded-xl border p-3',
        isSelected
          ? 'border-brand-blue bg-blue-50'
          : 'border-gray-200 bg-white',
        disabled && !isSelected && 'opacity-50'
      )}
    >
      <View
        className={cn(
          'mr-3 flex size-10 items-center justify-center rounded-full',
          isSelected ? 'bg-brand-blue' : 'bg-gray-200'
        )}
      >
        <User
          size={20}
          className={isSelected ? 'text-white' : 'text-gray-500'}
        />
      </View>
      <View className="flex-1">
        <Text className="font-semibold text-gray-900">
          {account.user.firstName} {account.user.middleName}{' '}
          {account.user.lastName}
        </Text>
        <Text className="text-sm text-gray-500">
          {account.user.authIds?.[0]?.identifier}
        </Text>
      </View>
      {isSelected && (
        <View className="flex size-6 items-center justify-center rounded-full bg-brand-blue">
          <Check size={16} className="text-white" />
        </View>
      )}
    </Pressable>
  );
}

export function MemberSelector({
  selectedAccountIds,
  onSelectionChange,
  maxMembers,
  excludeAccountIds = [],
}: MemberSelectorProps) {
  const { data, isLoading } = useGetAccounts();
  const [searchQuery, setSearchQuery] = useState('');

  const accounts = useMemo(() => {
    const allAccounts = data?.data ?? [];
    return allAccounts.filter(
      (account) => !excludeAccountIds.includes(account.id)
    );
  }, [data, excludeAccountIds]);

  const filteredAccounts = useMemo(() => {
    if (!searchQuery.trim()) return accounts;
    const query = searchQuery.toLowerCase();
    return accounts.filter((account) => {
      const fullName =
        `${account.user.firstName} ${account.user.middleName ?? ''} ${account.user.lastName}`.toLowerCase();
      return fullName.includes(query);
    });
  }, [accounts, searchQuery]);

  const isMaxReached = maxMembers
    ? selectedAccountIds.length >= maxMembers
    : false;

  const handleToggle = (accountId: string) => {
    if (selectedAccountIds.includes(accountId)) {
      onSelectionChange(selectedAccountIds.filter((id) => id !== accountId));
    } else if (!isMaxReached) {
      onSelectionChange([...selectedAccountIds, accountId]);
    }
  };

  const handleSelectAll = () => {
    const allIds = filteredAccounts.map((a) => a.id);
    if (maxMembers) {
      onSelectionChange(allIds.slice(0, maxMembers));
    } else {
      onSelectionChange(allIds);
    }
  };

  const handleClearAll = () => {
    onSelectionChange([]);
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text>Loading accounts...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <View className="mb-4">
        <Input
          className="rounded-lg border border-gray-200 bg-white drop-shadow-sm"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={'Search accounts...'}
        />
      </View>

      <View className="mb-4 flex flex-row items-center justify-between">
        <Text className="text-sm text-gray-600">
          {selectedAccountIds.length} selected
          {maxMembers ? ` / ${maxMembers} max` : ''}
        </Text>
        <View className="flex flex-row gap-x-2">
          <Button
            label="Clear"
            variant="outline"
            onPress={handleClearAll}
            className="px-3 py-1"
            textClassName="text-sm"
          />
          <Button
            label="Select All"
            variant="outline"
            onPress={handleSelectAll}
            className="px-3 py-1"
            textClassName="text-sm"
            disabled={isMaxReached}
          />
        </View>
      </View>

      <FlashList
        data={filteredAccounts}
        renderItem={({ item }) => (
          <MemberItem
            account={item}
            isSelected={selectedAccountIds.includes(item.id)}
            onToggle={() => handleToggle(item.id)}
            disabled={isMaxReached}
          />
        )}
        estimatedItemSize={70}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}

export default MemberSelector;
