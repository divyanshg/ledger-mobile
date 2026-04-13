import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { View } from 'react-native';

import { type Product } from '@/api/products';
import { usePullToRefresh } from '@/lib/hooks';

import ProductCard from './ui/product-card';

export default function ProductsTable({
  products,
  refetch,
  adminId,
  adminName,
  showEditButton,
}: {
  products: Product[];
  refetch: () => void;
  adminId?: string;
  adminName?: string;
  showEditButton?: boolean;
}) {
  const { isRefreshing, onRefresh } = usePullToRefresh(refetch);
  return (
    <View className="flex-1">
      <FlashList
        data={products}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            adminId={adminId}
            adminName={adminName}
            showEditButton={showEditButton}
          />
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        estimatedItemSize={300}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}
