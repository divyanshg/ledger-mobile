/* eslint-disable max-lines-per-function */
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { useCreateOrder } from '@/api/orders/use-create-order';
import { BaseView, Button, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';
import { useCart } from '@/lib/stores';
import { formatAmount } from '@/lib/utils';

export default function AdminCart() {
  const router = useRouter();
  const { adminId } = useLocalSearchParams<{ adminId: string }>();
  const {
    getCartItems,
    updateQuantity,
    removeItem,
    clearCart,
    getTotalPrice,
    carts,
  } = useCart();
  const { mutate: createOrder, isPending } = useCreateOrder();
  const [placingOrder, setPlacingOrder] = useState(false);

  const items = getCartItems(adminId!);
  const adminName = carts[adminId!]?.adminName || '';

  const handlePlaceOrder = () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart first.');
      return;
    }

    Alert.alert(
      'Place Order',
      `Admin: ${adminName}\nTotal: ${formatAmount(getTotalPrice(adminId!))}\n\nConfirm your order?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            setPlacingOrder(true);
            createOrder(
              {
                accountId: adminId!,
                items: items.map((item) => ({
                  productId: item.product.id,
                  quantity: item.quantity,
                })),
              },
              {
                onSuccess: () => {
                  clearCart(adminId!);
                  Alert.alert(
                    'Success',
                    'Your order has been placed successfully!',
                    [
                      {
                        text: 'OK',
                        onPress: () => router.back(),
                      },
                    ]
                  );
                  setPlacingOrder(false);
                },
                onError: (error: any) => {
                  Alert.alert(
                    'Error',
                    error?.response?.data?.message ||
                      'Failed to place order. Please try again.'
                  );
                  setPlacingOrder(false);
                },
              }
            );
          },
        },
      ]
    );
  };

  const handleRemoveItem = (productId: string, productName: string) => {
    Alert.alert('Remove Item', `Remove ${productName} from cart?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => removeItem(adminId!, productId),
      },
    ]);
  };

  if (placingOrder || isPending) {
    return (
      <BaseView>
        <ScreenHeader title="Cart" />
        <LoadingState message="Placing your order..." />
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title={`Cart - ${adminName}`} />

      {items.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ShoppingCart size={80} color="#9CA3AF" />
          <Text className="mt-4 text-xl font-semibold text-gray-700">
            Your cart is empty
          </Text>
          <Text className="mt-2 text-center text-gray-500">
            Add some products to get started
          </Text>
          <Button
            label="Browse Products"
            className="mt-6 bg-brand-blue"
            onPress={() => router.back()}
          />
        </View>
      ) : (
        <>
          <ScrollView className="flex-1">
            {items.map((item) => (
              <View
                key={item.product.id}
                className="mb-3 rounded-lg border border-gray-200 bg-white p-4"
              >
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-gray-900">
                      {item.product.name}
                    </Text>
                    <Text className="mt-1 text-base text-gray-600">
                      {formatAmount(item.product.price)}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      handleRemoveItem(item.product.id, item.product.name)
                    }
                    className="p-2"
                  >
                    <Trash2 size={20} color="#EF4444" />
                  </Pressable>
                </View>

                <View className="mt-3 flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3">
                    <Pressable
                      onPress={() =>
                        updateQuantity(
                          adminId!,
                          item.product.id,
                          item.quantity - 1
                        )
                      }
                      className="size-8 items-center justify-center rounded-md bg-gray-200"
                    >
                      <Minus size={16} color="#374151" />
                    </Pressable>
                    <Text className="text-lg font-semibold">
                      {item.quantity}
                    </Text>
                    <Pressable
                      onPress={() =>
                        updateQuantity(
                          adminId!,
                          item.product.id,
                          item.quantity + 1
                        )
                      }
                      className="size-8 items-center justify-center rounded-md bg-gray-200"
                    >
                      <Plus size={16} color="#374151" />
                    </Pressable>
                  </View>
                  <Text className="text-lg font-bold text-gray-900">
                    {formatAmount(item.product.price * item.quantity)}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View className="mb-2 rounded-xl border border-gray-200 bg-white p-4">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-lg font-semibold text-gray-700">Total</Text>
              <Text className="text-2xl font-bold text-gray-900">
                {formatAmount(getTotalPrice(adminId!))}
              </Text>
            </View>
            <Button
              label="Place Order"
              className="bg-brand-blue"
              onPress={handlePlaceOrder}
            />
          </View>
        </>
      )}
    </BaseView>
  );
}
