/* eslint-disable max-lines-per-function */
import { useRouter } from 'expo-router';
import {
  Banknote,
  BookOpen,
  CheckCircle,
  ChevronRight,
  Clock,
  FileBarChart,
  FileText,
  Lock,
  Receipt,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, TouchableOpacity } from 'react-native';

import { Text, View } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

// --- Types & Data Configuration ---
// These tabs match the visual style of the image, but organize your specific metrics
type ReportCategory = 'All' | 'Bills' | 'Entries' | 'GST';

interface ReportItemDef {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  category: ReportCategory;
  metricKey: string; // The original key for the API/Drilldown
  color: 'green' | 'red' | 'blue';
}

// Mapped your original dashboard items to this new list structure
const REPORT_DATA: ReportItemDef[] = [
  // --- Bills Category ---
  {
    id: 'bill-1',
    title: 'Total credits',
    subtitle: 'The total number of credit transactions recorded.',
    icon: Receipt,
    category: 'Bills',
    metricKey: 'TOTAL_PURCHASES',
    color: 'blue',
  },
  {
    id: 'bill-2',
    title: 'Total credits (amount)',
    subtitle: 'The total monetary value of all credit transactions.',
    icon: Banknote,
    category: 'Bills',
    metricKey: 'TOTAL_PURCHASES', // Note: Same key, formatted differently in detail view
    color: 'red',
  },
  {
    id: 'bill-3',
    title: 'Total debits (amount)',
    subtitle: 'The total monetary value of all debit transactions.',
    icon: Banknote,
    category: 'Bills',
    metricKey: 'TOTAL_PAYMENTS',
    color: 'green',
  },
  {
    id: 'bill-4',
    title: 'Pending Cheques',
    subtitle: 'Cheque payments issued but not yet cleared.',
    icon: FileText,
    category: 'Bills',
    metricKey: 'PENDING_CHEQUES',
    color: 'red',
  },

  // --- Entries Category ---
  {
    id: 'entry-1',
    title: 'Pending entries',
    subtitle: 'Entries awaiting approval or completion.',
    icon: Clock,
    category: 'Entries',
    metricKey: 'PENDING_ENTRIES',
    color: 'red',
  },
  {
    id: 'entry-2',
    title: 'Completed entries',
    subtitle: 'Entries that have been approved and finalized.',
    icon: CheckCircle,
    category: 'Entries',
    metricKey: 'COMPLETED_ENTRIES',
    color: 'green',
  },
  {
    id: 'entry-3',
    title: 'Final entries',
    subtitle: 'Entries marked as final and cannot be modified.',
    icon: Lock,
    category: 'Entries',
    metricKey: 'FINAL_ENTRIES',
    color: 'blue',
  },

  // --- GST Category ---
  {
    id: 'gst-1',
    title: 'GST entries',
    subtitle: 'Transactions that include Goods and Services Tax.',
    icon: FileBarChart,
    category: 'GST',
    metricKey: 'GST_ENTRIES',
    color: 'blue',
  },
  {
    id: 'gst-2',
    title: 'NON GST entries',
    subtitle: 'Transactions that do not include GST.',
    icon: BookOpen,
    category: 'GST',
    metricKey: 'NON_GST_ENTRIES',
    color: 'blue',
  },
];

const TABS: ReportCategory[] = ['All', 'Bills', 'Entries', 'GST'];

export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ReportCategory>('All');

  // Filter data based on active tab
  const getFilteredGroups = () => {
    const categoriesToRender =
      activeTab === 'All' ? ['Bills', 'Entries', 'GST'] : [activeTab];

    return categoriesToRender
      .map((cat) => ({
        title: `${cat} Reports`,
        data: REPORT_DATA.filter((item) => item.category === cat),
      }))
      .filter((group) => group.data.length > 0);
  };

  const handlePress = (item: ReportItemDef) => {
    // Navigate to the metrics page with the specific key
    router.push(
      `/dashboard-metrics?metricType=${item.metricKey}&title=${item.title}&color=${item.color}`
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Custom Header (Matches Image 1) */}
      <View className="ios:pt-[56px] android:pt-[40px] bg-[#0056D2] p-4">
        <ScreenHeader title="" darkMode />
        <View className="flex-row items-center">
          <Text className="text-xl font-semibold text-white">View Reports</Text>
        </View>
      </View>

      {/* Tabs */}
      <View className="border-b border-gray-200 bg-white py-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-4 gap-x-3"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                className={`rounded-full border px-5 py-1.5 ${isActive
                    ? 'border-[#0056D2] bg-white'
                    : 'border-gray-300 bg-white'
                  }`}
              >
                <Text
                  className={
                    isActive
                      ? 'font-medium text-[#0056D2]'
                      : 'font-medium text-gray-600'
                  }
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content List */}
      <ScrollView className="flex-1 px-4 pt-4">
        {getFilteredGroups().map((group) => (
          <View key={group.title} className="mb-6">
            <Text className="mb-3 text-base font-bold text-black">
              {group.title}
            </Text>
            <View className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              {group.data.map((item, index) => (
                <View key={item.id}>
                  <TouchableOpacity
                    onPress={() => handlePress(item)}
                    className="flex-row items-center justify-between p-4 active:bg-gray-50"
                  >
                    <View className="flex-1 flex-row items-center">
                      {/* Icon Container with Blue Outline style */}
                      <View className="mr-3 p-0">
                        <item.icon
                          size={24}
                          color={
                            item.color === 'green'
                              ? '#39824E'
                              : item.color === 'red'
                                ? '#b91c1c'
                                : '#0056D2'
                          }
                          strokeWidth={1.5}
                        />
                      </View>

                      {/* Text */}
                      <View className="flex-1 pr-2">
                        <Text className="text-base font-medium text-gray-900">
                          {item.title}
                        </Text>
                        <Text
                          className="mt-0.5 text-xs text-gray-500"
                          numberOfLines={1}
                        >
                          {item.subtitle}
                        </Text>
                      </View>
                    </View>

                    <ChevronRight size={20} color="#9CA3AF" />
                  </TouchableOpacity>
                  {/* Divider line */}
                  {index < group.data.length - 1 && (
                    <View className="ml-[52px] h-px bg-gray-100" />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}
        {/* Bottom padding */}
        <View className="h-10" />
      </ScrollView>
    </View>
  );
}
