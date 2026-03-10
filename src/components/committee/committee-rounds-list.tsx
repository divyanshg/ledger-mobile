/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { Calendar, Check, Clock, Trophy } from 'lucide-react-native';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import {
  type CommitteeMember,
  type CommitteeRound,
  useCompleteRound,
} from '@/api/committee';
import { cn, formatAmount } from '@/lib';

import { Button, Text } from '../ui';
import { ControlledInput } from '../ui/input';
import { Modal, useModal } from '../ui/modal';
import BottomSheetKeyboardAwareScrollView from '../ui/modal-keyboard-aware-scroll-view';

interface CommitteeRoundsListProps {
  rounds: CommitteeRound[];
  potAmount: number;
  committeeId: string;
  members?: CommitteeMember[];
  isAdmin?: boolean;
}

const statusConfig = {
  UPCOMING: {
    icon: Clock,
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-700',
    iconColor: 'text-gray-500',
  },
  IN_PROGRESS: {
    icon: Calendar,
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-700',
    iconColor: 'text-blue-500',
  },
  COMPLETED: {
    icon: Check,
    bgColor: 'bg-green-100',
    textColor: 'text-green-700',
    iconColor: 'text-green-500',
  },
  SKIPPED: {
    icon: Clock,
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-700',
    iconColor: 'text-yellow-500',
  },
};

