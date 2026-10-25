/* eslint-disable max-lines-per-function */
import { useRouter } from 'expo-router';
import { Pencil } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { type Product } from '@/api/products';
import { useRoles } from '@/lib/providers/roles-provider';
import { useCart } from '@/lib/stores';
import { formatAmountFull } from '@/lib/utils';

import RoleGate from '../role-gate';
import { Button } from './button';
import { Image } from './image';

type ProductCardProps = {
  product: Product;
  adminId?: string;
  adminName?: string;
  showEditButton?: boolean;
};

export default function ProductCard({
  product,
  adminId,
  adminName,
  showEditButton,
}: ProductCardProps) {
  const router = useRouter();
  const { activeRole } = useRoles();
  const { addItem, getCartItems } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  // For ADMIN view, no cart functionality needed
  const isUserView = adminId && adminName;
  const cartItems = isUserView ? getCartItems(adminId) : [];
  const cartItem = cartItems.find((item) => item.product.id === product.id);
  const quantityInCart = cartItem?.quantity || 0;

  const handleAddToCart = () => {
    if (!isUserView) return;
    setIsAdding(true);
    addItem(adminId!, adminName!, product);
    setTimeout(() => setIsAdding(false), 500);
  };

  return (
    <Pressable
      className="flex-1 overflow-hidden rounded-2xl bg-white shadow-sm"
      style={{ margin: 6 }}
    >
      {/* Product Image */}
      <View className="relative">
        {product.image ? (
          <Image
            source={{ uri: product.image }}
            className="h-40 w-full"
            contentFit="contain"
          />
        ) : (
          <View className="h-40 w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
            <Text className="text-4xl">📦</Text>
          </View>
        )}
        {quantityInCart > 0 && (
          <View className="absolute right-2 top-2 rounded-full bg-brand-blue px-3 py-1">
            <Text className="text-xs font-bold text-white">
              {quantityInCart} in cart
            </Text>
          </View>
        )}
      </View>

      {/* Product Details */}
      <View className="p-3">
        <Text
          className="mb-1 text-sm font-bold text-slate-800"
          numberOfLines={2}
        >
          {product.name}
        </Text>

        {product.description && (
          <Text className="mb-2 text-xs text-slate-500" numberOfLines={2}>
            {product.description}
          </Text>
        )}

        <View className="mb-2 flex-row items-center gap-x-1">
          {/* <IndianRupee size={14} color="#3b82f6" /> */}
          <Text className="text-base font-bold text-blue-600">
            {formatAmountFull(product.price.toFixed(2))}
          </Text>
        </View>

        {isUserView ? (
          <RoleGate allowRoles={['USER']}>
            <Button
              label={isAdding ? 'Added!' : 'Add to Cart'}
              className={`h-9 rounded-xl ${isAdding ? 'bg-green-600' : 'bg-brand-blue'}`}
              textClassName="text-xs font-semibold"
              onPress={handleAddToCart}
              disabled={isAdding}
            />
          </RoleGate>
        ) : showEditButton && activeRole !== 'STAFF' ? (
          <Pressable
            onPress={() => router.push(`/edit-product/${product.id}`)}
            className="h-9 flex-row items-center justify-center gap-x-1.5 rounded-xl bg-slate-100"
          >
            <Pencil size={13} color="#475569" />
            <Text className="text-xs font-semibold text-slate-600">Edit</Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}
