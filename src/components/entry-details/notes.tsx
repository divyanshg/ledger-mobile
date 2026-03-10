/* eslint-disable max-lines-per-function */
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { toast } from 'sonner-native';

import { useGetProfile } from '@/api';
import { type TransactionNote, useAddNote } from '@/api/ledger';

function AddNoteModal({
  visible,
  onClose,
  onSubmit,
  isPending,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (content: string) => void;
  isPending: boolean;
}) {
  const [input, setInput] = useState('');

  const handleSubmit = () => {
    if (!input.trim()) return;
    onSubmit(input.trim());
    setInput('');
  };

  const handleClose = () => {
    setInput('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50"
        onPress={handleClose}
      >
        <Pressable
          className="mx-4 w-full max-w-md rounded-lg bg-white p-6"
          onPress={(e) => e.stopPropagation()}
        >
          <Text className="mb-2 text-xl font-bold text-gray-900">Add Note</Text>
          <Text className="mb-4 text-sm text-gray-600">
            Write a note for this transaction entry.
          </Text>

          <View className="mb-4">
            <Text className="mb-2 text-sm font-medium text-gray-700">Note</Text>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Type your note here..."
              multiline
              maxLength={500}
              numberOfLines={4}
              editable={!isPending}
              className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-base"
              style={{ textAlignVertical: 'top', minHeight: 96 }}
            />
          </View>

          <View className="flex-row gap-3">
            <Pressable
              onPress={handleClose}
              disabled={isPending}
              className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3"
            >
              <Text className="text-center font-semibold text-gray-700">
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSubmit}
              disabled={isPending || !input.trim()}
              className="flex-1 rounded-lg bg-blue-500 px-4 py-3 disabled:opacity-50"
            >
              <Text className="text-center font-semibold text-white">
                {isPending ? 'Saving...' : 'Save'}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function EntryNotes({
  notes,
  accountId,
  txnId,
}: {
  notes: TransactionNote[];
  accountId: string;
  txnId: string;
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const router = useRouter();
  const { mutateAsync: addNote, isPending } = useAddNote();
  const { data: profile } = useGetProfile();
  const currentUserId = profile?.data?.id;

  const handleSend = useCallback(
    (content: string) => {
      toast.promise(
        addNote({
          accountId: accountId,
          content,
          txnId: txnId,
        }),
        {
          success: () => {
            setModalVisible(false);
            router.back();
            return 'Note added';
          },
          loading: 'Adding note...',
          error: (err: any) =>
            err?.response.data.message ?? 'Failed to add note',
        }
      );
    },
    [accountId, addNote, router, txnId]
  );

  const renderMessage = ({ item }: { item: TransactionNote }) => {
    const isCurrentUser = item.from.id === currentUserId;

    return (
      <View
        className={`mb-3 flex-row ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
      >
        <View
          className={`max-w-[75%] ${isCurrentUser ? 'items-end' : 'items-start'}`}
        >
          {!isCurrentUser && (
            <Text className="mb-1 ml-3 text-xs font-semibold text-gray-600">
              {item.from.firstName}
            </Text>
          )}
          <View
            className={`rounded-2xl px-4 py-2 ${isCurrentUser
                ? 'rounded-tr-sm bg-blue-500'
                : 'rounded-tl-sm bg-gray-200'
              }`}
          >
            <Text
              className={`${isCurrentUser ? 'text-white' : 'text-gray-900'}`}
            >
              {item.content}
            </Text>
          </View>
          <Text
            className={`mt-1 text-xs text-gray-500 ${isCurrentUser ? 'mr-2' : 'ml-2'}`}
          >
            {format(new Date(item.createdAt), 'MMM d, h:mm a')}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View className="mb-6 flex-1">
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        className="flex-1 px-3 pb-3"
        inverted={false}
        contentContainerStyle={{ paddingBottom: 8 }}
      />
      <View className="border-t border-gray-200 bg-white p-3">
        <Pressable
          onPress={() => setModalVisible(true)}
          className="rounded-lg bg-blue-500 px-4 py-3"
        >
          <Text className="text-center font-semibold text-white">Add Note</Text>
        </Pressable>
      </View>

      <AddNoteModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSend}
        isPending={isPending}
      />
    </View>
  );
}
