/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, ShieldAlert } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import { useGetAccounts } from '@/api/accounts';
import { useAssignAgent } from '@/api/admin/use-assign-agent';
import { BaseView, Button, Text } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import { useRoles } from '@/lib/providers/roles-provider';

export default function AssignUsersToAgentScreen() {
  const router = useRouter();
  const { agentId } = useLocalSearchParams<{ agentId: string }>();
  const { activeProfile } = useRoles();
  const { data, isLoading } = useGetAccounts();
  const { mutateAsync: assignAgent } = useAssignAgent();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const myAccounts = useMemo(
    () =>
      (data?.data ?? []).filter(
        (a) => a.adminProfileId === activeProfile?.id && a.isActive
      ),
    [data, activeProfile]
  );

  // Initial state: which accounts are already this agent's - used both to
  // pre-check rows and to know which deselections mean "unassign" vs "never assigned".
  const initiallyAssigned = useMemo(
    () =>
      new Set(
        myAccounts
          .filter((a) => a.assignedAgentUserId === agentId)
          .map((a) => a.id)
      ),
    [myAccounts, agentId]
  );

  const [selected, setSelected] = useState<Set<string>>(initiallyAssigned);
  // Accounts load after first render; re-seed once they arrive
  useEffect(() => setSelected(initiallyAssigned), [initiallyAssigned]);

  function toggle(accountId: string) {
    const next = new Set(selected);
    if (next.has(accountId)) next.delete(accountId);
    else next.add(accountId);
    setSelected(next);
  }

  async function handleSubmit() {
    const toAssign = [...selected].filter((id) => !initiallyAssigned.has(id));
    const toUnassign = [...initiallyAssigned].filter((id) => !selected.has(id));

    if (toAssign.length === 0 && toUnassign.length === 0) {
      router.back();
      return;
    }

    setIsSubmitting(true);
    try {
      await Promise.all([
        ...toAssign.map((accountId) =>
          assignAgent({ accountId, assignedAgentUserId: agentId! })
        ),
        ...toUnassign.map((accountId) =>
          assignAgent({ accountId, assignedAgentUserId: null })
        ),
      ]);
      toast.success('Assignments updated');
      router.back();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ?? 'Failed to update assignments'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Assign Users" />
        <LoadingState message="Loading users..." />
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title="Assign Users" />
      <Text className="mb-4 text-sm text-gray-500">
        Select which of your users this agent can collect from. Users assigned
        to another agent must be unassigned from that agent first.
      </Text>

      <FlashList
        data={myAccounts}
        keyExtractor={(item) => item.id}
        extraData={selected}
        estimatedItemSize={70}
        renderItem={({ item }) => {
          const isSelected = selected.has(item.id);
          const assignedElsewhere =
            !!item.assignedAgentUserId && item.assignedAgentUserId !== agentId;
          const name =
            item.adminDisplayName ||
            [item.user.firstName, item.user.middleName, item.user.lastName]
              .filter(Boolean)
              .join(' ');

          return (
            <Pressable
              onPress={() => toggle(item.id)}
              disabled={assignedElsewhere}
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: isSelected,
                disabled: assignedElsewhere,
              }}
              className={`mb-2 flex-row items-center rounded-xl border p-3 ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white'
              } ${assignedElsewhere ? 'opacity-50' : ''}`}
            >
              <View
                className={`mr-3 size-6 items-center justify-center rounded-md border ${
                  isSelected
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300 bg-white'
                }`}
              >
                {isSelected && <Check size={16} color="white" />}
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900">
                  {name}
                </Text>
                {assignedElsewhere && (
                  <View className="mt-1 flex-row items-center gap-1">
                    <ShieldAlert size={12} color="#D97706" />
                    <Text className="text-xs text-amber-600">
                      Currently assigned to another agent
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyList isLoading={isLoading} />}
      />

      <View className="pb-8 pt-4">
        <Button
          label={`Save (${selected.size} selected)`}
          onPress={handleSubmit}
          loading={isSubmitting}
          className="h-14"
        />
      </View>
    </BaseView>
  );
}
