/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { skipToken } from '@tanstack/react-query';
import { differenceInDays, differenceInMonths, format } from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Calendar,
  CheckCircle,
  ChevronLeft,
  Edit3,
  FastForward,
  IndianRupee,
  Layers,
  Lock,
  TrendingUp,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import { usePullToRefresh } from '@/lib/hooks';

import {
  type InterestConfiguration,
  type InterestEntry,
  useGetEntriesWithPayments,
  useGetInterestConfigs,
  useMarkInterestEntryPaid,
} from '@/api/interest';
import {
  AdvancePaymentForm,
  BulkPaymentModal,
  CompleteConfigModal,
  InterestPaymentForm,
  PrincipalPaymentForm,
  UpdateInterestAmountForm,
} from '@/components/interest';
import RoleGate from '@/components/role-gate';
import { Button, EmptyList, Text } from '@/components/ui';
import { LoadingScreen } from '@/components/ui/loading-state';
import { Modal, useModal } from '@/components/ui/modal';
import { NotFoundState } from '@/components/ui/not-found-state';
import { formatAmount } from '@/lib';

function computeTotalTillDate(config: InterestConfiguration): {
  totalInterest: number;
  total: number;
} {
  const start = new Date(config.startDate);
  const end = config.completedAt
    ? new Date(config.completedAt)
    : config.endDate
      ? new Date(config.endDate)
      : new Date();

  const periods =
    config.frequency === 'DAILY'
      ? Math.max(0, differenceInDays(end, start))
      : Math.max(0, differenceInMonths(end, start));

  const totalInterest = config.interestRate * periods;
  return {
    totalInterest,
    total: Number(config.principalAmount as any) + totalInterest,
  };
}

interface InterestConfigHeaderProps {
  config: InterestConfiguration;
}

