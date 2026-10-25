/* eslint-disable max-lines-per-function */
import { format } from 'date-fns';
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  GitBranch,
  QrCode,
  User,
  Users,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  type ReferralTreeNode,
  useGetReferralTree,
} from '@/api/users/use-get-referral-tree';
import { BaseView, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  SUPER_ADMIN: { bg: 'bg-red-100', text: 'text-red-700' },
  DISTRIBUTOR: { bg: 'bg-purple-100', text: 'text-purple-700' },
  ADMIN: { bg: 'bg-blue-100', text: 'text-blue-700' },
  REFERRAL_PARTNER: { bg: 'bg-amber-100', text: 'text-amber-700' },
  USER: { bg: 'bg-green-100', text: 'text-green-700' },
};

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  DISTRIBUTOR: 'Distributor',
  ADMIN: 'Admin',
  REFERRAL_PARTNER: 'Referral Partner',
  USER: 'User',
};

function TreeNode({
  node,
  depth = 0,
  isRoot = false,
}: {
  node: ReferralTreeNode;
  depth?: number;
  isRoot?: boolean;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children.length > 0;
  const primaryRole = node.roles[0] ?? 'USER';
  const roleColor = ROLE_COLORS[primaryRole] ?? ROLE_COLORS.USER;

  return (
    <View>
      <View
        className={`mb-2 rounded-2xl border p-4 ${isRoot
            ? 'border-blue-200 bg-blue-50'
            : 'border-gray-100 bg-white shadow-sm'
          }`}
      >
        <View className="flex-row items-start gap-x-3">
          {/* Expand toggle */}
          <TouchableOpacity
            onPress={() => hasChildren && setExpanded(!expanded)}
            className="mt-0.5 size-7 items-center justify-center"
          >
            {hasChildren ? (
              expanded ? (
                <ChevronDown size={18} color="#6B7280" />
              ) : (
                <ChevronRight size={18} color="#6B7280" />
              )
            ) : (
              <View className="size-2 rounded-full bg-gray-300" />
            )}
          </TouchableOpacity>

          {/* Avatar */}
          <View
            className={`size-10 items-center justify-center rounded-full ${isRoot ? 'bg-blue-200' : 'bg-gray-100'
              }`}
          >
            <User size={20} color={isRoot ? '#2563eb' : '#6B7280'} />
          </View>

          {/* Info */}
          <View className="flex-1">
            <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
              <Text className="text-sm font-bold text-gray-900">
                {node.name}
              </Text>
              <View className={`rounded-full px-2 py-0.5 ${roleColor.bg}`}>
                <Text className={`text-[10px] font-semibold ${roleColor.text}`}>
                  {ROLE_LABELS[primaryRole] ?? primaryRole}
                </Text>
              </View>
              {!node.isActive && (
                <View className="rounded-full bg-gray-100 px-2 py-0.5">
                  <Text className="text-[10px] font-medium text-gray-500">
                    Inactive
                  </Text>
                </View>
              )}
            </View>

            <View className="mt-1.5 flex-row flex-wrap gap-x-3">
              {node.referralCode && (
                <View className="flex-row items-center gap-x-1">
                  <QrCode size={11} color="#9CA3AF" />
                  <Text className="text-xs text-gray-500">
                    {node.referralCode}
                    {node.maxUsage != null && node.maxUsage > 0
                      ? ` (${node.usageCount}/${node.maxUsage})`
                      : ''}
                  </Text>
                </View>
              )}
              <Text className="text-xs text-gray-400">
                {format(new Date(node.createdAt), 'dd MMM yyyy')}
              </Text>
            </View>

            {hasChildren && (
              <TouchableOpacity
                onPress={() => setExpanded(!expanded)}
                className="mt-1"
              >
                <Text className="text-xs font-semibold text-blue-600">
                  {expanded
                    ? 'Hide'
                    : `Show ${node.children.length} referral${node.children.length > 1 ? 's' : ''}`}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Children */}
      {hasChildren && expanded && (
        <View className="ml-6 border-l-2 border-gray-100 pl-4">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </View>
      )}
    </View>
  );
}

function countNodes(node: ReferralTreeNode): number {
  return 1 + node.children.reduce((s, c) => s + countNodes(c), 0);
}

function maxDepth(node: ReferralTreeNode, d = 0): number {
  if (!node.children.length) return d;
  return Math.max(...node.children.map((c) => maxDepth(c, d + 1)));
}

export default function ReferralTreePage() {
  const { data, isLoading, error } = useGetReferralTree();

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Referral Tree" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="mt-3 text-gray-500">Loading your network...</Text>
        </View>
      </BaseView>
    );
  }

  if (error) {
    return (
      <BaseView>
        <ScreenHeader title="Referral Tree" />
        <View className="flex-1 items-center justify-center px-6">
          <AlertCircle size={48} color="#EF4444" />
          <Text className="mt-3 text-center font-semibold text-red-500">
            {error.message ?? 'Failed to load referral tree'}
          </Text>
        </View>
      </BaseView>
    );
  }

  const tree = data?.data;

  if (!tree) {
    return (
      <BaseView>
        <ScreenHeader title="Referral Tree" />
        <View className="flex-1 items-center justify-center">
          <GitBranch size={48} color="#9CA3AF" />
          <Text className="mt-3 text-gray-500">No referral data found</Text>
        </View>
      </BaseView>
    );
  }

  const totalReferrals = countNodes(tree) - 1;
  const directReferrals = tree.children.length;
  const depth = maxDepth(tree);

  return (
    <BaseView className="bg-gray-50" scrollable={false}>
      <ScreenHeader title="Referral Tree" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Summary stats */}
        <View className="mb-4 flex-row gap-x-3">
          <View className="flex-1 items-center rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
            <Users size={20} color="#2563eb" />
            <Text className="mt-1 text-xl font-bold text-gray-900">
              {totalReferrals}
            </Text>
            <Text className="text-xs text-gray-500">Total</Text>
          </View>
          <View className="flex-1 items-center rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
            <User size={20} color="#2563eb" />
            <Text className="mt-1 text-xl font-bold text-gray-900">
              {directReferrals}
            </Text>
            <Text className="text-xs text-gray-500">Direct</Text>
          </View>
          <View className="flex-1 items-center rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
            <GitBranch size={20} color="#2563eb" />
            <Text className="mt-1 text-xl font-bold text-gray-900">
              {depth}
            </Text>
            <Text className="text-xs text-gray-500">Depth</Text>
          </View>
        </View>

        {/* Tree */}
        <TreeNode node={tree} isRoot />
      </ScrollView>
    </BaseView>
  );
}
