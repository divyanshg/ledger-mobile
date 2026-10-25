/* eslint-disable max-lines-per-function */
import { format } from 'date-fns';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle,
  ChevronLeft,
  CreditCard,
  Edit2,
  FileText,
  MoreVertical,
  Receipt,
  Share2,
  ShieldCheck,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { toast } from 'sonner-native';

import {
  type LedgerEntry,
  useApproveTxn,
  useGetEntry,
  useMoveToFinal,
} from '@/api/ledger';
import ChangeHistory from '@/components/entry-details/change-history';
import EntryNotes from '@/components/entry-details/notes';
import { BaseView, Button, Text, View } from '@/components/ui';
import { usePullToRefresh } from '@/lib/hooks';
import { useRoles } from '@/lib/providers/roles-provider';
import { formatAmount } from '@/lib/utils';

function EntryDetails() {
  const router = useRouter();
  const params = useLocalSearchParams<{ entry: string }>();
  const initialEntry = JSON.parse(params.entry) as unknown as LedgerEntry;
  const { activeRole } = useRoles();
  const isAdmin = activeRole === 'ADMIN' || activeRole === 'STAFF';
  const canEdit = activeRole === 'ADMIN';

  const {
    data: entryData,
    refetch,
    isLoading,
  } = useGetEntry({
    variables: { accountId: initialEntry.accountId, txnId: initialEntry.id },
  });

  const { mutateAsync: moveToFinal, isPending: isMoving } = useMoveToFinal();

  const entry = entryData || initialEntry;
  const isCredit = Number(entry.credit) > 0;
  const [activeTab, setActiveTab] = useState('history');

  const approveMutation = useApproveTxn();

  const handleApprove = useCallback(() => {
    approveMutation.mutate({
      txnId: entry.id,
      accountId: entry.accountId,
    });
  }, [approveMutation, entry.id, entry.accountId]);

  const { isRefreshing, onRefresh } = usePullToRefresh(refetch);

  const shareToWhatsApp = useCallback(async () => {
    const amount = formatAmount(entry.credit || entry.debit, 'currency', 0);
    const type = isCredit ? 'Credit' : 'Debit';
    const date = format(
      new Date(entry.transactionDate ?? entry.createdAt),
      'dd MMM yyyy, hh:mm a'
    );
    const balance = formatAmount(initialEntry.balance, 'currency');
    const status = entry.isApproved ? 'Approved' : 'Pending Approval';

    const message =
      `*Transaction Details*\n\n` +
      `💰 ${type}: ${amount}\n` +
      `📅 Date: ${date}\n` +
      `💳 Balance: ${balance}\n` +
      `✅ Status: ${status}\n` +
      `🧾 Bill Type: ${entry.billType || 'FINAL'}\n` +
      `💵 Payment Mode: ${entry.paymentMode || 'CASH'}\n` +
      (entry.description ? `📝 Description: ${entry.description}\n` : '');

    // Use wa.me universal link — works on both iOS and Android without
    // LSApplicationQueriesSchemes restrictions on iOS 9+.
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', 'Failed to open WhatsApp. Please try again.', [
        { text: 'OK' },
      ]);
    }
  }, [entry, isCredit, initialEntry.balance]);

  const handleMoveToFinal = async () => {
    toast.promise(
      moveToFinal({ txnId: entry.id, accountId: entry.accountId }),
      {
        success: () => 'Transaction moved to final',
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to move to final',
        loading: 'Moving to final...',
      }
    );
  };

  if (isLoading) {
    return (
      <BaseView className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
      </BaseView>
    );
  }

  return (
    <BaseView className="bg-white dark:bg-zinc-950">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 px-0">
        <Pressable onPress={() => router.back()}>
          <ChevronLeft size={28} color="#1f2937" />
        </Pressable>
        <Text className="text-xl font-bold text-gray-800">
          Transaction Details
        </Text>
        <Pressable>
          <MoreVertical size={24} color="#fff" />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
          }
        >
          {/* Main Card */}
          <View
            className={`m-4 mx-0 overflow-hidden rounded-[12px] p-6 shadow-lg ${isCredit === isAdmin ? 'bg-[#10b981]' : 'bg-red-500'}`}
          >
            <View className="flex-row items-start justify-between">
              <View className="rounded-full bg-white/20 px-4 py-1.5">
                <Text className="text-[10px] font-bold uppercase tracking-wider text-white">
                  {entry.isApproved ? 'Approved' : 'Pending Approval'}
                </Text>
              </View>
              <Pressable
                className="rounded-full bg-white/20 p-3"
                onPress={shareToWhatsApp}
              >
                <Share2 size={20} color="white" />
              </Pressable>
            </View>

            <Text className="mt-4 text-5xl font-bold text-white">
              {formatAmount(entry.credit || entry.debit, 'currency', 0)}
            </Text>

            <View className="mt-4 flex-row items-center">
              <Text className="text-sm font-medium text-white/90">
                📅{' '}
                {format(
                  new Date(entry.transactionDate ?? entry.createdAt),
                  'dd MMM yyyy, hh:mm a'
                )}
              </Text>
            </View>
            <View className="mt-4 flex-row items-center self-start rounded bg-white/20 px-4 py-1.5">
              <Text className="text-sm font-medium text-white/90">
                Balance: {formatAmount(initialEntry.balance, 'currency')}
              </Text>
            </View>
          </View>

          {/* Details Section */}
          <View className="px-0">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-xs font-bold uppercase tracking-widest text-gray-500">
                Details
              </Text>
              {canEdit ? (
                <View className="flex flex-row items-center gap-x-2">
                  <Link
                    href={{
                      pathname: `/entries/[entry]/edit`,
                      params: { entry: JSON.stringify(entry) },
                    }}
                    asChild
                  >
                    <Button className="h-14 rounded-2xl bg-brand-blue">
                      <Edit2 size={14} color="#fff" />
                      <Text className="ml-2 text-sm font-bold text-[#fff]">
                        Edit
                      </Text>
                    </Button>
                  </Link>
                  {/* Move to Final — ADMIN only, only when not already FINAL */}
                  {entry.billType !== 'FINAL' && (
                    <View>
                      <Button
                        label="Move to Final"
                        className="h-14 rounded-2xl bg-brand-blue"
                        textClassName="font-bold text-lg text-white"
                        onPress={handleMoveToFinal}
                        loading={isMoving}
                        disabled={isMoving}
                      />
                    </View>
                  )}
                </View>
              ) : !entry.isApproved && activeRole === 'USER' ? (
                <Button
                  onPress={handleApprove}
                  disabled={approveMutation.isPending}
                  className="h-14 flex-row items-center rounded-2xl bg-brand-blue"
                >
                  <CheckCircle size={14} color="#fff" />
                  <Text className="ml-2 text-sm font-bold text-[#fff]">
                    {approveMutation.isPending ? 'Approving...' : 'Approve'}
                  </Text>
                </Button>
              ) : null}
            </View>

            {/* Info Rows */}
            <View className="gap-y-2">
              <DetailRow>
                <DetailRow.Icon>
                  <Receipt size={20} color="#a855f7" />
                </DetailRow.Icon>
                <DetailRow.Label>Bill Type</DetailRow.Label>
                <DetailRow.Value color="text-purple-600">
                  {entry.billType || 'FINAL'}
                </DetailRow.Value>
              </DetailRow>

              <DetailRow>
                <DetailRow.Icon>
                  <CreditCard size={20} color="#f97316" />
                </DetailRow.Icon>
                <DetailRow.Label>Payment Mode</DetailRow.Label>
                <DetailRow.Value color="text-orange-600">
                  {entry.paymentMode || 'CASH'}
                </DetailRow.Value>
              </DetailRow>

              <DetailRow>
                <DetailRow.Icon>
                  <ShieldCheck size={20} color="#10b981" />
                </DetailRow.Icon>
                <DetailRow.Label>Status</DetailRow.Label>
                <View className="flex-row items-center rounded-full bg-[#ecfdf5] px-3 py-1">
                  <View className="mr-1.5 size-2 rounded-full bg-[#10b981]" />
                  <Text className="text-xs font-extrabold text-[#10b981]">
                    FINALIZED
                  </Text>
                </View>
              </DetailRow>

              <DetailRow column>
                <View className="mb-2 flex-row items-center">
                  <DetailRow.Icon>
                    <FileText size={20} color="#3b82f6" />
                  </DetailRow.Icon>
                  <DetailRow.Label>Description</DetailRow.Label>
                </View>
                <DetailRow.Value color="text-blue-600">
                  {entry.description || 'Test'}
                </DetailRow.Value>
              </DetailRow>
            </View>
          </View>

          {/* Tabs */}
          <View className="mt-8 flex-row border-b border-gray-100 px-0">
            {['History', 'Notes'].map((tab) => (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab.toLowerCase())}
                className={`mr-8 pb-3 ${activeTab === tab.toLowerCase() ? 'border-b-4 border-[#f97316]' : ''}`}
              >
                <Text
                  className={`text-lg font-bold ${activeTab === tab.toLowerCase() ? 'text-gray-900' : 'text-gray-400'}`}
                >
                  {tab}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Dynamic Content */}
          <View className="p-5 px-0">
            {activeTab === 'history' ? (
              <ChangeHistory history={entry.history} />
            ) : (
              <EntryNotes
                notes={entry.notes}
                accountId={entry.accountId}
                txnId={entry.id}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </BaseView>
  );
}

// Compound Component
const DetailRow = ({
  children,
  column = false,
}: {
  children: React.ReactNode;
  column?: boolean;
}) => (
  <View
    className={`rounded-2xl bg-[#f8fafc] p-2 ${column ? '' : 'flex-row items-center'
      }`}
  >
    {children}
  </View>
);

DetailRow.Icon = ({ children }: { children: React.ReactNode }) => (
  <View className="mr-4 rounded-lg bg-white p-2 shadow-sm">{children}</View>
);

DetailRow.Label = ({ children }: { children: React.ReactNode }) => (
  <Text className="flex-1 text-sm font-semibold text-gray-500">{children}</Text>
);

DetailRow.Value = ({
  children,
  color = 'text-gray-800',
}: {
  children: React.ReactNode;
  color?: string;
}) => <Text className={`text-base font-bold ${color}`}>{children}</Text>;

const NavIcon = ({ label, active }: any) => (
  <View className="items-center">
    <View
      className={`size-6 rounded bg-gray-200 ${active ? 'bg-orange-100' : ''}`}
    />
    <Text
      className={`mt-1 text-[10px] font-bold ${active ? 'text-orange-600' : 'text-gray-400'}`}
    >
      {label}
    </Text>
  </View>
);

export default EntryDetails;
