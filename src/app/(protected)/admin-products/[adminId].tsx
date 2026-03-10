import { useLocalSearchParams, useRouter } from 'expo-router';
import { ShoppingCart } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { useGetAccountById } from '@/api/accounts/use-get-by-id';
import { useGetForAdmin } from '@/api/products/use-get-for-admin';
import ProductsTable from '@/components/products-table';
import { BaseView, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import { useCart } from '@/lib/stores';

export default function AdminProducts() {
  const router = useRouter();
  const { adminId } = useLocalSearchParams<{ adminId: string }>();
  const { data: accountData, isLoading: isLoadingAccount } = useGetAccountById({
    variables: { id: adminId! },
  });
  const { data, error, isLoading, isRefetching, refetch } = useGetForAdmin({
    variables: { accountId: adminId! },
  });
  const { getTotalItems } = useCart();

  const admin = accountData?.data;
  const adminName = admin
    ? `${admin.admin.firstName} ${admin.admin.middleName || ''} ${admin.admin.lastName || ''}`.trim()
    : '';
  const totalItems = getTotalItems(adminId!);

  if (isLoading || isLoadingAccount) {
    return (
      <BaseView>
        <ScreenHeader title="Products" />
        <LoadingState message="Loading products..." />
      </BaseView>
    );
  }

  if (error || !data) {
    return (
      <BaseView>
        <ScreenHeader title="Products" />
        <View className="flex-1 items-center justify-center">
          <Text className="text-red-600">Error fetching products.</Text>
        </View>
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title={`Products`} />
      <ProductsTable
        products={data}
        refetch={refetch}
        isRefetching={isRefetching}
        adminId={adminId!}
        adminName={adminName}
      />
      {totalItems > 0 && (
        <Pressable
          onPress={() => router.push(`/cart/${adminId}`)}
          className="absolute bottom-20 right-6 size-16 items-center justify-center rounded-full bg-brand-blue shadow-lg"
          style={{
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
    </BaseView>
  );
}
