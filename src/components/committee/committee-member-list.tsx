import { FlashList } from '@shopify/flash-list';
import { Check, DollarSign, Trophy, User, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import {
  type CommitteeMember,
  type CommitteeRound,
  useRecordContribution,
} from '@/api/committee';
import { cn, formatAmount } from '@/lib';

import { Button, Text } from '../ui';
import { ControlledInput } from '../ui/input';
import { Modal, useModal } from '../ui/modal';
import BottomSheetKeyboardAwareScrollView from '../ui/modal-keyboard-aware-scroll-view';

interface CommitteeMemberListProps {
  members: CommitteeMember[];
  contributionAmount: number;
  onRemoveMember?: (memberId: string) => void;
  showRemoveButton?: boolean;
  currentRound?: CommitteeRound;
  committeeId?: string;
  isAdmin?: boolean;
}

function MemberListItem({
  member,
  contributionAmount,
  onRemove,
  showRemoveButton,
  onRecordContribution,
  showContributionButton,
}: {
  member: CommitteeMember;
  contributionAmount: number;
  onRemove?: () => void;
  showRemoveButton?: boolean;
  onRecordContribution?: () => void;
  showContributionButton?: boolean;
}) {
  const account = member.account;
  const user = account?.user;

  return (
    <View
      className={cn(
        'mb-2 flex flex-row items-center rounded-xl border border-gray-200 bg-white p-3',
        member.hasReceivedPot && 'bg-green-50 border-green-200'
      )}
    >
      <View
        className={cn(
          'mr-3 flex size-10 items-center justify-center rounded-full',
          member.hasReceivedPot ? 'bg-green-500' : 'bg-gray-200'
        )}
      >
        {member.hasReceivedPot ? (
          <Trophy size={20} className="text-white" />
        ) : (
          <User size={20} className="text-gray-500" />
        )}
      </View>
      <View className="flex-1">
        <View className="flex flex-row items-center gap-x-2">
          <Text className="font-semibold text-gray-900">
            {user?.firstName} {user?.middleName} {user?.lastName}
          </Text>
          {member.position && (
            <View className="rounded bg-gray-100 px-2 py-0.5">
              <Text className="text-xs text-gray-600">#{member.position}</Text>
            </View>
          )}
        </View>
        <Text className="text-sm text-gray-500">
          Contribution: {formatAmount(contributionAmount)}
        </Text>
        {member.hasReceivedPot && member.potReceivedAt && (
          <View className="mt-1 flex flex-row items-center gap-x-1">
            <Check size={12} className="text-green-600" />
            <Text className="text-xs text-green-600">Received pot</Text>
          </View>
        )}
      </View>
      <View className="flex flex-row items-center gap-x-2">
        <View
          className={cn(
            'rounded px-2 py-1',
            member.status === 'ACTIVE'
              ? 'bg-green-100'
              : member.status === 'WITHDRAWN'
                ? 'bg-yellow-100'
                : 'bg-red-100'
          )}
        >
          <Text
            className={cn(
              'text-xs font-medium',
              member.status === 'ACTIVE'
                ? 'text-green-700'
                : member.status === 'WITHDRAWN'
                  ? 'text-yellow-700'
                  : 'text-red-700'
            )}
          >
            {member.status}
          </Text>
        </View>
        {showContributionButton &&
          member.status === 'ACTIVE' &&
          onRecordContribution && (
            <Pressable
              onPress={onRecordContribution}
              className="flex size-8 items-center justify-center rounded-full bg-brand-blue"
            >
              <DollarSign size={16} className="text-white" />
            </Pressable>
          )}
        {showRemoveButton && member.status === 'ACTIVE' && onRemove && (
          <Pressable
            onPress={onRemove}
            className="flex size-8 items-center justify-center rounded-full bg-red-100"
          >
            <X size={16} className="text-red-600" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

interface ContributionFormData {
  amount: string;
  paidDate: string;
}

export function CommitteeMemberList({
  members,
  contributionAmount,
  onRemoveMember,
  showRemoveButton = false,
  currentRound,
  committeeId,
  isAdmin,
}: CommitteeMemberListProps) {
  const [selectedMember, setSelectedMember] = useState<CommitteeMember | null>(
    null
  );
  const contributionModal = useModal();

  const { mutateAsync: recordContribution, isPending: isRecording } =
    useRecordContribution();

  const { control, handleSubmit, reset } = useForm<ContributionFormData>({
    defaultValues: {
      amount: contributionAmount.toString(),
      paidDate: new Date().toISOString().split('T')[0],
    },
  });

  const handleOpenContributionModal = (member: CommitteeMember) => {
    setSelectedMember(member);
    reset({
      amount: contributionAmount.toString(),
      paidDate: new Date().toISOString().split('T')[0],
    });
    contributionModal.present();
  };

  const handleRecordContribution = async (data: ContributionFormData) => {
    if (!selectedMember || !currentRound || !committeeId) {
      toast.error('Missing required information');
      return;
    }

    try {
      await recordContribution({
        committeeId,
        memberId: selectedMember.id,
        roundId: currentRound.id,
        amount: parseFloat(data.amount),
        paidDate: data.paidDate,
      });
      toast.success('Contribution recorded successfully');
      contributionModal.dismiss();
      setSelectedMember(null);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ?? 'Failed to record contribution'
      );
    }
  };

  if (!members || members.length === 0) {
    return (
      <View className="items-center justify-center py-8">
        <User size={48} className="mb-2 text-gray-300" />
        <Text className="text-gray-500">No members yet</Text>
      </View>
    );
  }

  const showContributionButton =
    isAdmin && currentRound && currentRound.status === 'IN_PROGRESS';

  return (
    <>
      <FlashList
        data={members}
        renderItem={({ item }) => (
          <MemberListItem
            member={item}
            contributionAmount={contributionAmount}
            onRemove={
              onRemoveMember ? () => onRemoveMember(item.id) : undefined
            }
            showRemoveButton={showRemoveButton}
            onRecordContribution={() => handleOpenContributionModal(item)}
            showContributionButton={showContributionButton}
          />
        )}
        estimatedItemSize={80}
        keyExtractor={(item) => item.id}
      />

      {/* Record Contribution Modal */}
      <Modal
        ref={contributionModal.ref}
        snapPoints={['50%']}
        title="Record Contribution"
      >
        <BottomSheetKeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View className="p-4">
            {selectedMember && (
              <>
                <View className="mb-4 rounded-lg bg-gray-50 p-3">
                  <Text className="font-medium text-gray-900">
                    {selectedMember.account?.user?.firstName}{' '}
                    {selectedMember.account?.user?.lastName}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    Round {currentRound?.roundNumber}
                  </Text>
                </View>

                <ControlledInput
                  control={control}
                  name="amount"
                  label="Amount (₹)"
                  placeholder="Enter contribution amount"
                  keyboardType="numeric"
                />

                <ControlledInput
                  control={control}
                  name="paidDate"
                  label="Payment Date"
                  placeholder="YYYY-MM-DD"
                />

                <View className="mt-6">
                  <Button
                    label={isRecording ? 'Recording...' : 'Record Contribution'}
                    onPress={handleSubmit(handleRecordContribution)}
                    disabled={isRecording}
                    className="bg-brand-blue"
                  />
                </View>
              </>
            )}
          </View>
        </BottomSheetKeyboardAwareScrollView>
      </Modal>
    </>
  );
}

export default CommitteeMemberList;
