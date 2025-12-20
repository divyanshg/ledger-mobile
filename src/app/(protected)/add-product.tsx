import { router } from 'expo-router';
import { IndianRupee, Package } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';

import { queryClient } from '@/api';
import { useAddProduct } from '@/api/products/use-add-product';
import { BaseView, Button, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

// eslint-disable-next-line max-lines-per-function
export default function AddProduct() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');

  const { mutate, isLoading } = useAddProduct();

  const handleSubmit = () => {
    if (!name || !price) {
      toast.error('Name and price are required');
      return;
    }

    const productData = {
      name,
      description: description || undefined,
      price: Number(price),
      image: image || undefined,
    };

    mutate(productData, {
      onSuccess: (response) => {
        queryClient.invalidateQueries({
          queryKey: ['products'],
        });
        // Reset the form fields on success
        setName('');
        setDescription('');
        setPrice('');
        setImage('');
        toast.success('Product created successfully!');
        router.back();
      },
      onError: () => {
        toast.error('Failed to create product');
      },
    });
  };

  return (
    <BaseView className="px-0">
      <View className="px-4">
        <ScreenHeader title="Add Product" />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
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

            {/* Image URL */}
            <View>
              <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Image URL (Optional)
              </Text>
              <TextInput
                value={image}
                onChangeText={setImage}
                className="h-14 rounded-2xl border border-slate-200 bg-white px-4 text-base"
                placeholder="https://example.com/image.jpg"
                placeholderTextColor="#94a3b8"
                keyboardType="url"
                autoCapitalize="none"
              />
            </View>

            {/* Spacer */}
            <View style={{ height: 100 }} />
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View className="border-t border-slate-200 bg-white p-4 pb-8">
          <Button
            label={isLoading ? 'Creating...' : 'Create Product'}
            onPress={handleSubmit}
            disabled={isLoading}
            loading={isLoading}
            className="h-14 rounded-2xl bg-brand-blue shadow-lg shadow-blue-900/20"
            textClassName="font-bold text-lg text-white"
          />
        </View>
      </KeyboardAvoidingView>
    </BaseView>
  );
}
