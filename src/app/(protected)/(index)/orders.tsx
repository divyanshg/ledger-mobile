/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { format } from 'date-fns';
import React from 'react';
import { View } from 'react-native';

import { type Order, useGetAllOrders } from '@/api/orders/use-get-all';
import { useGetMyOrders } from '@/api/orders/use-get-my-orders';
import { BaseView, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import { useRoles } from '@/lib/providers/roles-provider';

function getStatusColor(status: string) {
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
}

function OrderItem({
  order,
  showUserDetails,
}: {
  order: Order;
  showUserDetails?: boolean;
}) {
  const userName = order.user
    ? `${order.user.firstName} ${order.user.middleName || ''} ${order.user.lastName || ''}`.trim()
    : 'Unknown User';

  const totalAmount =
    order.orderItems?.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    ) || 0;

  return (
    <View className="mb-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-sm text-gray-500">
          Order #{order.id.slice(0, 8)}
        </Text>
        {/* <View
          className={`rounded-full px-3 py-1 ${getStatusColor(order.status)}`}
        >
          <Text className="text-xs font-semibold uppercase">
            {order.status}
          </Text>
        </View> */}
      </View>

      {showUserDetails && order.user && (
        <View className="mb-3 rounded-md bg-gray-50 p-3">
          <Text className="mb-1 text-xs text-gray-500">Customer</Text>
          <Text className="text-base font-semibold text-gray-900">
            {userName}
          </Text>
          <Text className="text-xs text-gray-600">{order.user.username}</Text>
        </View>
      )}

      {order.orderItems && order.orderItems.length > 0 && (
        <View className="mb-3 border-t border-gray-100 pt-3">
          <Text className="mb-2 text-xs font-semibold text-gray-500">
            ITEMS ({order.orderItems.length})
          </Text>
          {order.orderItems.map((item) => (
            <View
              key={item.id}
              className="mb-2 flex-row items-center justify-between"
            >
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-900">
                  {item.product.name}
                </Text>
                <Text className="text-xs text-gray-500">
                  Qty: {item.quantity}
                </Text>
              </View>
              <Text className="text-sm font-semibold text-gray-900">
                ₹{(item.product.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          <View className="mt-2 flex-row items-center justify-between border-t border-gray-200 pt-2">
            <Text className="text-sm font-semibold text-gray-700">Total</Text>
            <Text className="text-lg font-bold text-gray-900">
              ₹{totalAmount.toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      <View className="border-t border-gray-100 pt-3">
        <Text className="mb-1 text-xs text-gray-500">Ordered on</Text>
        <Text className="text-sm font-medium text-gray-900">
          {format(new Date(order.createdAt), 'MMM dd, yyyy · hh:mm a')}
        </Text>
      </View>
    </View>
  );
}

export default function Orders() {
  const { roles } = useRoles();
  const isAdmin = roles?.includes('ADMIN');

  const {
    data: adminData,
    isLoading: adminLoading,
    error: adminError,
  } = useGetAllOrders({ enabled: isAdmin });
  const {
    data: userData,
    isLoading: userLoading,
    error: userError,
  } = useGetMyOrders({ enabled: !isAdmin });

  const data = isAdmin ? adminData : userData;
  const isLoading = isAdmin ? adminLoading : userLoading;
  const error = isAdmin ? adminError : userError;

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Orders" backBtnEnabled={false} />
        <LoadingState message="Loading orders..." />
      </BaseView>
    );
  }

  if (error || !data) {
    return (
      <BaseView>
        <ScreenHeader title="Orders" backBtnEnabled={false} />
        <View className="flex-1 items-center justify-center">
          <Text className="text-red-600">Error fetching orders.</Text>
        </View>
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title="Orders" backBtnEnabled={false} />
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-gray-900">
          {isAdmin ? 'All Orders' : 'Your Orders'}
        </Text>
        <Text className="text-sm text-gray-500">
          {data.length} {data.length === 1 ? 'order' : 'orders'}
        </Text>
      </View>
      <View className="mb-24 flex-1">
        <FlashList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <OrderItem order={item} showUserDetails={isAdmin} />
          )}
          estimatedItemSize={150}
          ListEmptyComponent={
            <View className="mt-20 items-center justify-center">
              <Text className="text-gray-500">No orders found</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </BaseView>
  );
}