function RoundItem({
  round,
  potAmount,
  committeeId,
  members,
  isAdmin,
  onCompleteRound,
}: {
  round: CommitteeRound;
  potAmount: number;
  committeeId: string;
  members?: CommitteeMember[];
  isAdmin?: boolean;
  onCompleteRound?: (round: CommitteeRound) => void;
}) {
  const config = statusConfig[round.status];
  const scheduledDate = new Date(round.scheduledDate).toLocaleDateString(
    'en-IN',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );

  const canComplete = isAdmin && round.status === 'IN_PROGRESS';

  return (
    <View
      className={cn(
        'mb-3 rounded-xl border border-gray-200 bg-white p-4',
        round.status === 'IN_PROGRESS' && 'border-blue-300 bg-blue-50'
      )}
    >
      <View className="flex flex-row items-start justify-between">
        <View className="flex-1">
          <View className="flex flex-row items-center gap-x-2">
            <Text className="text-lg font-semibold text-gray-900">
              Round {round.roundNumber}
            </Text>
            <View className={cn('rounded px-2 py-0.5', config.bgColor)}>
              <Text className={cn('text-xs font-medium', config.textColor)}>
                {round.status.replace('_', ' ')}
              </Text>
            </View>
          </View>
          <View className="mt-1 flex flex-row items-center gap-x-1">
            <Calendar size={14} className="text-gray-400" />
            <Text className="text-sm text-gray-500">{scheduledDate}</Text>
          </View>
        </View>
        <View className="items-end">
          <Text className="text-sm text-gray-500">Pot Amount</Text>
          <Text className="text-lg font-bold text-brand-blue">
            {formatAmount(potAmount)}
          </Text>
        </View>
      </View>

      {round.status === 'COMPLETED' && round.winnerMember && (
        <View className="mt-3 flex flex-row items-center gap-x-2 rounded-lg bg-green-50 p-2">
          <Trophy size={20} className="text-yellow-500" />
          <View className="flex-1">
            <Text className="text-sm font-medium text-gray-900">
              Winner: {round.winnerMember.account?.user?.firstName}{' '}
              {round.winnerMember.account?.user?.lastName}
            </Text>
            {round.bidAmount && (
              <Text className="text-xs text-gray-500">
                Bid: {formatAmount(round.bidAmount)} | Dividend:{' '}
                {formatAmount(round.dividendPerMember ?? 0)}/member
              </Text>
            )}
          </View>
        </View>
      )}

      {round.completedDate && (
        <View className="mt-2">
          <Text className="text-xs text-gray-400">
            Completed on:{' '}
            {new Date(round.completedDate).toLocaleDateString('en-IN')}
          </Text>
        </View>
      )}

      {canComplete && onCompleteRound && (
        <View className="mt-3">
          <Pressable
            onPress={() => onCompleteRound(round)}
            className="rounded-lg bg-brand-blue px-4 py-2"
          >
            <Text className="text-center font-medium text-white">
              Complete Round
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

interface CompleteRoundFormData {
  bidAmount: string;
}

export function CommitteeRoundsList({
  rounds,
  potAmount,
  committeeId,
  members,
  isAdmin,
}: CommitteeRoundsListProps) {
  const [selectedRound, setSelectedRound] = useState<CommitteeRound | null>(
    null
  );
  const [selectedWinnerId, setSelectedWinnerId] = useState<string | null>(null);
  const completeRoundModal = useModal();

  const { mutateAsync: completeRound, isPending: isCompleting } =
    useCompleteRound();

  const { control, handleSubmit, reset } = useForm<CompleteRoundFormData>({
    defaultValues: {
      bidAmount: '',
    },
  });

  // Members who haven't received the pot yet
  const eligibleMembers =
    members?.filter((m) => !m.hasReceivedPot && m.status === 'ACTIVE') ?? [];

  const handleOpenCompleteModal = (round: CommitteeRound) => {
    setSelectedRound(round);
    setSelectedWinnerId(null);
    reset({ bidAmount: '' });
    completeRoundModal.present();
  };

  const handleCompleteRound = async (data: CompleteRoundFormData) => {
    if (!selectedRound || !selectedWinnerId) {
      toast.error('Please select a winner');
      return;
    }

    try {
      await completeRound({
        committeeId,
        roundId: selectedRound.id,
        winnerMemberId: selectedWinnerId,
        bidAmount: data.bidAmount ? parseFloat(data.bidAmount) : undefined,
      });
      toast.success('Round completed successfully');
      completeRoundModal.dismiss();
      setSelectedRound(null);
      setSelectedWinnerId(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message ?? 'Failed to complete round');
    }
  };

  if (!rounds || rounds.length === 0) {
    return (
      <View className="items-center justify-center py-8">
        <Calendar size={48} className="mb-2 text-gray-300" />
        <Text className="text-gray-500">No rounds scheduled yet</Text>
      </View>
    );
  }

  // Sort rounds by round number
  const sortedRounds = [...rounds].sort(
    (a, b) => a.roundNumber - b.roundNumber
  );

  return (
    <>
      <FlashList
        data={sortedRounds}
        renderItem={({ item }) => (
          <RoundItem
            round={item}
            potAmount={potAmount}
            committeeId={committeeId}
            members={members}
            isAdmin={isAdmin}
            onCompleteRound={handleOpenCompleteModal}
          />
        )}
        estimatedItemSize={120}
        keyExtractor={(item) => item.id}
      />

      {/* Complete Round Modal */}
      <Modal
        ref={completeRoundModal.ref}
        snapPoints={['70%']}
        title={`Complete Round ${selectedRound?.roundNumber ?? ''}`}
      >
        <BottomSheetKeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View className="p-4">
            <Text className="mb-4 text-gray-600">
              Select the winner who will receive the pot amount of{' '}
              {formatAmount(potAmount)}
            </Text>

            {/* Winner Selection */}
            <Text className="mb-2 font-medium text-gray-900">
              Select Winner
            </Text>
            <View className="mb-4 max-h-[200px]">
              {eligibleMembers.map((member) => (
                <Pressable
                  key={member.id}
                  onPress={() => setSelectedWinnerId(member.id)}
                  className={cn(
                    'mb-2 flex flex-row items-center rounded-lg border p-3',
                    selectedWinnerId === member.id
                      ? 'border-brand-blue bg-blue-50'
                      : 'border-gray-200 bg-white'
                  )}
                >
                  <View
                    className={cn(
                      'mr-3 size-5 rounded-full border-2',
                      selectedWinnerId === member.id
                        ? 'border-brand-blue bg-brand-blue'
                        : 'border-gray-300'
                    )}
                  >
                    {selectedWinnerId === member.id && (
                      <Check size={16} className="text-white" />
                    )}
                  </View>
                  <Text className="font-medium text-gray-900">
                    {member.account?.user?.firstName}{' '}
                    {member.account?.user?.lastName}
                    {member.position && ` (#${member.position})`}
                  </Text>
                </Pressable>
              ))}
              {eligibleMembers.length === 0 && (
                <Text className="text-center text-gray-500">
                  No eligible members found
                </Text>
              )}
            </View>

            {/* Optional Bid Amount */}
            <ControlledInput
              control={control}
              name="bidAmount"
              label="Bid Amount (Optional)"
              placeholder="Enter bid/discount amount"
              keyboardType="numeric"
            />
            <Text className="mt-1 text-xs text-gray-500">
              If the winner offered a discount/bid, enter the amount here
            </Text>

            <View className="mt-6">
              <Button
                label={isCompleting ? 'Completing...' : 'Complete Round'}
                onPress={handleSubmit(handleCompleteRound)}
                disabled={!selectedWinnerId || isCompleting}
                className="bg-brand-blue"
              />
            </View>
          </View>
        </BottomSheetKeyboardAwareScrollView>
      </Modal>
    </>
  );
}

export default CommitteeRoundsList;
