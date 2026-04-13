/* eslint-disable max-lines-per-function */
import { skipToken } from '@tanstack/react-query';
import { differenceInDays, differenceInMonths, format } from 'date-fns';
import { useRouter } from 'expo-router';
import {
  CheckCircle,
  ChevronRight,
  Lock,
  TrendingUp,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import {
  type InterestConfiguration,
  useGetInterestConfigs,
} from '@/api/interest';
import { Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import { formatAmount } from '@/lib';
import { usePullToRefresh } from '@/lib/hooks';

import { Tabs } from '../ui/tabs';

function computeTotalTillDate(config: InterestConfiguration): {
  totalInterest: number;
  total: number;
} {
  const start = new Date(config.startDate);
  const end = config.completedAt
    ? new Date(config.completedAt)
    : config.endDate
      ? new Date(config.endDate)
      : new Date();

  const periods =
    config.frequency === 'DAILY'
      ? Math.max(0, differenceInDays(end, start))
      : Math.max(0, differenceInMonths(end, start));

  const totalInterest = config.interestRate * periods;
  return {
    totalInterest,
    total: Number(config.principalAmount as any) + totalInterest,
  };
}

interface InterestConfigCardProps {
  config: InterestConfiguration;
  onPress?: (config: InterestConfiguration) => void;
}

function InterestConfigCard({ config, onPress }: InterestConfigCardProps) {
  const isCompleted = !!config.completedAt;
  const { totalInterest, total } = computeTotalTillDate(config);

  return (
    <Pressable
      onPress={() => onPress?.(config)}
      className={`mx-4 mb-3 rounded-xl border bg-white p-4 shadow-sm ${isCompleted ? 'border-gray-300' : 'border-blue-200'
        }`}
    >
      {/* Completed Banner */}
      {isCompleted && (
        <View className="mb-3 flex flex-row items-center justify-center gap-1 rounded-lg bg-gray-100 py-1">
          <CheckCircle size={14} color="#6b7280" />
          <Text className="text-xs font-medium text-gray-600">
            Completed on {format(new Date(config.completedAt!), 'dd MMM yyyy')}
          </Text>
        </View>
      )}

      {/* Header */}
      <View className="mb-3 flex flex-row items-center justify-between">
        <View className="flex flex-1 flex-row items-center gap-2">
          <View
            className={`rounded-full p-2 ${isCompleted ? 'bg-gray-200' : 'bg-blue-100'}`}
          >
            {isCompleted ? (
              <Lock size={20} color="#6b7280" />
            ) : (
              <TrendingUp size={20} color="#f97316" />
            )}
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-gray-900">
              {config.frequency === 'DAILY' ? 'Daily' : 'Monthly'} Interest
            </Text>
            <Text className="text-xs text-gray-500">
              {isCompleted ? (
                <Text className="text-gray-500">● Completed</Text>
              ) : config.isActive ? (
                <Text className="text-green-600">● Active</Text>
              ) : (
                <Text className="text-gray-400">● Inactive</Text>
              )}
            </Text>
          </View>
        </View>
        <View className="items-end">
          <Text className="text-lg font-bold text-blue-600">
            {formatAmount(config.interestRate, 'currency', 0)}
          </Text>
          <Text className="text-xs text-gray-500">
            per {config.frequency === 'MONTHLY' ? 'month' : 'day'}
          </Text>
        </View>
        {onPress && (
          <View className="ml-2">
            <ChevronRight size={20} color="#9ca3af" />
          </View>
        )}
      </View>

      {/* Details */}
      <View className="space-y-2 border-t border-gray-100 pt-3">
        <View className="mb-1 flex flex-row items-center justify-between rounded-lg bg-blue-50 px-3 py-2">
          <Text className="text-sm font-semibold text-blue-700">Total:</Text>
          <Text className="text-sm font-bold text-blue-700">
            {formatAmount(total, 'currency', 0)}
          </Text>
        </View>
        <View className="flex flex-row items-center justify-between">
          <Text className="text-sm text-gray-600">Principal Amount:</Text>
          <Text className="text-sm font-semibold text-gray-900">
            {formatAmount(config.principalAmount, 'currency', 0)}
          </Text>
        </View>
        <View className="flex flex-row items-center justify-between">
          <Text className="text-sm text-gray-600">
            Interest ({isCompleted ? 'total' : 'till date'}):
          </Text>
          <Text className="text-sm font-semibold text-green-700">
            +{formatAmount(totalInterest, 'currency', 0)}
          </Text>
        </View>
        <View className="flex flex-row items-center justify-between">
          <Text className="text-sm text-gray-600">Start Date:</Text>
          <Text className="text-sm text-gray-900">
            {format(new Date(config.startDate), 'dd MMM yyyy')}
          </Text>
        </View>
        {config.endDate && (
          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">End Date:</Text>
            <Text className="text-sm text-gray-900">
              {format(new Date(config.endDate), 'dd MMM yyyy')}
            </Text>
          </View>
        )}
        {config.description && (
          <View className="mt-2">
            <Text className="text-xs text-gray-500">{config.description}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

interface InterestEntriesTableProps {
  accountId: string;
}

function InterestEntriesTable({ accountId }: InterestEntriesTableProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('active');

  const {
    data: configsData,
    isLoading: isLoadingConfigs,
    refetch: refetchConfigs,
  } = useGetInterestConfigs({
    variables: accountId ? { accountId } : skipToken,
  });
  const isLoading = isLoadingConfigs;

  const tabs = [
    { key: 'active', label: 'Active', isPremium: false },
    { key: 'completed', label: 'Completed', isPremium: true },
  ];

  const { isRefreshing, onRefresh } = usePullToRefresh(refetchConfigs);

  const handleConfigPress = (config: InterestConfiguration) => {
    router.push(`/accounts/${accountId}/interest/${config.id}`);
  };

  if (isLoading) {
    return <LoadingState message="Loading interest data..." />;
  }

  const allConfigs = configsData?.data ?? [];
  const configs = allConfigs.filter((c) =>
    activeTab === 'completed' ? !!c.completedAt : !c.completedAt
  );

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
      }
    >
      {allConfigs.length > 0 && (
        <View className="mb-4">
          <View className="mb-3 flex flex-row items-center justify-between px-4">
            <View>
              <Text className="text-lg font-semibold text-gray-900">
                Interest Configurations
              </Text>
              <Text className="mt-1 text-sm text-gray-500">
                {configs.length} configuration{configs.length !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>
          <View className="mb-2 ml-2">
            <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
              <Tabs.List scrollable className="ml-2 rounded-xl bg-white p-1">
                {tabs.map((tab) => (
                  <Tabs.Trigger
                    key={tab.key}
                    value={tab.key}
                    label={tab.label}
                    scrollable
                    className={(isActive) =>
                      isActive ? 'bg-brand-blue rounded-xl' : 'rounded-xl'
                    }
                    labelClassName={(isActive) =>
                      isActive
                        ? 'text-white rounded-xl border-0'
                        : 'rounded-xl text-black'
                    }
                  />
                ))}
              </Tabs.List>
            </Tabs>
          </View>
          {configs.length === 0 ? (
            <View className="mt-6 items-center px-4 py-8">
              <Text className="text-sm text-gray-400">
                No {activeTab} configurations found.
              </Text>
            </View>
          ) : (
            configs.map((config) => (
              <InterestConfigCard
                key={config.id}
                config={config}
                onPress={handleConfigPress}
              />
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

export default InterestEntriesTable;
