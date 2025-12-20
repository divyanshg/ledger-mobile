/* eslint-disable max-lines-per-function */
import { Link, useRouter } from 'expo-router';
import { ShoppingCart } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGetProducts } from '@/api/products/use-get-products';
import ProductsTable from '@/components/products-table';
import RoleGate from '@/components/role-gate';
import { BaseView, Button, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import { useCart } from '@/lib/stores';

export default function Products() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, error, isLoading, isRefetching, refetch } = useGetProducts();
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Products" backBtnEnabled={false} />
        <View className="flex-1 items-center justify-center">
          <Text>Loading...</Text>
        </View>
      </BaseView>
    );
  }

  if (error || !data) {
    return (
      <BaseView>
        <ScreenHeader title="Products" backBtnEnabled={false} />
        <View className="flex-1 items-center justify-center">
          <Text>Error fetching products.</Text>
        </View>
      </BaseView>
    );
  }

  // Assuming APIResponse<Product[]> has a property `data` holding the array
  const products = data.data || [];

  return (
    <BaseView className="px-0">
      <View className="px-4">
        <ScreenHeader title="Your Products" backBtnEnabled={false} />
      </View>
      <View className="flex-1">
        <ProductsTable
          products={products}
          refetch={refetch}
          isRefetching={isRefetching}
        />
      </View>
      <RoleGate allowRoles={['ADMIN']}>
        <View
          className="border-t border-slate-200 bg-white p-4"
          style={{ paddingBottom: insets.bottom + 48 }}
        >
          <Link href="/add-product" className="w-full" asChild>
            <Button
              label="Add Product"
              className="h-14 w-full rounded-2xl bg-brand-blue"
            />
          </Link>
        </View>
      </RoleGate>
      <RoleGate allowRoles={['USER']}>
        {totalItems > 0 && (
          <Pressable
            onPress={() => router.push('/cart')}
            className="absolute right-6 size-16 items-center justify-center rounded-full bg-brand-blue shadow-lg"
            style={{
              bottom: insets.bottom + 24,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 6,
              elevation: 8,
            }}
          >
            <ShoppingCart size={28} color="white" />
            <View className="absolute -right-1 -top-1 size-6 items-center justify-center rounded-full bg-red-500">
              <Text className="text-xs font-bold text-white">{totalItems}</Text>
            </View>
          </Pressable>
        )}
      </RoleGate>
    </BaseView>
  );
}
