import { Link } from 'expo-router';
import { Clipboard } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { useGetOverview } from '@/api/accounts/use-get-overview';
import { formatAmount } from '@/lib';
import { useRoles } from '@/lib/providers/roles-provider';

import RoleGate from '../role-gate';
import { colors, Text } from '../ui';

function BalanceCard() {
  const { roles } = useRoles();
  const isEligible = roles.includes('ADMIN') || roles.includes('USER') || roles.includes('STAFF');
  const { data } = useGetOverview({ enabled: isEligible });

  if (!data) return null;

  return (
    <View className="flex min-h-[120px] items-center justify-between rounded-xl bg-white">
      <View className="w-full flex-1 flex-row items-center justify-center rounded-xl bg-white p-4">
        <View className="h-full w-1/2 flex-col items-center justify-center">
          <Text size="lg" className="text-center font-medium text-gray-500">
            Debit{'\n'}
            (lena/naam)
          </Text>
          <Text size="lg" className={`text-2xl font-bold text-brand-green`}>
            {formatAmount(data?.you_will_give.toString())}
          </Text>
        </View>
        <View className="h-full border border-gray-200" />
        <View className="h-full w-1/2 flex-col items-center justify-center">
          <Text size="lg" className="text-center font-medium text-gray-500">
            Credit{'\n'}(dena/jama)
          </Text>
          <Text size="lg" className={`text-2xl font-bold text-red-700`}>
            {formatAmount(data?.you_will_get.toString())}
          </Text>
        </View>
      </View>
      <RoleGate allowRoles={['ADMIN']}>
        <View className="flex w-full flex-row items-center justify-center rounded-b-xl bg-brand-gray px-4 py-3">
          <Link href={'/dashboard'}>
            <View className="flex flex-row items-center justify-between gap-x-2">
              <Clipboard size={18} color={colors.brand.blue} />
              <Text className="font-semibold text-brand-blue">
                View reports
              </Text>
            </View>
          </Link>
        </View>
      </RoleGate>
    </View>
  );
}

export default BalanceCard;
