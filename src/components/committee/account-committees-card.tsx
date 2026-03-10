/* eslint-disable max-lines-per-function */
import { skipToken } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Calendar, ChevronRight, Users } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useGetAccountCommittees } from '@/api/committee';
import { cn, formatAmount } from '@/lib';

import { Text } from '../ui';

interface AccountCommitteesCardProps {
  accountId: string;
}

export function AccountCommitteesCard({
  accountId,
}: AccountCommitteesCardProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const { data: committees, isLoading } = useGetAccountCommittees({
    variables: accountId ? { accountId } : skipToken,
  });

  if (isLoading) {
    return (
      <View className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Text className="text-gray-400">Loading committees...</Text>
      </View>
    );
  }

  if (!committees || committees.length === 0) {
    return null;
  }

  const filtered = committees.filter((c) =>
    activeTab === 'completed'
      ? c.status === 'COMPLETED'
      : c.status !== 'COMPLETED'
  );

  return (
    <View className="rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {/* Header */}
      <View className="px-4 pt-4">
        <View className="flex-row items-center gap-x-2">
          <View className="rounded-lg bg-blue-50 p-2">
            <Users size={18} color="#3b82f6" />
          </View>
          <Text className="text-base font-bold text-gray-900 dark:text-white">
            Committee Memberships
          </Text>
        </View>

        {/* Tabs */}
        <View className="mt-3 flex-row border-b border-gray-100 dark:border-zinc-800">
          {(['active', 'completed'] as const).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`mr-6 border-b-2 pb-2 ${activeTab === tab ? 'border-[#f97316]' : 'border-transparent'
                }`}
            >
              <Text
                className={`text-sm font-bold capitalize ${activeTab === tab
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-400'
                  }`}
              >
                {tab}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* List */}
      <View className="gap-y-2 p-3">
        {filtered.length === 0 ? (
          <View className="items-center py-6">
            <Text className="text-sm text-gray-400">
              No {activeTab} committees.
            </Text>
          </View>
        ) : (
          filtered.map((committee) => (
            <Link
              key={committee.id}
              href={`/committees/${committee.id}`}
              asChild
            >
              <Pressable className="flex-row items-center rounded-xl bg-[#f8fafc] p-3 active:opacity-70 dark:bg-zinc-800">
                {/* Icon */}
                <View
                  className={cn(
                    'mr-3 rounded-lg p-2',
                    committee.status === 'ACTIVE'
                      ? 'bg-green-100'
                      : committee.status === 'COMPLETED'
                        ? 'bg-blue-100'
                        : 'bg-gray-100'
                  )}
                >
                  <Users
                    size={18}
                    color={
                      committee.status === 'ACTIVE'
                        ? '#16a34a'
                        : committee.status === 'COMPLETED'
                          ? '#2563eb'
                          : '#6b7280'
                    }
                  />
                </View>

                {/* Content */}
                <View className="flex-1 gap-y-1">
                  <Text className="text-sm font-semibold text-gray-900 dark:text-white">
                    {committee.name}
                  </Text>
                  <View className="mt-0.5 flex-row items-center gap-x-3">
                    <Text className="text-xs text-gray-500">
                      {formatAmount(committee.contributionAmount)}/
                      {committee.frequency.toLowerCase()}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-x-1">
                    <Calendar size={11} color="#9ca3af" />
                    <Text className="text-xs text-gray-400">
                      Round {committee.currentRound}/{committee.totalRounds}
                    </Text>
                  </View>
                </View>

                {/* Status badge + chevron */}
                <View
                  className={cn(
                    'mr-2 rounded-full px-2 py-0.5',
                    committee.status === 'ACTIVE'
                      ? 'bg-green-100'
                      : committee.status === 'COMPLETED'
                        ? 'bg-blue-100'
                        : 'bg-gray-100'
                  )}
                >
                  <Text
                    className={cn(
                      'text-[10px] font-bold uppercase tracking-wider',
                      committee.status === 'ACTIVE'
                        ? 'text-green-700'
                        : committee.status === 'COMPLETED'
                          ? 'text-blue-700'
                          : 'text-gray-600'
                    )}
                  >
                    {committee.status}
                  </Text>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </Pressable>
            </Link>
          ))
        )}
      </View>
    </View>
  );
}

export default AccountCommitteesCard;
