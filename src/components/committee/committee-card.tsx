/* eslint-disable max-lines-per-function */
import { Link } from 'expo-router';
import { Calendar, Users } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';

import { type Committee, type CommitteeStatus } from '@/api/committee';
import { cn, formatAmount } from '@/lib';

import { Text } from '../ui';

const statusColors: Record<CommitteeStatus, { bg: string; text: string }> = {
  ACTIVE: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  COMPLETED: { bg: 'bg-blue-100', text: 'text-blue-700' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-700' },
  DRAFT: { bg: 'bg-gray-100', text: 'text-gray-700' },
};

const frequencyLabels: Record<Committee['frequency'], string> = {
  WEEKLY: 'Weekly',
  BIWEEKLY: 'Bi-Weekly',
  MONTHLY: 'Monthly',
};

interface CommitteeCardProps {
  committee: Committee;
}

export function CommitteeCard({ committee }: CommitteeCardProps) {
  const statusStyle = statusColors[committee.status];
  const totalPot = committee.contributionAmount * committee.totalMembers;
  const progressPercent =
    (committee.currentRound / committee.totalRounds) * 100;
  const membersCount =
    committee._count?.members ?? committee.members?.length ?? 0;

  return (
    <Link href={`/committees/${committee.id}`} className="mb-2 w-full">
      <View className="w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {/* Ultra Compact Layout */}
        <View className="border-l-4 border-brand-blue px-3 py-2">
          {/* Title & Status */}
          <View className="flex flex-row items-center justify-between gap-x-2">
            <Text
              size="md"
              className="flex-1 font-bold text-gray-900"
              numberOfLines={1}
            >
              {committee.name}
            </Text>
            <View
              className={cn('shrink-0 rounded px-1.5 py-0.5', statusStyle.bg)}
            >
              <Text size="xs" className={cn('font-semibold', statusStyle.text)}>
                {committee.status}
              </Text>
            </View>
          </View>

          {/* Description */}
          {committee.description && (
            <Text
              size="xs"
              className="mt-0.5 text-gray-500"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {committee.description}
            </Text>
          )}

          {/* Compact Stats Row */}
          <View className="mt-2 flex flex-row items-center justify-between">
            <View className="flex flex-row items-center gap-x-2">
              <Text size="xs" className="font-bold text-gray-900">
                {formatAmount(committee.contributionAmount)}
              </Text>
              <Text size="xs" className="text-gray-400">
                →
              </Text>
              <Text size="xs" className="font-bold text-brand-blue">
                {formatAmount(totalPot)}
              </Text>
            </View>
            <View className="flex flex-row items-center gap-x-2">
              <Users size={11} className="text-gray-500" />
              <Text size="xs" className="font-medium text-gray-600">
                {membersCount}/{committee.totalMembers}
              </Text>
              <Text size="xs" className="text-gray-300">
                •
              </Text>
              <Calendar size={11} className="text-gray-500" />
              <Text size="xs" className="font-medium text-gray-600">
                {frequencyLabels[committee.frequency]}
              </Text>
            </View>
          </View>

          {/* Thin Progress Bar */}
          <View className="mt-1.5 flex flex-row items-center gap-x-1.5">
            <View className="h-1 flex-1 overflow-hidden rounded-full bg-gray-100">
              <View
                className="h-full rounded-full bg-brand-blue"
                style={{ width: `${progressPercent}%` }}
              />
            </View>
            <Text size="xs" className="font-semibold text-brand-blue">
              {committee.currentRound}/{committee.totalRounds}
            </Text>
          </View>
        </View>
      </View>
    </Link>
  );
}

export default CommitteeCard;