function InterestConfigHeader({ config }: InterestConfigHeaderProps) {
  const router = useRouter();
  const isCompleted = !!config.completedAt;
  const { totalInterest, total } = computeTotalTillDate(config);

  return (
    <View className="ios:pt-[56px] android:pt-[40px] shrink-0 bg-brand-blue px-[16px] pb-3">
      {/* Back button */}
      <Pressable
        onPress={() => router.back()}
        className="mb-3 flex flex-row items-center"
      >
        <ChevronLeft size={24} color="white" />
        <Text className="ml-1 text-base font-semibold text-white">Back</Text>
      </Pressable>

      {/* Config Card */}
      <View className="mb-2 rounded-xl border border-blue-300/30 bg-white p-4 shadow-sm">
        {/* Header */}
        <View className="mb-3 flex flex-row items-center justify-between">
          <View className="flex flex-1 flex-row items-center gap-2">
            <View
              className={`rounded-full p-2 ${config.completedAt ? 'bg-gray-400' : 'bg-emerald-500'}`}
            >
              {config.completedAt ? (
                <Lock size={20} color="#fff" />
              ) : (
                <TrendingUp size={20} color="#fff" />
              )}
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-black">
                {config.frequency === 'DAILY' ? 'Daily' : 'Monthly'} Interest
              </Text>
              <Text className="text-xs text-blue-600">
                {config.completedAt ? (
                  <Text className="text-gray-500">● Completed</Text>
                ) : config.isActive ? (
                  <Text className="text-emerald-600">● Active</Text>
                ) : (
                  <Text className="text-gray-400">● Inactive</Text>
                )}
              </Text>
            </View>
          </View>
          <View className="items-end">
            <Text className="text-lg font-bold text-black">
              {formatAmount(config.interestRate, 'currency', 0)}
            </Text>
            <Text className="text-xs text-blue-600">
              per {config.frequency.toLowerCase()}
            </Text>
          </View>
        </View>

        {/* Details */}
        <View className="space-y-2 border-t border-white/20 pt-3">
          <View className="mb-1 flex flex-row items-center justify-between rounded-lg bg-blue-50 px-3 py-2">
            <Text className="text-sm font-semibold text-blue-700">
              Total ({isCompleted ? 'final' : 'till date'}):
            </Text>
            <Text className="text-sm font-bold text-blue-700">
              {formatAmount(total, 'currency', 0)}
            </Text>
          </View>
          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-blue-600">
              Principal Amount:
            </Text>
            <Text className="text-sm font-semibold text-black">
              {formatAmount(config.principalAmount, 'currency', 0)}
            </Text>
          </View>
          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-blue-600">
              Interest ({isCompleted ? 'total' : 'till date'}):
            </Text>
            <Text className="text-sm font-semibold text-emerald-600">
              +{formatAmount(totalInterest, 'currency', 0)}
            </Text>
          </View>
          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-blue-600">
              Start Date:
            </Text>
            <Text className="text-sm text-black">
              {format(new Date(config.startDate), 'dd MMM yyyy')}
            </Text>
          </View>
          {config.endDate && (
            <View className="flex flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-blue-600">
                End Date:
              </Text>
              <Text className="text-sm text-black">
                {format(new Date(config.endDate), 'dd MMM yyyy')}
              </Text>
            </View>
          )}
          {config.description && (
            <View className="mt-2">
              <Text className="text-xs text-blue-500">
                {config.description}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

interface InterestEntryItemProps {
  entry: InterestEntry;
  accountId: string;
  configId: string;
  onRecordPayment: (entry: InterestEntry) => void;
  onRefetch: () => void;
}

function InterestEntryItem({
  entry,
  accountId,
  configId,
  onRecordPayment,
  onRefetch,
}: InterestEntryItemProps) {
  const { mutateAsync: markAsPaid, isPending } = useMarkInterestEntryPaid();

  const totalPaid = entry.totalPaid ?? 0;
  const remainingAmount = entry.remainingAmount ?? entry.amount - totalPaid;
  const isPartiallyPaid = totalPaid > 0 && remainingAmount > 0;

  const handleMarkAsPaid = async () => {
    try {
      await toast.promise(markAsPaid({ entryId: entry.id, accountId }), {
        success: () => 'Interest entry marked as paid',
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to mark entry as paid',
        loading: 'Marking as paid...',
      });
      onRefetch();
    } catch (error) {
      // Error already handled by toast
    }
  };

  return (
    <View className="border-b border-gray-100 bg-white px-4 py-3">
      <View className="flex flex-row items-center justify-between">
        <View className="flex-1">
          <View className="flex flex-row items-center gap-2">
            <Calendar size={16} color="#6b7280" />
            <Text className="text-sm text-gray-900">
              {format(new Date(entry.periodStart), 'dd MMM')} -{' '}
              {format(new Date(entry.periodEnd), 'dd MMM yyyy')}
            </Text>
          </View>
          <Text className="mt-1 text-xs text-gray-500">
            Calculated on{' '}
            {format(new Date(entry.calculatedAt), 'dd MMM yyyy, hh:mm a')}
          </Text>
          <View className="mt-1 flex flex-row flex-wrap items-center gap-2">
            {entry.isPosted && (
              <Text className="text-xs text-emerald-600">
                ✓ Posted to ledger
              </Text>
            )}
            {entry.isPaid && (
              <View className="flex flex-row items-center gap-1">
                <CheckCircle size={12} color="#10b981" />
                <Text className="text-xs text-emerald-600">
                  Fully Paid{' '}
                  {entry.paidAt &&
                    `on ${format(new Date(entry.paidAt), 'dd MMM yyyy')}`}
                </Text>
              </View>
            )}
            {isPartiallyPaid && (
              <View className="flex flex-row items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5">
                <Text className="text-xs font-medium text-amber-700">
                  Partial: {formatAmount(totalPaid, 'currency', 0)} paid
                </Text>
              </View>
            )}
          </View>
        </View>
        <View className="items-end">
          <Text className="text-base font-bold text-blue-600">
            {formatAmount(entry.amount, 'currency', 0)}
          </Text>
          {remainingAmount > 0 && remainingAmount < entry.amount && (
            <Text className="text-xs text-orange-600">
              Due: {formatAmount(remainingAmount, 'currency', 0)}
            </Text>
          )}
        </View>
      </View>

      {/* Payment Actions - Only for entries with remaining balance and ADMIN */}
      {remainingAmount > 0 && !entry.isPaid && (
        <RoleGate allowRoles={['ADMIN']}>
          <View className="mt-3 flex flex-row gap-2 border-t border-gray-100 pt-3">
            <Button
              label="Receive Payment"
              onPress={() => onRecordPayment(entry)}
              className="h-10 flex-1 bg-blue-600"
              textClassName="text-sm font-semibold"
            />
            <Button
              label="Mark Paid"
              onPress={handleMarkAsPaid}
              disabled={isPending}
              className="h-10 flex-1 bg-emerald-600"
              textClassName="text-sm font-semibold"
            />
          </View>
        </RoleGate>
      )}
    </View>
  );
}

function InterestConfigurationDetailsPage() {
  const { id: accountId, configId } = useLocalSearchParams<{
    id: string;
    configId: string;
  }>();

  const [selectedEntry, setSelectedEntry] = useState<InterestEntry | null>(
    null
  );

  // Modals
  const interestPaymentModal = useModal();
  const principalPaymentModal = useModal();
  const updateInterestAmountModal = useModal();
  const advancePaymentModal = useModal();
  const bulkPaymentModal = useModal();
  const completeConfigModal = useModal();

  const {
    data: configsData,
    isLoading: isLoadingConfig,
    refetch: refetchConfigs,
  } = useGetInterestConfigs({
    variables: accountId ? { accountId } : skipToken,
  });

  const {
    data: entriesData,
    isLoading: isLoadingEntries,
    refetch: refetchEntries,
  } = useGetEntriesWithPayments({
    variables:
      accountId && configId
        ? {
          accountId,
          configId,
        }
        : skipToken,
  });

  const isLoading = isLoadingConfig || isLoadingEntries;

  const { isRefreshing, onRefresh } = usePullToRefresh(refetchConfigs, refetchEntries);

  const refetch = () => {
    refetchConfigs();
    refetchEntries();
  };

  const handleRecordPayment = (entry: InterestEntry) => {
    setSelectedEntry(entry);
    interestPaymentModal.present();
  };

  const handlePaymentSuccess = () => {
    interestPaymentModal.dismiss();
    principalPaymentModal.dismiss();
    updateInterestAmountModal.dismiss();
    advancePaymentModal.dismiss();
    bulkPaymentModal.dismiss();
    completeConfigModal.dismiss();
    setSelectedEntry(null);
    refetch();
  };

  if (isLoading) {
    return <LoadingScreen message="Loading interest data..." />;
  }

  const configs = configsData?.data ?? [];
  const config = configs.find((c) => c.id === configId);

  if (!config) {
    return <NotFoundState message="Interest configuration not found!" />;
  }

  const entries = entriesData ?? [];

  // Calculate totals
  const totalAmount = entries.reduce(
    (sum, entry) => sum + (Number(entry.amount) || 0),
    0
  );
  const totalPaid = entries.reduce(
    (sum, entry) => sum + (Number(entry.totalPaid) || 0),
    0
  );
  const totalUnpaid = totalAmount - totalPaid;

  const renderListHeader = () => (
    <View className="border-b border-gray-200 bg-white px-4 py-3">
      {/* Summary Row */}
      <View className="flex flex-row items-center justify-between">
        <View>
          <Text className="text-base font-semibold text-gray-900">
            Interest Entries
          </Text>
          <Text className="text-xs text-gray-500">
            {entries.length} entr{entries.length !== 1 ? 'ies' : 'y'}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-xs text-gray-500">TOTAL INTEREST</Text>
          <Text className="text-lg font-bold text-blue-600">
            {formatAmount(totalAmount, 'currency', 0)}
          </Text>
          {totalPaid > 0 && (
            <View className="flex flex-row items-center gap-1">
              <Text className="text-xs text-green-600">
                Paid: {formatAmount(totalPaid, 'currency', 0)}
              </Text>
              {totalUnpaid > 0 && (
                <Text className="text-xs text-orange-600">
                  | Due: {formatAmount(totalUnpaid, 'currency', 0)}
                </Text>
              )}
            </View>
          )}
        </View>
      </View>

      {/* Action Buttons - Only show if not completed */}
      {!config.completedAt && (
        <RoleGate allowRoles={['ADMIN']}>
          <View className="mt-3 border-t border-gray-100 pt-3">
            {/* First Row */}
            <View className="flex flex-row gap-2">
              <Pressable
                onPress={() => bulkPaymentModal.present()}
                className="flex flex-1 flex-row items-center justify-center gap-1 rounded-lg bg-blue-100 px-3 py-2"
              >
                <Layers size={16} color="#2563eb" />
                <Text className="text-sm font-medium text-blue-700">
                  Bulk Pay Interest
                </Text>
              </Pressable>
              <Pressable
                onPress={() => principalPaymentModal.present()}
                className="flex flex-1 flex-row items-center justify-center gap-1 rounded-lg bg-green-100 px-3 py-2"
              >
                <IndianRupee size={16} color="#16a34a" />
                <Text className="text-sm font-medium text-green-700">
                  Principal Payment
                </Text>
              </Pressable>
            </View>
            {/* Second Row */}
            <View className="mt-2 flex flex-row gap-2">
              <Pressable
                onPress={() => updateInterestAmountModal.present()}
                className="flex flex-1 flex-row items-center justify-center gap-1 rounded-lg bg-indigo-100 px-3 py-2"
              >
                <Edit3 size={16} color="#4f46e5" />
                <Text className="text-sm font-medium text-indigo-700">
                  Change Interest
                </Text>
              </Pressable>
              <Pressable
                onPress={() => advancePaymentModal.present()}
                className="flex flex-1 flex-row items-center justify-center gap-1 rounded-lg bg-purple-100 px-3 py-2"
              >
                <FastForward size={16} color="#9333ea" />
                <Text className="text-sm font-medium text-purple-700">
                  Advance Interest
                </Text>
              </Pressable>
            </View>
            {/* Third Row */}
            <View className="mt-2 flex flex-row gap-2">
              <Pressable
                onPress={() => completeConfigModal.present()}
                className="flex flex-1 flex-row items-center justify-center gap-1 rounded-lg bg-amber-100 px-3 py-2"
              >
                <Lock size={16} color="#d97706" />
                <Text className="text-sm font-medium text-amber-700">
                  Mark as Complete
                </Text>
              </Pressable>
            </View>
          </View>
        </RoleGate>
      )}

      {/* Completed Badge */}
      {config.completedAt && (
        <View className="mt-3 rounded-lg bg-gray-100 p-2">
          <Text className="text-center text-sm text-gray-600">
            Interest completed on{' '}
            {format(new Date(config.completedAt), 'dd MMM yyyy')}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View className="h-full flex-1">
      {/* Header - fixed height, doesn't grow */}
      <InterestConfigHeader config={config} />

      {/* Content area - takes all remaining space */}
      <View className="ios:pb-8 android:pb-4 min-h-0 flex-1 bg-brand-gray">
        <FlashList
          data={entries}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <InterestEntryItem
              entry={item}
              accountId={accountId}
              configId={configId}
              onRecordPayment={handleRecordPayment}
              onRefetch={refetch}
            />
          )}
          estimatedItemSize={100}
          ListHeaderComponent={renderListHeader}
          ListEmptyComponent={
            <EmptyList
              isLoading={false}
              message="No interest entries calculated yet for this configuration."
            />
          }
          showsVerticalScrollIndicator={false}
          refreshing={isRefreshing}
          onRefresh={onRefresh}
        />
      </View>

      {/* Interest Payment Modal */}
      <Modal
        ref={interestPaymentModal.ref}
        snapPoints={['70%']}
        title="Interest Payment"
      >
        {selectedEntry && (
          <InterestPaymentForm
            entry={selectedEntry}
            accountId={accountId}
            configId={configId}
            onSuccess={handlePaymentSuccess}
          />
        )}
      </Modal>

      {/* Principal Payment Modal */}
      <Modal
        ref={principalPaymentModal.ref}
        snapPoints={['70%']}
        title="Record Principal Payment"
      >
        <PrincipalPaymentForm
          config={config}
          onSuccess={handlePaymentSuccess}
        />
      </Modal>

      {/* Update Interest Amount Modal */}
      <Modal
        ref={updateInterestAmountModal.ref}
        snapPoints={['60%']}
        title="Update Interest Amount"
      >
        <UpdateInterestAmountForm
          config={config}
          onSuccess={handlePaymentSuccess}
        />
      </Modal>

      {/* Advance Payment Modal */}
      <Modal
        ref={advancePaymentModal.ref}
        snapPoints={['75%']}
        title="Record Advance Payment"
      >
        <AdvancePaymentForm config={config} onSuccess={handlePaymentSuccess} />
      </Modal>

      {/* Bulk Payment Modal */}
      <Modal
        ref={bulkPaymentModal.ref}
        snapPoints={['85%']}
        title="Bulk Interest Payment"
      >
        <BulkPaymentModal
          entries={entries}
          accountId={accountId}
          configId={configId}
          onSuccess={handlePaymentSuccess}
        />
      </Modal>

      {/* Complete Config Modal */}
      <Modal
        ref={completeConfigModal.ref}
        snapPoints={['80%']}
        title="Complete Interest"
      >
        <CompleteConfigModal
          config={config}
          entries={entries}
          onSuccess={handlePaymentSuccess}
        />
      </Modal>
    </View>
  );
}

export default InterestConfigurationDetailsPage;
