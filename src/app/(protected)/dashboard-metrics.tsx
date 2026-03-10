/* eslint-disable max-lines-per-function */
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import * as Print from 'expo-print';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Calendar, Download, Search } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import { useGetDashboardMetrics } from '@/api/accounts/use-get-dashboard';
import { Select, Text, View } from '@/components/ui';
import { formatAmount } from '@/lib';

export default function DashboardMetrics() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [singleDate, setSingleDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [showSingleDatePicker, setShowSingleDatePicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [filterPeriod, setFilterPeriod] = useState('all');

  const { data, isLoading } = useGetDashboardMetrics({
    variables: {
      metricType: params.metricType as string,
    },
  });

  // Filter data based on search query and date period
  const filteredData = useMemo(() => {
    if (!data) return [];

    let filtered = data.filter((item: any) => {
      const matchesSearch = searchQuery
        ? (item.description || '')
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        : true;
      return matchesSearch;
    });

    // Apply date filter
    if (filterPeriod === 'single-day') {
      const dayStart = dayjs(singleDate).startOf('day');
      const dayEnd = dayjs(singleDate).endOf('day');
      filtered = filtered.filter((item: any) => {
        const itemDate = dayjs(item.createdAt);
        return itemDate.isAfter(dayStart) && itemDate.isBefore(dayEnd);
      });
    } else if (filterPeriod === 'this-week') {
      const weekStart = dayjs().startOf('week');
      const weekEnd = dayjs().endOf('week');
      filtered = filtered.filter((item: any) => {
        const itemDate = dayjs(item.createdAt);
        return itemDate.isAfter(weekStart) && itemDate.isBefore(weekEnd);
      });
    } else if (filterPeriod === 'this-month') {
      const monthStart = dayjs().startOf('month');
      const monthEnd = dayjs().endOf('month');
      filtered = filtered.filter((item: any) => {
        const itemDate = dayjs(item.createdAt);
        return itemDate.isAfter(monthStart) && itemDate.isBefore(monthEnd);
      });
    } else if (filterPeriod === 'custom') {
      filtered = filtered.filter((item: any) => {
        const itemDate = dayjs(item.createdAt);
        return (
          itemDate.isAfter(dayjs(startDate).startOf('day')) &&
          itemDate.isBefore(dayjs(endDate).endOf('day'))
        );
      });
    }

    return filtered;
  }, [data, searchQuery, filterPeriod, startDate, endDate, singleDate]);

  // --- Calculations for the Summary Box ---
  const { totalEntries, totalGiven, totalGot, netBalance } = useMemo(() => {
    if (!filteredData)
      return { totalEntries: 0, totalGiven: 0, totalGot: 0, netBalance: 0 };

    let given = 0; // Debit (Red)
    let got = 0; // Credit (Green)

    filteredData.forEach((item: any) => {
      // Logic to determine if money is IN (Got) or OUT (Given)
      // Adjust this logic based on your actual API response type/category
      const isCredit =
        item.type === 'CREDIT' || item.type === 'IN' || item.amount > 0; // Example logic

      // Assuming API returns absolute amounts, or handle negative signs here
      const amt = Math.abs(item.amount);

      if (isCredit) {
        got += amt;
      } else {
        given += amt;
      }
    });

    return {
      totalEntries: filteredData.length,
      totalGiven: given,
      totalGot: got,
      netBalance: got - given, // Simple Net calculation
    };
  }, [filteredData]);

  const generatePDF = async () => {
    try {
      setIsGeneratingPDF(true);

      if (!filteredData || filteredData.length === 0) {
        Alert.alert('No Data', 'There are no transactions to export.');
        return;
      }

      // Generate table rows
      const tableRows = filteredData
        .map(
          (item: any) => `
          <tr>
            <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb;">
              <div style="font-weight: 500; color: #111827; margin-bottom: 4px;">
                ${item.description || 'Transaction'}
              </div>
              <div style="font-size: 12px; color: #6b7280;">
                ${dayjs(item.createdAt).format('DD MMM YY • hh:mm A')}
              </div>
            </td>
            <td style="padding: 12px 8px; text-align: right; border-bottom: 1px solid #e5e7eb; color: #dc2626; font-weight: 600;">
              ${item.type === 'DEBIT' || item.type === 'OUT' || (item.amount < 0 && item.type !== 'CREDIT') ? formatAmount(Math.abs(item.amount)) : ''}
            </td>
            <td style="padding: 12px 8px; text-align: right; border-bottom: 1px solid #e5e7eb; color: #15803d; font-weight: 600;">
              ${item.type === 'CREDIT' || item.type === 'IN' || (item.amount > 0 && item.type !== 'DEBIT') ? formatAmount(Math.abs(item.amount)) : ''}
            </td>
          </tr>
        `
        )
        .join('');

      // Determine date range text based on filter period
      let dateRangeText = '';
      if (filterPeriod === 'all') {
        dateRangeText = 'All Transactions';
      } else if (filterPeriod === 'single-day') {
        dateRangeText = dayjs(singleDate).format('DD MMM YYYY');
      } else if (filterPeriod === 'this-week') {
        dateRangeText = `This Week (${dayjs().startOf('week').format('DD MMM')} - ${dayjs().endOf('week').format('DD MMM YYYY')})`;
      } else if (filterPeriod === 'this-month') {
        dateRangeText = `This Month (${dayjs().format('MMMM YYYY')})`;
      } else if (filterPeriod === 'custom') {
        dateRangeText = `${dayjs(startDate).format('DD MMM YYYY')} - ${dayjs(endDate).format('DD MMM YYYY')}`;
      }

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                padding: 20px;
                color: #111827;
              }
              h1 {
                color: #0056D2;
                font-size: 24px;
                margin-bottom: 8px;
              }
              .date-range {
                color: #6b7280;
                font-size: 14px;
                margin-bottom: 20px;
              }
              .summary {
                background: #f3f4f6;
                padding: 16px;
                border-radius: 8px;
                margin-bottom: 20px;
              }
              .summary-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 8px;
                padding: 8px 0;
                border-bottom: 1px solid #e5e7eb;
              }
              .summary-row:last-child {
                border-bottom: none;
                font-weight: bold;
                font-size: 18px;
              }
              .summary-label {
                color: #6b7280;
                text-transform: uppercase;
                font-size: 12px;
              }
              .summary-value {
                font-weight: 600;
              }
              .debit { color: #dc2626; }
              .credit { color: #15803d; }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 20px;
                background: white;
              }
              th {
                background: #0056D2;
                color: white;
                padding: 12px 8px;
                text-align: left;
                font-weight: 600;
                font-size: 14px;
              }
              th:last-child, th:nth-child(2) {
                text-align: right;
              }
              .footer {
                margin-top: 30px;
                text-align: center;
                color: #6b7280;
                font-size: 12px;
              }
            </style>
          </head>
          <body>
            <h1>${params.title || (params.metricType as string)?.replaceAll('_', ' ')}</h1>
            <div class="date-range">
              ${dateRangeText}
            </div>
            
            <div class="summary">
              <div class="summary-row">
                <span class="summary-label">Total Entries</span>
                <span class="summary-value">${totalEntries}</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Total Given</span>
                <span class="summary-value debit">${formatAmount(totalGiven)}</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Total Received</span>
                <span class="summary-value credit">${formatAmount(totalGot)}</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Net Balance</span>
                <span class="summary-value ${netBalance >= 0 ? 'credit' : 'debit'}">
                  ${formatAmount(Math.abs(netBalance))} ${netBalance >= 0 ? 'Credit' : 'Debit'}
                </span>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Transaction Details</th>
                  <th>You Gave</th>
                  <th>You Got</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>

            <div class="footer">
              Generated on ${dayjs().format('DD MMM YYYY [at] hh:mm A')}
            </div>
          </body>
        </html>
      `;

      // Generate PDF
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false,
      });

      // Share PDF
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          UTI: '.pdf',
          mimeType: 'application/pdf',
        });
      } else {
        Alert.alert('Success', `PDF saved successfully at: ${uri}`, [
          { text: 'OK' },
        ]);
      }
    } catch (error) {
      console.error('PDF Generation Error:', error);
      Alert.alert('Error', 'Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const listHeader = useMemo(
    () => (
      <>
        {/* Filters Section */}
        <View className="bg-[#0056D2] px-4 pb-4 pt-2">
          {/* Date Row */}
          <View className="mb-3 flex-row gap-x-3">
            <Pressable
              onPress={() => setShowStartPicker(true)}
              className="flex-1 flex-row items-center justify-center rounded bg-white px-3 py-2.5"
            >
              <Calendar size={16} color="#4B5563" className="mr-2" />
              <Text className="text-sm font-semibold uppercase text-[#0056D2]">
                {startDate
                  ? dayjs(startDate).format('DD MMM YY')
                  : 'START DATE'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowEndPicker(true)}
              className="flex-1 flex-row items-center justify-center rounded bg-white px-3 py-2.5"
            >
              <Calendar size={16} color="#4B5563" className="mr-2" />
              <Text className="text-sm font-semibold uppercase text-[#0056D2]">
                {endDate ? dayjs(endDate).format('DD MMM YY') : 'END DATE'}
              </Text>
            </Pressable>
          </View>

          {/* Search Row */}
          <View className="flex-row">
            <View className="h-12 flex-1 flex-row items-center rounded rounded-r-none bg-white px-3">
              <Search size={18} color="#0056D2" />
              <TextInput
                placeholder="Search Entries"
                className="ml-2 flex-1 text-base text-gray-900"
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#9CA3AF"
              />
            </View>
            <View className="h-12 w-32">
              <Select
                value={filterPeriod}
                onSelect={(v) => {
                  const value = v.toString();
                  setFilterPeriod(value);
                  if (value === 'single-day') {
                    setShowSingleDatePicker(true);
                  }
                }}
                className="size-full h-12 rounded rounded-l-none border-none bg-[#E3F2FD] px-3"
                placeholder={filterPeriod.replaceAll('-', ' ')}
                options={[
                  {
                    label: 'All',
                    value: 'all',
                  },
                  {
                    label: 'Single Day',
                    value: 'single-day',
                  },
                  {
                    label: 'This Week',
                    value: 'this-week',
                  },
                  {
                    label: 'This Month',
                    value: 'this-month',
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Summary Stats Block */}
        <View className="border-b border-gray-200 bg-white">
          <View className="flex-row items-center justify-between border-b border-gray-100 px-4 py-3">
            <Text className="text-lg font-bold text-gray-900">Net Balance</Text>
            <Text
              className={`text-lg font-bold ${netBalance >= 0 ? 'text-green-700' : 'text-red-600'}`}
            >
              {formatAmount(Math.abs(netBalance))}{' '}
              {/* {netBalance >= 0 ? 'Credit' : 'Debit'} */}
            </Text>
          </View>

          <View className="flex-row py-2">
            <View className="float-right flex-1 items-center border-r border-gray-100 px-2">
              <Text className="mb-0.5 text-xs font-medium uppercase text-gray-400">
                Total
              </Text>
              <Text className="text-base font-bold text-gray-800">
                {totalEntries} Entries
              </Text>
            </View>
            {/* <View className="flex-1 items-center border-r border-gray-100 bg-red-50/30 px-2">
              <Text className="mb-0.5 text-xs font-medium uppercase text-gray-400">
                You Gave
              </Text>
              <Text className="text-base font-bold text-red-600">
                {formatAmount(totalGiven)}
              </Text>
            </View>
            <View className="flex-1 items-center bg-green-50/30 px-2">
              <Text className="mb-0.5 text-xs font-medium uppercase text-gray-400">
                You Got
              </Text>
              <Text className="text-base font-bold text-green-700">
                {formatAmount(totalGot)}
              </Text>
            </View> */}
          </View>
        </View>
      </>
    ),
    [startDate, endDate, searchQuery, filterPeriod, netBalance, totalEntries]
  );

  const renderItem = ({ item }: { item: any }) => {
    // Determine visuals based on Credit vs Debit
    // Adjust 'isCredit' logic to match your backend data
    const isCredit =
      item.type === 'CREDIT' ||
      item.type === 'IN' ||
      (item.amount > 0 && item.type !== 'DEBIT');

    return (
      <View className="flex-row border-b border-gray-100 bg-white px-4 py-3">
        {/* Left Side: Name & Date */}
        <View className="flex-1 pr-2">
          <Text
            className="mb-1 text-base font-medium text-gray-900"
            numberOfLines={1}
          >
            {item.description || 'Transaction'}
          </Text>
          <Text className="text-xs text-gray-500">
            {dayjs(item.createdAt).format('DD MMM YY • hh:mm A')}
          </Text>
        </View>

        {/* Right Side: Columns for Given (Red) / Got (Green) */}
        <View className="w-[180px] flex-row">
          {/* You Gave Column */}
          <View className="flex-1 items-end justify-center bg-red-50/10">
            {!isCredit && (
              <Text className="text-sm font-bold text-red-600">
                {formatAmount(item.amount)}
              </Text>
            )}
          </View>

          {/* You Got Column */}
          <View className="flex-1 items-end justify-center bg-green-50/10 pl-2">
            {isCredit && (
              <Text className="text-sm font-bold text-green-700">
                {formatAmount(item.amount)}
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar style="dark" />
      {/* Navbar */}
      <View className="ios:pt-14 android:pt-6 flex-row items-center bg-[#0056D2] px-4 pb-2">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <ArrowLeft color="white" size={24} />
        </TouchableOpacity>
        <Text className="text-xl font-semibold capitalize text-white">
          {params.title || (params.metricType as string)?.replaceAll('_', ' ')}
        </Text>
      </View>

      {/* Date Pickers (Hidden Logic) */}
      {showStartPicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          onChange={(e, date) => {
            setShowStartPicker(false);
            if (date) {
              setStartDate(date);
              setFilterPeriod('custom');
            }
          }}
        />
      )}
      {showEndPicker && (
        <DateTimePicker
          value={endDate}
          mode="date"
          onChange={(e, date) => {
            setShowEndPicker(false);
            if (date) {
              setEndDate(date);
              setFilterPeriod('custom');
            }
          }}
        />
      )}
      {showSingleDatePicker && (
        <DateTimePicker
          value={singleDate}
          mode="date"
          onChange={(e, date) => {
            setShowSingleDatePicker(false);
            if (date) setSingleDate(date);
          }}
        />
      )}

      {/* Main List */}
      <FlatList
        data={filteredData || []}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        contentContainerClassName="pb-24" // Space for bottom button
        stickyHeaderIndices={[0]} // Optional: Keeps summary visible
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          !isLoading ? (
            <View className="items-center p-8">
              <Text className="text-gray-500">No transactions found</Text>
            </View>
          ) : null
        }
      />

      {/* Bottom Floating Button */}
      <View className="absolute inset-x-4 bottom-6">
        <TouchableOpacity
          onPress={generatePDF}
          disabled={
            isGeneratingPDF || !filteredData || filteredData.length === 0
          }
          className={`flex-row items-center justify-center rounded-lg py-3.5 shadow-lg ${
            isGeneratingPDF || !filteredData || filteredData.length === 0
              ? 'bg-gray-400'
              : 'bg-[#0056D2]'
          }`}
        >
          {isGeneratingPDF ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Download size={20} color="white" className="mr-2" />
          )}
          <Text className="text-base font-bold uppercase tracking-wide text-white">
            {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
