/* eslint-disable max-lines-per-function */
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs'; // Add this import
import { Link, useRouter } from 'expo-router';
import Fuse from 'fuse.js';
import { Plus, ShoppingBag } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useGetProducts } from '@/api/products/use-get-products';
import DashboardHeader from '@/components/dashboard/header';
import ProductsTable from '@/components/products-table';
import RoleGate from '@/components/role-gate';
import { Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import SearchInput from '@/components/ui/search';
import { formatAmount } from '@/lib';
import { usePullToRefresh } from '@/lib/hooks';
import { useCart } from '@/lib/stores';

export default function Products() {
  const router = useRouter();
  const bottomTabBarHeight = useBottomTabBarHeight();
  const [searchQuery, setSearchQuery] = useState('');

  const { data, error, isLoading, refetch } = useGetProducts();
  const { isRefreshing, onRefresh } = usePullToRefresh(refetch);
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();

  if (isLoading) return <LoadingState message="Fetching inventory..." />;

  const allProducts = data?.data || [];
  const avgPrice =
    allProducts.length > 0
      ? formatAmount(
        allProducts.reduce((sum, p) => sum + p.price, 0) / allProducts.length
      )
      : 0;

  const fuse = new Fuse(allProducts, {
    keys: ['name', 'description'],
    threshold: 0.3,
    ignoreLocation: true,
    isCaseSensitive: false,
  });

  const products = searchQuery.trim()
    ? fuse.search(searchQuery).map((r) => r.item)
    : allProducts;

  return (
    <View className="h-screen w-full">
      <View className="ios:pt-[56px] android:pt-[40px] h-auto bg-brand-blue px-[16px] pb-4">
        <DashboardHeader
          title="Store"
          description="Browse and manage products"
        />
        {/* Summary Card */}
        <View className="flex min-h-[100px] flex-row items-center justify-between rounded-xl bg-white p-4">
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Total</Text>
            <Text className="text-2xl font-bold text-gray-900">
              {allProducts.length}
            </Text>
          </View>
          <View className="h-full border border-gray-200" />
          <View className="flex-1 items-center">
            <Text className="text-sm text-gray-500">Avg Price</Text>
            <Text className="text-2xl font-bold text-blue-600">{avgPrice}</Text>
          </View>
        </View>
      </View>

      <View className="flex-1 bg-brand-dark-gray pb-32">
        <View className="flex flex-row items-center gap-x-4 p-4">
          <View className="flex-1">
            <SearchInput value={searchQuery} onChangeText={setSearchQuery} />
          </View>
          <RoleGate allowRoles={['ADMIN']}>
            <Link href="/add-product" asChild>
              <Pressable className="flex size-12 items-center justify-center rounded-xl bg-brand-blue">
                <Plus size={24} className="text-white" />
              </Pressable>
            </Link>
          </RoleGate>
        </View>

        <View className="mb-2 flex-1">
          <ProductsTable
            products={products}
            refetch={onRefresh}
            showEditButton
          />
        </View>
      </View>

      {/* USER Cart FAB - Fixed Position */}
      <RoleGate allowRoles={['USER']}>
        {totalItems > 0 && (
          <Pressable
            onPress={() => router.push('/cart')}
            className="absolute right-5 flex-row items-center justify-center rounded-2xl bg-brand-blue p-4 shadow-xl"
            style={{ bottom: bottomTabBarHeight + 16 }}
          >
            <ShoppingBag size={24} color="white" />
            <View className="ml-2 items-center justify-center rounded-full bg-white px-2.5 py-1">
              <Text className="text-xs font-black text-brand-blue">
                {totalItems}
              </Text>
            </View>
          </Pressable>
        )}
      </RoleGate>
    </View>
  );
}
