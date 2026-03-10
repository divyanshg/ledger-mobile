import { router } from 'expo-router';
import { Camera, IndianRupee, Package, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';

import { queryClient } from '@/api';
import { useAddProduct } from '@/api/products/use-add-product';
import { BaseView, Button, Text } from '@/components/ui';
import { Image } from '@/components/ui/image';
import ScreenHeader from '@/components/ui/screen-header';
import { useProductImageUpload } from '@/lib/hooks/use-product-image-upload';

// eslint-disable-next-line max-lines-per-function
export default function AddProduct() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const { mutate, isPending } = useAddProduct();
  const {
    selectedImage,
    isUploading,
    uploadProgress,
    clearImage,
    uploadImage,
    showImageOptions,
  } = useProductImageUpload();

  const handleSubmit = async () => {
    if (!name || !price) {
      toast.error('Name and price are required');
      return;
    }

    let imageUrl: string | undefined;

    // Upload image first if selected
    if (selectedImage) {
      const uploadedUrl = await uploadImage();
      if (!uploadedUrl) {
        // Upload failed, error already shown by hook
        return;
      }
      imageUrl = uploadedUrl;
    }

    const productData = {
      name,
      description: description || undefined,
      price: Number(price),
      image: imageUrl,
    };

    mutate(productData, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['products'],
        });
        // Reset the form fields on success
        setName('');
        setDescription('');
        setPrice('');
        clearImage();
        toast.success('Product created successfully!');
        router.back();
      },
      onError: () => {
        toast.error('Failed to create product');
      },
    });
  };

  const isSubmitting = isPending || isUploading;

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

          {/* Product Image */}
          <View>
            <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Product Image (Optional)
            </Text>
            <Pressable
              onPress={showImageOptions}
              disabled={isUploading}
              className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              {selectedImage ? (
                <View className="relative">
                  <Image
                    source={{ uri: selectedImage.uri }}
                    style={{ width: '100%', height: 200 }}
                    contentFit="cover"
                    transition={200}
                  />
                  {isUploading ? (
                    <View className="absolute inset-0 items-center justify-center bg-black/50">
                      <ActivityIndicator size="large" color="#ffffff" />
                      {uploadProgress > 0 && (
                        <Text className="mt-2 text-sm font-semibold text-white">
                          {uploadProgress}%
                        </Text>
                      )}
                    </View>
                  ) : (
                    <Pressable
                      onPress={clearImage}
                      className="absolute right-2 top-2 size-8 items-center justify-center rounded-full bg-black/50"
                    >
                      <X size={18} color="white" />
                    </Pressable>
                  )}
                </View>
              ) : (
                <View className="h-32 items-center justify-center">
                  <Camera size={32} color="#94a3b8" />
                  <Text className="mt-2 text-sm text-slate-400">
                    Tap to add product image
                  </Text>
                </View>
              )}
            </Pressable>
          </View>

          {/* Spacer */}
          <View style={{ height: 100 }} />
        </View>

        {/* Submit Button */}
        <View className="border-t border-slate-200 bg-white p-4 pb-8">
          <Button
            label={
              isUploading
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
