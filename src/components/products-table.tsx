import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { View } from 'react-native';

import { type Product } from '@/api/products';

import ProductCard from './ui/product-card';

export default function ProductsTable({
  products,
  refetch,
  isRefetching,
  adminId,
  adminName,
}: {
  products: Product[];
  refetch: () => void;
  isRefetching: boolean;
  adminId?: string;
  adminName?: string;
}) {
  return (
    <View className="flex-1">
      <FlashList
        data={products}
        renderItem={({ item }) => (
          <ProductCard product={item} adminId={adminId} adminName={adminName} />
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        estimatedItemSize={300}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}
        refreshing={isRefetching}
        onRefresh={refetch}
      />
    </View>
  );
}
