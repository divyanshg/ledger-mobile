import { FlashList } from '@shopify/flash-list';
import { format } from 'date-fns';
import React from 'react';
import { View } from 'react-native';

import { type Order } from '@/api/orders/use-get-all';
import { useGetMyOrders } from '@/api/orders/use-get-my-orders';
import { BaseView, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';

function OrderItem({ order }: { order: Order }) {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <View className="mb-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-sm text-gray-500">Order ID</Text>
        <View
          className={`rounded-full px-3 py-1 ${getStatusColor(order.status)}`}
        >
          <Text className="text-xs font-semibold uppercase">
            {order.status}
          </Text>
        </View>
      </View>
      <Text className="mb-3 text-base font-semibold text-gray-900">
        {order.id.slice(0, 8)}...
      </Text>

      <View className="border-t border-gray-100 pt-3">
        <Text className="mb-1 text-xs text-gray-500">Ordered on</Text>
        <Text className="text-sm font-medium text-gray-900">
          {format(new Date(order.createdAt), 'MMM dd, yyyy')}
        </Text>
        <Text className="text-xs text-gray-500">
          {format(new Date(order.createdAt), 'hh:mm a')}
        </Text>
      </View>
    </View>
  );
}

export default function MyOrders() {
  const { data, isLoading, error } = useGetMyOrders();

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="My Orders" />
        <LoadingState message="Loading your orders..." />
      </BaseView>
    );
  }

  if (error || !data) {
    return (
      <BaseView>
        <ScreenHeader title="My Orders" />
        <View className="flex-1 items-center justify-center">
          <Text className="text-red-600">Error fetching orders.</Text>
        </View>
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title="My Orders" />
      <View className="mb-2 flex-row items-center justify-between px-4">
        <Text className="text-lg font-semibold text-gray-900">Your Orders</Text>
        <Text className="text-sm text-gray-500">
          {data.length} {data.length === 1 ? 'order' : 'orders'}
        </Text>
      </View>
      <View className="flex-1 px-4">
        <FlashList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <OrderItem order={item} />}
          estimatedItemSize={150}
          ListEmptyComponent={
            <View className="mt-20 items-center justify-center">
              <Text className="text-gray-500">No orders yet</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </BaseView>
  );
}
