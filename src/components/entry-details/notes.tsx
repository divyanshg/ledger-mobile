import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import { SendIcon } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { toast } from 'sonner-native';

import { type TransactionNote, useAddNote } from '@/api/ledger';

export default function EntryNotes({
  notes,
  accountId,
  txnId,
}: {
  notes: TransactionNote[];
  accountId: string;
  txnId: string;
}) {
  const [input, setInput] = useState('');
  const router = useRouter();
  const { mutateAsync: addNote, isPending } = useAddNote();

  // Dummy handler for sending a note
  const handleSend = useCallback(() => {
    toast.promise(
      addNote({
        accountId: accountId,
        content: input,
        txnId: txnId,
      }),
      {
        success: () => {
          router.back();
          return 'Note added';
        },
        loading: 'Adding note...',
        error: (err: any) => err?.response.data.message ?? 'Failed to add note',
      }
    );
    setInput('');
  }, [accountId, addNote, input, txnId]);

  return (
    <View className="mb-6 flex-1 justify-end">
      <Text className="m-3 text-lg font-bold">Notes</Text>
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className={`mb-2 border-b border-gray-200`}>
            <View className="flex-col items-start justify-between gap-y-2 py-2">
              <View className="flex w-full flex-row items-center justify-between">
                <Text className="mr-2 font-bold">{item.from.firstName}:</Text>
                <Text className="text-xs text-gray-500">
                  {format(new Date(item.createdAt), 'MMM d, yyyy, p')}
                </Text>
              </View>
              <View className="flex-1 flex-row items-start">
                <Text className="flex-1">{item.content}</Text>
              </View>
            </View>
          </View>
        )}
        className="flex-1 px-3 pb-3"
      />
      <View className="flex-row items-center rounded-lg bg-gray-50 p-3 drop-shadow-md">
        <TextInput
          className="mr-2 flex-1 rounded border border-gray-300 bg-white p-2"
          value={input}
          onChangeText={setInput}
          placeholder="Type a note..."
        />
        <Pressable onPress={handleSend} disabled={!input.trim() || isPending}>
          <SendIcon size={24} />
        </Pressable>
      </View>
    </View>
  );
}
