import { format } from 'date-fns';
import { Check, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, TextInput, View } from 'react-native';
import { toast } from 'sonner-native';

import {
  type PendingCollection,
  useApproveCollection,
  useGetPendingCollections,
  useRejectCollection,
} from '@/api/collections';
import { BaseView, Text } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import { formatAmount } from '@/lib/utils';

function RejectModal({
  visible,
  onClose,
  onConfirm,
  isPending,
}: {
  visible: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isPending: boolean;
}) {
  const [reason, setReason] = useState('');

  const handleConfirm = () => {
    if (!reason.trim()) {
      Alert.alert('Reason required', 'Please enter a reason for rejection.');
      return;
    }
    onConfirm(reason.trim());
    setReason('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50"
        onPress={onClose}
      >
        <Pressable
          className="mx-6 w-full rounded-2xl bg-white p-5"
          onPress={(e) => e.stopPropagation()}
        >
          <Text className="mb-1 text-base font-bold text-gray-900">
            Reject Collection
          </Text>
          <Text className="mb-3 text-sm text-gray-500">
            A reversing entry with this reason will be added to the ledger.
          </Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Reason for rejection..."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={3}
            className="mb-4 min-h-[72px] rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800"
            textAlignVertical="top"
            autoFocus
          />
          <View className="flex-row gap-x-3">
            <Pressable
              onPress={onClose}
              className="flex-1 items-center rounded-xl border border-gray-200 py-3"
            >
              <Text className="font-semibold text-gray-600">Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleConfirm}
              disabled={isPending}
              className="flex-1 items-center rounded-xl bg-red-500 py-3"
            >
              <Text className="font-semibold text-white">
                {isPending ? 'Rejecting...' : 'Reject'}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function CollectionCard({ collection }: { collection: PendingCollection }) {
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const approveMutation = useApproveCollection();
  const rejectMutation = useRejectCollection();

  const userName =
    `${collection.account.userProfile.user.firstName} ${collection.account.userProfile.user.lastName ?? ''}`.trim();
  const isGive = collection.transaction?.currentVersion?.type === 'PURCHASE';
  const agentName =
    `${collection.agentUser.firstName} ${collection.agentUser.lastName ?? ''}`.trim();

  const handleApprove = () => {
    approveMutation.mutate(
      { collectionId: collection.id },
      {
        onSuccess: () => toast.success('Collection approved'),
        onError: (err: any) =>
          toast.error(
            err?.response?.data?.message ?? 'Failed to approve collection'
          ),
      }
    );
  };

  const handleReject = (reason: string) => {
    setRejectModalVisible(false);
    rejectMutation.mutate(
      { collectionId: collection.id, reason },
      {
        onSuccess: () => toast.success('Collection rejected'),
        onError: (err: any) =>
          toast.error(
            err?.response?.data?.message ?? 'Failed to reject collection'
          ),
      }
    );
  };

  const isBusy = approveMutation.isPending || rejectMutation.isPending;

  return (
    <>
      <RejectModal
        visible={rejectModalVisible}
        onClose={() => setRejectModalVisible(false)}
        onConfirm={handleReject}
        isPending={rejectMutation.isPending}
      />
      <View className="mb-3 rounded-lg border border-gray-200 bg-white p-4">
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-base font-semibold text-gray-900">
              {userName}
            </Text>
            <Text className="mt-0.5 text-xs text-gray-500">
              {isGive ? 'Given' : 'Collected'} by {agentName} ·{' '}
              {format(new Date(collection.createdAt), 'dd MMM yyyy, hh:mm a')}
            </Text>
          </View>
          <View className="flex-row gap-1">
            <View
              className={`rounded-full px-2 py-0.5 ${isGive ? 'bg-red-100' : 'bg-emerald-100'}`}
            >
              <Text
                className={`text-[10px] font-bold ${isGive ? 'text-red-700' : 'text-emerald-700'}`}
              >
                {isGive ? 'देना' : 'लेना'}
              </Text>
            </View>
            <View className="rounded-full bg-amber-100 px-2 py-0.5">
              <Text className="text-[10px] font-bold uppercase text-amber-700">
                Pending
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-3 flex-row justify-between border-t border-gray-100 pt-3">
          <View>
            <Text className="text-xs text-gray-400">Amount</Text>
            <Text className="text-sm font-semibold text-brand-blue">
              {formatAmount(collection.amount)}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400">Before</Text>
            <Text className="text-sm">
              {formatAmount(collection.previousBalance)}
            </Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400">After</Text>
            <Text className="text-sm">
              {formatAmount(collection.balanceAfter)}
            </Text>
          </View>
        </View>

        {collection.remarks ? (
          <Text className="mt-2 text-xs italic text-gray-500">
            &quot;{collection.remarks}&quot;
          </Text>
        ) : null}

        <View className="mt-3 flex-row gap-x-2">
          <Pressable
            onPress={handleApprove}
            disabled={isBusy}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 active:opacity-70"
          >
            <Check size={16} color="white" />
            <Text className="text-sm font-semibold text-white">Approve</Text>
          </Pressable>
          <Pressable
            onPress={() => setRejectModalVisible(true)}
            disabled={isBusy}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-red-500 py-2.5 active:opacity-70"
          >
            <X size={16} color="white" />
            <Text className="text-sm font-semibold text-white">
              Not Received
            </Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}

export default function PendingCollectionsScreen() {
  const { data, isLoading } = useGetPendingCollections();
  const collections = data?.data ?? [];

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Agent Collections" />
        <LoadingState message="Loading pending approvals..." />
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title="Agent Collections" />
      {collections.length === 0 ? (
        <EmptyList isLoading={isLoading} />
      ) : (
        <View className="flex-1 px-4 pt-4">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </View>
      )}
    </BaseView>
  );
}
