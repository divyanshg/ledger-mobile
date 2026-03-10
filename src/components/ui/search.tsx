import React from 'react';
import { TextInput } from 'react-native';

export default function SearchInput({
  value,
  onChangeText,
  placeholder = 'Search',
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <TextInput
      className="flex-1 rounded-lg border border-gray-200 bg-gray-200 p-3 pb-4 drop-shadow-sm"
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
    />
  );
}
