import { User } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { cn, formatAmount } from '@/lib/utils';

import RoleGate from '../role-gate';
import { Text } from '../ui';

interface AccountInfoCardProps {
  account: {
    balance: string;
    isActive: boolean;
  };
  userName: string;
}

export function AccountInfoCard({ account, userName }: AccountInfoCardProps) {
  return (
    <View className="rounded-lg border border-gray-200 bg-white p-4 drop-shadow-sm">
      <View>
        <View className="flex flex-row items-center justify-between gap-4">
          <View className="flex-row items-center gap-x-4">
            <View className="flex size-12 flex-row items-center justify-center rounded-lg bg-blue-600">
              <User className="size-6 text-white" />
            </View>
            <View className="">
              <View className="flex items-start">
                <Text className="text-lg font-semibold">{userName}</Text>
                <View
                  className={cn('rounded p-0.5 px-2', {
                    'bg-emerald-600': account.isActive,
                    'bg-red-600': !account.isActive,
                  })}
                >
                  <Text className="text-sm font-medium text-white">
                    {account.isActive ? 'Active' : 'In-Active'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          <View className="text-right">
            <Text className="text-muted-foreground text-sm">Balance due</Text>
            <RoleGate allowRoles={['ADMIN']}>
              <Text
                className={`text-2xl font-bold ${
                  Number(-account.balance) >= 0
                    ? 'text-emerald-600'
                    : 'text-red-600'
                }`}
              >
                {formatAmount(-account.balance)}
              </Text>
            </RoleGate>
            <RoleGate allowRoles={['USER']}>
              <Text
                className={`text-2xl font-bold ${
                  Number(account.balance) >= 0
                    ? 'text-emerald-600'
                    : 'text-red-600'
                }`}
              >
                {formatAmount(account.balance)}
              </Text>
            </RoleGate>
          </View>
        </View>
      </View>
    </View>
  );
}
