import { router } from 'expo-router';
import { Camera, IndianRupee, Package, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';

import { queryClient } from '@/api';
import { useAddProduct } from '@/api/products/use-add-product';
import { BaseView, Button, Text } from '@/components/ui';
import { Image } from '@/components/ui/image';
import ScreenHeader from '@/components/ui/screen-header';
import { useMultiProductImageUpload } from '@/lib/hooks/use-multi-product-image-upload';

// eslint-disable-next-line max-lines-per-function
export default function AddProduct() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const { mutate, isPending } = useAddProduct();
  const uploadHook = useMultiProductImageUpload();

  const handleSubmit = async () => {
    if (!name || !price) {
      toast.error('Name and price are required');
      return;
    }

    const imageUrls = await uploadHook.uploadAllPending();
    if (imageUrls === null) return; // upload failed, error already shown

    const productData = {
      name,
      description: description || undefined,
      price: Number(price),
      ...(imageUrls.length > 0 && { image: imageUrls[0], images: imageUrls }),
    };

    mutate(productData, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['products'] });
        setName('');
        setDescription('');
        setPrice('');
        toast.success('Product created successfully!');
        router.back();
      },
      onError: () => {
        toast.error('Failed to create product');
      },
    });
  };

  const isSubmitting = isPending || uploadHook.isUploading;

  return (
    <BaseView className="px-0">
      <View className="px-4">
        <ScreenHeader title="Add Product" />
      </View>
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
              Product Images (Optional)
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
                  ? 'Creating...'
                  : 'Create Product'
            }
            onPress={handleSubmit}
            disabled={isSubmitting}
            loading={isSubmitting}
            className="h-14 rounded-2xl bg-brand-blue shadow-lg shadow-blue-900/20"
            textClassName="font-bold text-lg text-white"
          />
        </View>
      </KeyboardAwareScrollView>
    </BaseView>
  );
}
