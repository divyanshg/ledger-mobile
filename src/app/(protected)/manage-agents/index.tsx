import { format } from 'date-fns';
import { Link } from 'expo-router';
import { Phone, Plus, Trash2, UserRoundCog, Users } from 'lucide-react-native';
import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import { type Agent, useDeleteAgent, useGetAgents } from '@/api/agents';
import { BaseView, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';

function AgentCard({
  agent,
  onRemove,
  isRemoving,
}: {
  agent: Agent;
  onRemove: () => void;
  isRemoving: boolean;
}) {
  const fullName =
    `${agent.firstName} ${agent.middleName || ''} ${agent.lastName || ''}`.trim();

  return (
    <View className="mb-3 rounded-lg border border-gray-200 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-900">
            {fullName}
          </Text>
          {agent.phoneNumber ? (
            <View className="mt-1 flex-row items-center gap-1">
              <Phone size={14} color="#6B7280" />
              <Text className="text-sm text-gray-500">{agent.phoneNumber}</Text>
            </View>
          ) : null}
          <View className="mt-1 flex-row items-center gap-2">
            <View className="rounded-full bg-blue-50 px-2 py-0.5">
              <Text className="text-xs font-medium text-blue-700">
                {agent.assignedUsersCount}{' '}
                {agent.assignedUsersCount === 1 ? 'user' : 'users'} assigned
              </Text>
            </View>
            <Text className="text-xs text-gray-400">
              Added {format(new Date(agent.agentLinkCreatedAt), 'MMM dd, yyyy')}
            </Text>
          </View>
        </View>
        <Link href={`/manage-agents/${agent.userId}/assign-users`} asChild>
          <Pressable
            hitSlop={8}
            className="mr-2 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 p-2 active:bg-blue-100"
          >
            <UserRoundCog size={18} color="#3B82F6" />
          </Pressable>
        </Link>
        <Pressable
          onPress={onRemove}
          disabled={isRemoving}
          hitSlop={8}
          className="items-center justify-center rounded-lg border border-red-200 bg-red-50 p-2 active:bg-red-100"
        >
          <Trash2 size={18} color="#EF4444" />
        </Pressable>
      </View>
    </View>
  );
}

function EmptyState() {
  return (
    <View className="flex-1 items-center justify-center px-8">
      <View className="mb-4 items-center justify-center rounded-full bg-gray-100 p-4">
        <Users size={40} color="#9CA3AF" />
      </View>
      <Text className="mb-2 text-lg font-semibold text-gray-900">
        No Agents
      </Text>
      <Text className="text-center text-sm text-gray-500">
        Add agents to let them collect outstanding payments from your users on
        your behalf.
      </Text>
    </View>
  );
}

function confirmRemoveAgent(
  agent: Agent,
  deleteAgent: (args: { agentLinkId: string }) => Promise<unknown>
) {
  const fullName = `${agent.firstName} ${agent.lastName || ''}`.trim();
  Alert.alert(
    'Remove Agent',
    `Are you sure you want to remove ${fullName}? They will no longer be able to record collections on your behalf.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAgent({ agentLinkId: agent.id });
            toast.success(`${fullName} removed`);
          } catch {
            toast.error('Failed to remove agent');
          }
        },
      },
    ]
  );
}

function AddAgentButton() {
  return (
    <View className="px-4 pb-8">
      <Link href="/manage-agents/add-agent" asChild>
        <Pressable className="flex-row items-center justify-center gap-2 rounded-xl bg-brand-blue p-4 active:bg-brand-blue/90">
          <Plus size={20} color="white" />
          <Text className="text-base font-semibold text-white">Add Agent</Text>
        </Pressable>
      </Link>
    </View>
  );
}

export default function ManageAgentsScreen() {
  const { data, isLoading } = useGetAgents();
  const { mutateAsync: deleteAgent, isPending: isDeleting } = useDeleteAgent();
  const agentList = data?.data ?? [];

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Manage Agents" />
        <LoadingState message="Loading agents..." />
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title="Manage Agents" />

      {agentList.length === 0 ? (
        <EmptyState />
      ) : (
        <View className="flex-1 px-4 pt-4">
          {agentList.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onRemove={() => confirmRemoveAgent(agent, deleteAgent)}
              isRemoving={isDeleting}
            />
          ))}
        </View>
      )}

      <AddAgentButton />
    </BaseView>
  );
}
