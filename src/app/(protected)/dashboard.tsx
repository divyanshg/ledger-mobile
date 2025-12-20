/* eslint-disable max-lines-per-function */
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';

import { useGetDashboard } from '@/api/accounts/use-get-dashboard';
import { BaseView, Text, View } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import { formatAmount } from '@/lib';

function DashboardItem({
  title,
  value = 0,
  isLoading,
  format = false,
}: {
  title: string;
  value?: number;
  isLoading?: boolean;
  format?: boolean;
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const [isAnimating, setIsAnimating] = useState(false);
  const previousValueRef = useRef(value);

  useEffect(() => {
    // Don't animate while loading
    if (isLoading && format) {
      return;
    }

    // Check if value actually changed
    if (previousValueRef.current !== value) {
      setIsAnimating(true);
      const startValue = previousValueRef.current;
      const endValue = value;
      const duration = 1000; // 1 second animation
      const startTime = Date.now();
      const difference = endValue - startValue;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);

        const currentValue = Math.round(startValue + difference * easeOutQuart);
        setDisplayValue(currentValue);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setIsAnimating(false);
          previousValueRef.current = value;
        }
      };

      animate();
    }
  }, [value, isLoading, format]);

  return (
    <View className="shadow-xs w-[48%] rounded-lg border border-gray-200 bg-white p-4 drop-shadow-md">
      <Text className="text-lg font-semibold text-black">{title}</Text>
      <View className="py-4">
        <Text
          className={`text-4xl font-bold ${isAnimating ? 'text-brand-blue' : 'text-gray-900'}`}
        >
          {format ? formatAmount(value) : displayValue}
        </Text>
      </View>
    </View>
  );
}

export default function Dashboard() {
  const [from, setFrom] = useState<Date | undefined>(
    dayjs().startOf('month').toDate()
  );
  const [to, setTo] = useState<Date | undefined>(new Date());
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  const [cachedData, setCachedData] = useState<any>(null);

  const { data, isLoading, refetch } = useGetDashboard({
    variables: {
      from: from ? dayjs(from).format('YYYY-MM-DD') : undefined,
      to: to ? dayjs(to).format('YYYY-MM-DD') : undefined,
    },
  });

  // Update cached data only when loading is complete
  useEffect(() => {
    if (!isLoading && data) {
      setCachedData(data);
    }
  }, [isLoading, data]);

  const onChangeFrom = (_: any, selected?: Date) => {
    setShowFromPicker(false);
    if (selected) {
      setFrom(selected);
      refetch();
    }
  };

  const onChangeTo = (_: any, selected?: Date) => {
    setShowToPicker(false);
    if (selected) {
      setTo(selected);
      refetch();
    }
  };

  const displayData = cachedData || data;

  return (
    <BaseView scrollable>
      <ScreenHeader title="Dashboard" />

      {/* Date Range Selector */}
      <View className="mb-4 flex-row items-center justify-between">
        <View className="flex flex-col items-start justify-start gap-y-2">
          <Text>From</Text>
          <Text
            className="rounded-md border border-gray-300 bg-white px-4 py-2"
            onPress={() => setShowFromPicker(true)}
          >
            {from ? dayjs(from).format('MMM DD, YYYY') : 'Select date'}
          </Text>
          {showFromPicker && (
            <DateTimePicker
              value={from ?? new Date()}
              mode="date"
              display="default"
              onChange={onChangeFrom}
              maximumDate={to}
            />
          )}
        </View>
        <View className="flex flex-col items-start justify-start gap-y-2">
          <Text>To</Text>
          <Text
            className="rounded-md border border-gray-300 bg-white px-4 py-2"
            onPress={() => setShowToPicker(true)}
          >
            {to ? dayjs(to).format('MMM DD, YYYY') : 'Select date'}
          </Text>
          {showToPicker && (
            <DateTimePicker
              value={to ?? new Date()}
              mode="date"
              display="default"
              onChange={onChangeTo}
              minimumDate={from}
              maximumDate={new Date()}
            />
          )}
        </View>
      </View>

      {/* Dashboard Grid */}
      <View className="mb-8 flex-1 flex-row flex-wrap justify-between gap-2">
        <DashboardItem
          title="Total payments"
          value={displayData?.totalPayments.count}
          isLoading={isLoading}
        />
        <DashboardItem
          title="Total purchases"
          value={displayData?.totalPurchases.count}
          isLoading={isLoading}
        />
        <DashboardItem
          title="Total payments (amount)"
          value={displayData?.totalPayments.amount}
          isLoading={isLoading}
          format={true}
        />
        <DashboardItem
          title="Total purchases (amount)"
          value={displayData?.totalPurchases.amount}
          isLoading={isLoading}
          format={true}
        />
        <DashboardItem
          title="Pending entries"
          value={displayData?.pendingEntries}
          isLoading={isLoading}
        />
        <DashboardItem
          title="Completed entries"
          value={displayData?.completedEntries}
          isLoading={isLoading}
        />
        <DashboardItem
          title="GST entries"
          value={displayData?.gstEntries}
          isLoading={isLoading}
        />
        <DashboardItem
          title="NON GST entries"
          value={displayData?.nonGstEntries}
          isLoading={isLoading}
        />
        <DashboardItem
          title="Final entries"
          value={displayData?.finalEntries}
          isLoading={isLoading}
        />
        <DashboardItem
          title="Pending Cheques"
          value={displayData?.pendingCheques}
          isLoading={isLoading}
        />
      </View>
      <View className="py-12"></View>
    </BaseView>
  );
}
