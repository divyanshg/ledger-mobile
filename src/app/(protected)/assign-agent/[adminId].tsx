/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronRight, ShieldCheck } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import {
  type AssignableAccount,
  useGetAccountsForAssignment,
} from '@/api/admin/use-get-accounts-for-assignment';
import { useAssignAgent } from '@/api/admin/use-assign-agent';
import { useGetAgentsForAdmin } from '@/api/agents';
import AgentPicker from '@/components/agent-picker';
import { BaseView, Text } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';

type Step = 'account' | 'agent';

export default function AssignAgentScreen() {
  const router = useRouter();
  const { adminId } = useLocalSearchParams<{ adminId: string }>();
  const [step, setStep] = useState<Step>('account');
  const [selectedAccount, setSelectedAccount] =
    useState<AssignableAccount | null>(null);

  const { data: accountsData, isLoading: isLoadingAccounts } =
    useGetAccountsForAssignment({ variables: { adminId: adminId! } });
  const { data: agentsData, isLoading: isLoadingAgents } =
    useGetAgentsForAdmin({
      variables: { adminUserId: adminId! },
      enabled: step === 'agent',
    });
  const { mutateAsync: assignAgent, isPending } = useAssignAgent();

  const accounts = accountsData?.data ?? [];
  const agents = agentsData?.data ?? [];

  async function handlePickAgent(assignedAgentUserId: string | undefined) {
    if (!selectedAccount || isPending) return;
    try {
      await assignAgent({
        accountId: selectedAccount.accountId,
        assignedAgentUserId: assignedAgentUserId ?? null,
      });
      toast.success('Agent assignment updated');
      router.back();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ?? 'Failed to update assignment'
      );
    }
  }

  return (
    <BaseView>
      <ScreenHeader
        title={step === 'account' ? 'Select Account' : 'Assign Agent'}
        backBtnEnabled={step === 'agent'}
        onClose={() => setStep('account')}
      />

      {step === 'account' &&
        (isLoadingAccounts ? (
          <LoadingState message="Loading accounts..." />
        ) : (
          <FlashList
            data={accounts}
            keyExtractor={(item) => item.accountId}
            estimatedItemSize={70}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  setSelectedAccount(item);
                  setStep('agent');
                }}
                className="mb-2 flex-row items-center justify-between rounded-xl border border-gray-200 bg-white p-4"
              >
                <View>
                  <Text className="text-base font-semibold text-gray-900">
                    {item.name}
                  </Text>
                  {item.assignedAgentUserId && (
                    <View className="mt-1 flex-row items-center gap-1">
                      <ShieldCheck size={12} color="#16a34a" />
                      <Text className="text-xs text-green-700">
                        Already assigned to an agent
                      </Text>
                    </View>
                  )}
                </View>
                <ChevronRight size={18} color="#9CA3AF" />
              </Pressable>
            )}
            ListEmptyComponent={<EmptyList isLoading={isLoadingAccounts} />}
          />
        ))}

      {step === 'agent' &&
        (isLoadingAgents ? (
          <LoadingState message="Loading agents..." />
        ) : (
          <View>
            <Text className="mb-4 text-sm text-gray-500">
              {selectedAccount?.name}
            </Text>
            <AgentPicker
              agents={agents}
              value={selectedAccount?.assignedAgentUserId ?? undefined}
              onChange={handlePickAgent}
            />
          </View>
        ))}
    </BaseView>
  );
}
