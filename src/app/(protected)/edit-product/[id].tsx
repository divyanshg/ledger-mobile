/* eslint-disable max-lines-per-function */
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, IndianRupee, Package, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';

import { queryClient } from '@/api';
import type { Product } from '@/api/products/types';
import { useGetProducts } from '@/api/products/use-get-products';
import { useUpdateProduct } from '@/api/products/use-update-product';
import { BaseView, Button, Text } from '@/components/ui';
import { Image } from '@/components/ui/image';
import ScreenHeader from '@/components/ui/screen-header';
import { useMultiProductImageUpload } from '@/lib/hooks/use-multi-product-image-upload';

function EditProductForm({ product }: { product: Product }) {
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description ?? '');
  const [price, setPrice] = useState(String(product.price));

  const initialUrls = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];
  const uploadHook = useMultiProductImageUpload(initialUrls);
  const { mutate, isPending } = useUpdateProduct();

  const handleSubmit = async () => {
    if (!name || !price) {
      toast.error('Name and price are required');
      return;
    }

    const imageUrls = await uploadHook.uploadAllPending();
    if (imageUrls === null) return;

    mutate(
      {
        id: product.id,
        name,
        description: description || undefined,
        price: Number(price),
        ...(imageUrls.length > 0
          ? { image: imageUrls[0], images: imageUrls }
          : { image: undefined, images: [] }),
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['products'] });
          toast.success('Product updated successfully!');
          router.back();
        },
        onError: () => {
          toast.error('Failed to update product');
        },
      }
    );
  };

  const isSubmitting = isPending || uploadHook.isUploading;

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-1 gap-y-4 p-4">
        {/* Product Name */}
        <View>
          <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Product Name *
          </Text>
          <View className="flex-row items-center gap-x-2 rounded-2xl border border-slate-200 bg-white px-4">
            <Package size={20} color="#94a3b8" />
            <TextInput
              value={name}
              onChangeText={setName}
              className="h-14 flex-1 text-base"
              placeholder="Enter product name"
              placeholderTextColor="#94a3b8"
            />
          </View>
        </View>

        {/* Description */}
        <View>
          <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Description
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            className="min-h-24 rounded-2xl border border-slate-200 bg-white p-4 text-base"
            placeholder="Enter product description"
            placeholderTextColor="#94a3b8"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Price */}
        <View>
          <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Price *
          </Text>
          <View className="flex-row items-center gap-x-2 rounded-2xl border border-slate-200 bg-white px-4">
            <IndianRupee size={20} color="#3b82f6" />
            <TextInput
              value={price}
              onChangeText={setPrice}
              className="h-14 flex-1 text-base"
              placeholder="Enter product price"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Product Images */}
        <View>
          <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Product Images
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
            className="py-1"
          >
            {uploadHook.images.map((img) => (
              <View
                key={img.id}
                className="relative size-28 overflow-hidden rounded-2xl border border-slate-200"
              >
                <Image
                  source={{ uri: img.uri }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover"
                />
                {uploadHook.isUploading ? (
                  <View className="absolute inset-0 items-center justify-center bg-black/40">
                    <ActivityIndicator size="small" color="#fff" />
                  </View>
                ) : (
                  <Pressable
                    onPress={() => uploadHook.removeImage(img.id)}
                    className="absolute right-1 top-1 size-6 items-center justify-center rounded-full bg-black/50"
                  >
                    <X size={14} color="white" />
                  </Pressable>
                )}
              </View>
            ))}

            {/* Add image button */}
            <Pressable
              onPress={uploadHook.showAddOptions}
              disabled={uploadHook.isUploading}
              className="size-28 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white"
            >
              <Camera size={28} color="#94a3b8" />
              <Text className="mt-1 text-[11px] text-slate-400">Add Photo</Text>
            </Pressable>
          </ScrollView>
        </View>

        <View style={{ height: 100 }} />
      </View>

      {/* Submit Button */}
      <View className="border-t border-slate-200 bg-white p-4 pb-8">
        <Button
          label={
            uploadHook.isUploading
              ? 'Uploading...'
              : isPending
                ? 'Saving...'
                : 'Save Changes'
          }
          onPress={handleSubmit}
          disabled={isSubmitting}
          loading={isSubmitting}
          className="h-14 rounded-2xl bg-brand-blue shadow-lg shadow-blue-900/20"
          textClassName="font-bold text-lg text-white"
        />
      </View>
    </KeyboardAwareScrollView>
  );
}

export default function EditProduct() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useGetProducts();
  const product = data?.data?.find((p) => p.id === id);

  return (
    <BaseView className="px-0">
      <View className="px-4">
        <ScreenHeader title="Edit Product" />
      </View>
      {product ? (
        <EditProductForm product={product} />
      ) : (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      )}
    </BaseView>
  );
}
