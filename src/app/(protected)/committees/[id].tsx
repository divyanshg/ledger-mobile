/* eslint-disable max-lines-per-function */
import { skipToken } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Calendar, Plus, Settings, Users } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import {
  useAddCommitteeMember,
  useGetCommitteeById,
  useRemoveCommitteeMember,
} from '@/api/committee';
import {
  CommitteeMemberList,
  CommitteeRoundsList,
  MemberSelector,
} from '@/components/committee';
import RoleGate from '@/components/role-gate';
import { Button, Text } from '@/components/ui';
import { LoadingScreen } from '@/components/ui/loading-state';
import { Modal, useModal } from '@/components/ui/modal';
import { NotFoundState } from '@/components/ui/not-found-state';
import { BackBtn } from '@/components/ui/screen-header/back-btn';
import { cn, formatAmount } from '@/lib';
import { useRoles } from '@/lib/providers/roles-provider';

type TabType = 'members' | 'rounds';

export default function CommitteeDetailsPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabType>('members');
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const { activeRole } = useRoles();
  const isAdmin = activeRole === 'ADMIN';

  const addMemberModal = useModal();

  const { data: committee, isLoading } = useGetCommitteeById({
    variables: id ? { id } : skipToken,
  });

  const { mutateAsync: addMember, isPending: isAddingMember } =
    useAddCommitteeMember();
  const { mutateAsync: removeMember } = useRemoveCommitteeMember();

  if (isLoading) {
    return <LoadingScreen message="Loading committee..." />;
  }

  if (!committee) {
    return <NotFoundState message="Committee not found!" />;
  }

  const totalPot = committee.contributionAmount * committee.totalMembers;
  const existingMemberAccountIds =
    committee.members
      ?.filter((m) => m.status === 'ACTIVE')
      .map((m) => m.accountId) ?? [];
  const remainingSlots =
    committee.totalMembers - (committee.members?.length ?? 0);

  const handleAddMembers = async () => {
    if (selectedAccountIds.length === 0) return;

    try {
      for (const accountId of selectedAccountIds) {
        await addMember({
          committeeId: committee.id,
          accountId,
        });
      }
      toast.success(`Added ${selectedAccountIds.length} member(s)`);
      setSelectedAccountIds([]);
      addMemberModal.dismiss();
    } catch (error: any) {
      toast.error(error.response?.data?.message ?? 'Failed to add members');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    toast.promise(
      removeMember({
        committeeId: committee.id,
        memberId,
      }),
      {
        success: 'Member removed',
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to remove member',
        loading: 'Removing member...',
      }
    );
  };

  return (
    <View className="flex-1 bg-brand-gray">
      <StatusBar style="dark" />
      {/* Header */}
      <View className="ios:pt-[16px] android:pt-[24px] bg-brand-blue px-4 pb-4">
        <View className="flex flex-row items-center justify-between">
          {/* <ScreenHeader title="" backBtnEnabled darkMode /> */}
          <BackBtn backBtnEnabled={true} backBtnBehaviour="back" darkMode />
          <RoleGate allowRoles={['ADMIN']}>
            <Pressable
              onPress={() => router.push(`/committees/${id}/settings`)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/20"
            >
              <Settings size={20} className="text-white" />
            </Pressable>
          </RoleGate>
        </View>

        {/* Committee Info Card */}
        <View className="mt-4 rounded-xl bg-white p-4">
          <View className="flex flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-900">
                {committee.name}
              </Text>
              {committee.description && (
                <Text className="mt-1 text-sm text-gray-500">
                  {committee.description}
                </Text>
              )}
            </View>
            <View
              className={cn(
                'rounded px-2 py-1',
                committee.status === 'ACTIVE'
                  ? 'bg-green-100'
                  : committee.status === 'COMPLETED'
                    ? 'bg-blue-100'
                    : 'bg-gray-100'
              )}
            >
              <Text
                className={cn(
                  'text-xs font-medium',
                  committee.status === 'ACTIVE'
                    ? 'text-green-700'
                    : committee.status === 'COMPLETED'
                      ? 'text-blue-700'
                      : 'text-gray-700'
                )}
              >
                {committee.status}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View className="mt-4 flex flex-row items-center justify-between border-t border-gray-100 pt-4">
            <View className="items-center">
              <Text className="text-xs text-gray-500">Contribution</Text>
              <Text className="text-base font-semibold text-gray-900">
                {formatAmount(committee.contributionAmount)}
              </Text>
            </View>
            <View className="items-center">
              <Text className="text-xs text-gray-500">Total Pot</Text>
              <Text className="text-base font-semibold text-brand-blue">
                {formatAmount(totalPot)}
              </Text>
            </View>
            <View className="items-center">
              <Text className="text-xs text-gray-500">Round</Text>
              <Text className="text-base font-semibold text-gray-900">
                {committee.currentRound}/{committee.totalRounds}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View className="flex flex-row border-b border-gray-200 bg-white">
        <Pressable
          onPress={() => setActiveTab('members')}
          className={cn(
            'flex-1 flex-row items-center justify-center gap-x-2 py-3',
            activeTab === 'members' && 'border-b-2 border-brand-blue'
          )}
        >
          <Users
            size={18}
            className={
              activeTab === 'members' ? 'text-brand-blue' : 'text-gray-400'
            }
          />
          <Text
            className={cn(
              'font-medium',
              activeTab === 'members' ? 'text-brand-blue' : 'text-gray-500'
            )}
          >
            Members ({committee.members?.length ?? 0})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('rounds')}
          className={cn(
            'flex-1 flex-row items-center justify-center gap-x-2 py-3',
            activeTab === 'rounds' && 'border-b-2 border-brand-blue'
          )}
        >
          <Calendar
            size={18}
            className={
              activeTab === 'rounds' ? 'text-brand-blue' : 'text-gray-400'
            }
          />
          <Text
            className={cn(
              'font-medium',
              activeTab === 'rounds' ? 'text-brand-blue' : 'text-gray-500'
            )}
          >
            Rounds
          </Text>
        </Pressable>
      </View>

      {/* Content */}
      <View className="flex-1 p-4">
        {activeTab === 'members' ? (
          <View className="flex-1">
            <CommitteeMemberList
              members={committee.members ?? []}
              contributionAmount={committee.contributionAmount}
              onRemoveMember={handleRemoveMember}
              showRemoveButton={committee.status === 'DRAFT'}
              committeeId={committee.id}
              currentRound={committee.rounds?.find(
                (r) => r.status === 'IN_PROGRESS'
              )}
              isAdmin={isAdmin}
            />
          </View>
        ) : (
          <View className="flex-1">
            <CommitteeRoundsList
              rounds={committee.rounds ?? []}
              potAmount={totalPot}
              committeeId={committee.id}
              members={committee.members}
              isAdmin={isAdmin}
            />
          </View>
        )}
      </View>

      {/* Add Member Button (Admin Only) */}
      <RoleGate allowRoles={['ADMIN']}>
        {activeTab === 'members' && remainingSlots > 0 && (
          <View className="border-t border-gray-200 bg-white p-4">
            <Button
              label={`Add Members (${remainingSlots} slots remaining)`}
              onPress={() => addMemberModal.present()}
              className="bg-brand-blue"
              icon={<Plus size={20} className="mr-2 text-white" />}
            />
          </View>
        )}
      </RoleGate>

      {/* Add Member Modal */}
      <Modal ref={addMemberModal.ref} snapPoints={['80%']} title="Add Members">
        <View className="flex-1 p-4">
          <MemberSelector
            selectedAccountIds={selectedAccountIds}
            onSelectionChange={setSelectedAccountIds}
            maxMembers={remainingSlots}
            excludeAccountIds={existingMemberAccountIds}
          />
          <View className="mt-4">
            <Button
              label={
                isAddingMember
                  ? 'Adding...'
                  : `Add ${selectedAccountIds.length} Member(s)`
              }
              onPress={handleAddMembers}
              disabled={selectedAccountIds.length === 0 || isAddingMember}
              className="bg-brand-blue"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
