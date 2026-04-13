import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { toast } from 'sonner-native';

import { type PendingCheque } from '@/api/ledger';
import { useApproveCheque } from '@/api/ledger/use-approve-pending-cheque';
import { useRejectCheque } from '@/api/ledger/use-reject-pending-cheque';
import RoleGate from '@/components/role-gate';
import { formatAmount } from '@/lib/utils';

const STATUS_STYLES: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  PENDING: { bg: '#fef9c3', text: '#a16207', label: 'Pending' },
  APPROVED: { bg: '#dcfce7', text: '#15803d', label: 'Approved' },
  REJECTED: { bg: '#fee2e2', text: '#b91c1c', label: 'Rejected' },
};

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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        className="flex-1 items-center justify-center bg-black/50"
        onPress={onClose}
      >
        <Pressable
          className="mx-6 w-full rounded-2xl bg-white p-5"
          onPress={(e) => e.stopPropagation()}
        >
          <Text className="mb-1 text-base font-bold text-gray-900">
            Reject Cheque
          </Text>
          <Text className="mb-3 text-sm text-gray-500">
            Please provide a reason for rejection.
          </Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Enter reason..."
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

function PendingChequeItem({
  cheque,
  accountId,
}: {
  cheque: PendingCheque;
  accountId: string;
}) {
  const router = useRouter();
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const approveMutation = useApproveCheque();
  const rejectMutation = useRejectCheque();

  const status = cheque.currentVersion.metadata?.status ?? 'PENDING';
  const statusStyle = STATUS_STYLES[status] ?? STATUS_STYLES.PENDING;
  const isPending = status === 'PENDING';

  const handlePress = () => {
    // Navigate to transaction details, adapting the cheque data to the expected shape
    router.push({
      pathname: '/transactions/[id]',
      params: {
        id: JSON.stringify({
          id: cheque.id,
          accountId,
          amount: cheque.currentVersion.amount,
          pending: isPending ? cheque.currentVersion.amount : 0,
          paid: !isPending ? cheque.currentVersion.amount : 0,
          createdAt: cheque.currentVersion.createdAt,
          transactionDate: cheque.currentVersion.transactionDate,
          description: cheque.currentVersion.description,
          type: cheque.currentVersion.type,
          billType: cheque.currentVersion.billType,
          reference: cheque.currentVersion.reference,
          paymentAllocations: [],
          attachments: [],
        }),
      },
    });
  };

  const handleApprove = () => {
    approveMutation.mutate(
      { txnId: cheque.id, accountId },
      {
        onSuccess: () => toast.success('Cheque approved'),
        onError: (err: any) =>
          toast.error(
            err?.response?.data?.message ?? 'Failed to approve cheque'
          ),
      }
    );
  };

  const handleReject = (reason: string) => {
    setRejectModalVisible(false);
    rejectMutation.mutate(
      { txnId: cheque.id, accountId, reason },
      {
        onSuccess: () => toast.success('Cheque rejected'),
        onError: (err: any) =>
          toast.error(
            err?.response?.data?.message ?? 'Failed to reject cheque'
          ),
      }
    );
  };

  return (
    <>
      <RejectModal
        visible={rejectModalVisible}
        onClose={() => setRejectModalVisible(false)}
        onConfirm={handleReject}
        isPending={rejectMutation.isPending}
      />

      <Pressable className="mb-2" onPress={handlePress}>
        <Animated.View className="overflow-hidden rounded border border-gray-200 bg-white">
          <View className="flex-row items-stretch">
            {/* Left: date, description, rejection reason */}
            <View className="flex-1 py-3 pl-4 pr-2">
              <Text className="text-sm font-medium text-gray-700">
                {format(
                  new Date(cheque.currentVersion.createdAt),
                  'dd MMM yyyy · hh:mm a'
                )}
              </Text>
              <Text className="mt-1 text-lg font-semibold capitalize text-gray-900">
                {cheque.currentVersion.description ?? ''}
              </Text>
              {status === 'REJECTED' &&
                cheque.currentVersion.metadata?.reason && (
                  <Text className="mt-1 text-xs text-red-500">
                    Reason: {cheque.currentVersion.metadata.reason}
                  </Text>
                )}
            </View>

            {/* Right: amount + status badge + admin actions */}
            <View className="items-end justify-between bg-gray-100 px-3 py-3">
              <Text className="text-base font-semibold text-black">
                {formatAmount(cheque.currentVersion.amount, 'currency', 0)}
              </Text>

              <View
                className="mt-1 rounded-full px-2 py-0.5"
                style={{ backgroundColor: statusStyle.bg }}
              >
                <Text
                  className="text-[10px] font-bold uppercase"
                  style={{ color: statusStyle.text }}
                >
                  {statusStyle.label}
                </Text>
              </View>

              {/* Approve / Reject — admin only, only when PENDING */}
              <RoleGate allowRoles={['ADMIN']}>
                {isPending && (
                  <View className="mt-2 flex-row gap-x-2">
                    <Pressable
                      onPress={handleApprove}
                      disabled={
                        approveMutation.isPending || rejectMutation.isPending
                      }
                      className="size-8 items-center justify-center rounded-full bg-emerald-500 active:opacity-70"
                    >
                      <Check size={16} color="white" />
                    </Pressable>
                    <Pressable
                      onPress={() => setRejectModalVisible(true)}
                      disabled={
                        approveMutation.isPending || rejectMutation.isPending
                      }
                      className="size-8 items-center justify-center rounded-full bg-red-500 active:opacity-70"
                    >
                      <X size={16} color="white" />
                    </Pressable>
                  </View>
                )}
              </RoleGate>
            </View>
          </View>
        </Animated.View>
      </Pressable>
    </>
  );
}

export default PendingChequeItem;

