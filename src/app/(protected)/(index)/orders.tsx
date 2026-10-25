/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import Fuse from 'fuse.js';
import { Calendar, Hash, Package, User } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { type Order, useGetAllOrders } from '@/api/orders/use-get-all';
import { useGetMyOrders } from '@/api/orders/use-get-my-orders';
import { useMarkOrderProcessed } from '@/api/orders/use-mark-order-processed';
import DashboardHeader from '@/components/dashboard/header';
import { Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import SearchInput from '@/components/ui/search';
import { useRoles } from '@/lib/providers/roles-provider';

function OrderItem({
  order,
  showUserDetails,
  isAdmin,
}: {
  order: Order;
  showUserDetails?: boolean;
  isAdmin?: boolean;
}) {
  const queryClient = useQueryClient();
  const { mutate: markProcessed, isPending } = useMarkOrderProcessed({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const userName = order.user
    ? `${order.user.firstName} ${order.user.lastName || ''}`.trim()
    : 'Unknown User';

  const totalAmount =
    order.orderItems?.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    ) || 0;

  return (
    <Pressable className="mb-4 overflow-hidden rounded-[14px] border border-gray-100 bg-white shadow-sm active:opacity-90">
      <View className="p-4">
        {/* Top Row: ID and Status */}
        <View className="mb-4 flex-row items-center justify-between">
          <View className="flex-row items-center rounded-full bg-slate-100 px-3 py-1">
            <Hash size={12} color="#64748b" />
            <Text className="ml-1 text-[11px] font-bold uppercase tracking-tighter text-slate-500">
              {order.id.slice(0, 8)}
            </Text>
          </View>
          <View className="rounded-full bg-emerald-50 px-3 py-1">
            <Text className="text-[10px] font-black uppercase text-emerald-600">
              {order.status || 'PROCESSED'}
            </Text>
          </View>
        </View>

        {/* Customer Section (Admin Only) */}
        {showUserDetails && (
          <View className="mb-4 flex-row items-center rounded-2xl border border-orange-100 bg-orange-50/50 p-3">
            <View className="size-10 items-center justify-center rounded-full bg-orange-100">
              <User size={20} color="#f97316" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-xs font-bold text-orange-800">
                {userName}
              </Text>
              {/* <Text className="text-[10px] text-orange-600/70">
                @{order.user?.username}
              </Text> */}
            </View>
            {/* <ChevronRight size={16} color="#f97316" /> */}
          </View>
        )}

        {/* Items Preview */}
        <View className="space-y-2">
          {order.orderItems?.slice(0, 2).map((item) => (
            <View
              key={item.id}
              className="flex-row items-center justify-between"
            >
              <View className="flex-1 flex-row items-center">
                <View className="mr-2 size-2 rounded-full bg-blue-400" />
                <Text
                  className="text-sm font-semibold text-gray-700"
                  numberOfLines={1}
                >
                  {item.product.name}
                </Text>
              </View>
              <Text className="text-xs font-bold text-gray-400">
                x{item.quantity}
              </Text>
            </View>
          ))}
          {order.orderItems && order.orderItems.length > 2 && (
            <Text className="ml-4 text-[10px] font-bold text-blue-500">
              + {order.orderItems.length - 2} more items
            </Text>
          )}
        </View>
      </View>

      {/* Footer: Date and Total Price */}
      <View className="flex-row items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-3">
        <View className="flex-row items-center">
          <Calendar size={14} color="#94a3b8" />
          <Text className="ml-1.5 text-[11px] font-bold text-slate-400">
            {format(new Date(order.createdAt), 'MMM dd, yyyy')}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-[10px] font-bold uppercase text-slate-400">
            Total Amount
          </Text>
          <Text className="text-lg font-black text-slate-900">
            ₹{totalAmount.toLocaleString()}
          </Text>
        </View>
      </View>

      {isAdmin && order.status !== 'APPROVED' && (
        <Pressable
          className="mx-4 mb-4 items-center justify-center rounded-xl bg-emerald-500 py-2.5 active:opacity-80"
          onPress={() => markProcessed({ orderId: order.id })}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text className="text-sm font-bold text-white">
              Mark as Processed
            </Text>
          )}
        </Pressable>
      )}
    </Pressable>
  );
}

export default function Orders() {
  const { activeRole } = useRoles();
  const isAdmin = activeRole === 'ADMIN';
  const [searchQuery, setSearchQuery] = useState('');

  const {
    data: adminData,
    isLoading: adminLoading,
    refetch: refetchAdmin,
    isRefetching: isRefetchingAdmin,
  } = useGetAllOrders({
    enabled: isAdmin,
  });
  const {
    data: userData,
    isLoading: userLoading,
    refetch: refetchUser,
    isRefetching: isRefetchingUser,
  } = useGetMyOrders({
    enabled: !isAdmin,
  });

  const allOrders = (isAdmin ? adminData : userData) ?? [];
  const isLoading = isAdmin ? adminLoading : userLoading;
  const isRefreshing = isAdmin ? isRefetchingAdmin : isRefetchingUser;
  const handleRefresh = isAdmin ? refetchAdmin : refetchUser;

  const fuse = useMemo(
    () =>
      new Fuse(allOrders, {
        keys: ['id', 'status', 'user.firstName', 'user.lastName'],
        threshold: 0.3,
        ignoreLocation: true,
        isCaseSensitive: false,
      }),
    [allOrders]
  );

  const data = useMemo(() => {
    if (!searchQuery.trim()) return allOrders;
    return fuse.search(searchQuery).map((r) => r.item);
  }, [allOrders, searchQuery, fuse]);

  if (isLoading) return <LoadingState message="Fetching orders..." />;

  const processed = allOrders.filter((o) => o.status === 'APPROVED').length;
  const pending = allOrders.filter((o) => o.status !== 'APPROVED').length;

  return (
    <View className="h-screen w-full">
      <View className="ios:pt-[56px] android:pt-[40px] h-auto bg-brand-blue px-[16px] pb-4">
        <DashboardHeader title="Orders" description="Track and manage orders" />
        {/* Summary Card */}
        <View className="flex min-h-[100px] flex-row items-center justify-between rounded-xl bg-white p-4">
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Total</Text>
            <Text className="text-2xl font-bold text-gray-900">
              {allOrders.length}
            </Text>
          </View>
          <View className="h-full border border-gray-200" />
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Processed</Text>
            <Text className="text-2xl font-bold text-green-600">
              {processed}
            </Text>
          </View>
          <View className="h-full border border-gray-200" />
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Pending</Text>
            <Text className="text-2xl font-bold text-orange-500">
              {pending}
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-1 bg-brand-dark-gray p-4 pb-32">
        <View className="mb-4 h-14">
          <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
        </View>

        <View className="mb-2 flex-1">
          <FlashList
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <OrderItem
                order={item}
                showUserDetails={isAdmin}
                isAdmin={isAdmin}
              />
            )}
            estimatedItemSize={180}
            onRefresh={handleRefresh}
            refreshing={isRefreshing}
            contentContainerStyle={{ paddingBottom: 100 }}
            ListEmptyComponent={
              <View className="mt-20 items-center justify-center">
                <Package size={48} color="#cbd5e1" />
                <Text className="mt-4 font-bold text-slate-400">
                  {searchQuery ? 'No matching orders' : 'No orders placed yet'}
                </Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </View>
  );
}
