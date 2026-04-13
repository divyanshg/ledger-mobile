/* eslint-disable max-lines-per-function */
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
} from 'lucide-react-native';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Linking,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';

import { type LedgerEntry } from '@/api/ledger';
import { useGetDownloadUrl } from '@/api/upload';
import { type Attachment, isImageMimeType } from '@/api/upload/types';
import { BaseView, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PREVIEW_WIDTH = SCREEN_WIDTH - 24;

export default function EntryAttachmentsScreen() {
  const { mutateAsync: getDownloadUrl } = useGetDownloadUrl();
  const params = useLocalSearchParams<{ entry: string }>();
  const entry = useMemo(() => {
    try {
      return JSON.parse(params.entry) as LedgerEntry;
    } catch {
      return null;
    }
  }, [params.entry]);

  const attachments = entry?.attachments ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [loadingAttachmentId, setLoadingAttachmentId] = useState<string | null>(
    null
  );
  const sliderRef = useRef<FlatList<Attachment>>(null);
  // Refs prevent re-creating the callback when signedUrls state changes,
  // which avoids concurrent duplicate fetches on Android (more frequent re-renders).
  const signedUrlsCacheRef = useRef<Record<string, string>>({});
  const fetchingRef = useRef<Set<string>>(new Set());

  const getAttachmentSignedUrl = useCallback(
    async (attachment: Attachment) => {
      const cachedUrl = signedUrlsCacheRef.current[attachment.id];
      if (cachedUrl) return cachedUrl;

      // Prevent duplicate concurrent fetches for the same attachment
      if (fetchingRef.current.has(attachment.id)) return null;

      fetchingRef.current.add(attachment.id);
      setLoadingAttachmentId(attachment.id);
      try {
        const response = await getDownloadUrl({ fileKey: attachment.fileKey });
        if (!response.downloadUrl) return null;
        signedUrlsCacheRef.current[attachment.id] = response.downloadUrl;
        setSignedUrls((prev) => ({
          ...prev,
          [attachment.id]: response.downloadUrl,
        }));
        return response.downloadUrl;
      } catch {
        return null;
      } finally {
        fetchingRef.current.delete(attachment.id);
        setLoadingAttachmentId((prev) =>
          prev === attachment.id ? null : prev
        );
      }
    },
    [getDownloadUrl] // stable — no signedUrls dependency
  );

  const activeAttachment = attachments[activeIndex];

  useEffect(() => {
    if (!activeAttachment) return;
    void getAttachmentSignedUrl(activeAttachment);
  }, [activeAttachment, getAttachmentSignedUrl]);

  const onSliderScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const nextIndex = Math.round(
      event.nativeEvent.contentOffset.x / PREVIEW_WIDTH
    );
    if (nextIndex !== activeIndex) {
      setActiveIndex(nextIndex);
    }
  };

  const jumpToAttachment = (index: number) => {
    sliderRef.current?.scrollToIndex({ index, animated: true });
    setActiveIndex(index);
  };

  const openAttachmentExternally = async () => {
    if (!activeAttachment) return;
    const url = await getAttachmentSignedUrl(activeAttachment);
    if (!url) return;
    await Linking.openURL(url);
  };

  const renderPreviewSlide = ({ item }: { item: Attachment }) => {
    const isImage = isImageMimeType(item.mimeType);
    const imageUrl = signedUrls[item.id];
    const isLoadingCurrent = loadingAttachmentId === item.id;

    return (
      <View style={{ width: PREVIEW_WIDTH }} className="items-center px-1">
        <View className="h-[340px] w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          {isImage ? (
            imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                recyclingKey={item.id}
                style={{ width: '100%', height: '100%' }}
                contentFit="contain"
                cachePolicy="memory-disk"
              />
            ) : (
              <View className="items-center">
                {isLoadingCurrent ? (
                  <ActivityIndicator size="small" color="#475569" />
                ) : (
                  <ImageIcon size={32} color="#64748b" />
                )}
                <Text className="mt-2 text-sm text-slate-600">
                  Loading image...
                </Text>
              </View>
            )
          ) : (
            <View className="items-center px-4">
              <FileText size={54} color="#dc2626" />
              <Text className="mt-3 text-center text-sm font-semibold text-slate-700">
                PDF preview not supported in-app
              </Text>
              <ButtonLike onPress={openAttachmentExternally} label="Open PDF" />
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <BaseView>
      <ScreenHeader title="Attachments" />

      {!entry ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-red-600">
            Unable to load attachments.
          </Text>
        </View>
      ) : attachments.length === 0 ? (
        <View className="flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6">
          <Text className="text-base font-semibold text-slate-700">
            No attachments
          </Text>
          <Text className="mt-1 text-center text-sm text-slate-500">
            This entry does not have any attached files.
          </Text>
        </View>
      ) : (
        <View className="flex-1">
          <View className="mb-3 flex-row items-center justify-between rounded-xl bg-slate-100 px-3 py-2">
            <Text className="text-sm font-semibold text-slate-700">
              Swipe to browse attachments
            </Text>
            <Text className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-600">
              {activeIndex + 1}/{attachments.length}
            </Text>
          </View>

          <FlatList
            ref={sliderRef}
            data={attachments}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            renderItem={renderPreviewSlide}
            onMomentumScrollEnd={onSliderScrollEnd}
            extraData={signedUrls}
            getItemLayout={(_, index) => ({
              length: PREVIEW_WIDTH,
              offset: PREVIEW_WIDTH * index,
              index,
            })}
            className="grow-0"
          />

          <View className="mt-4 h-[96px]">
            <FlatList
              data={attachments}
              horizontal
              keyExtractor={(item) => `thumb-${item.id}`}
              showsHorizontalScrollIndicator={false}
              extraData={signedUrls}
              contentContainerStyle={{ paddingHorizontal: 2 }}
              renderItem={({ item, index }) => {
                const isActive = index === activeIndex;
                const isImage = isImageMimeType(item.mimeType);
                const thumbUri = signedUrls[item.id];

                return (
                  <Pressable
                    onPress={() => jumpToAttachment(index)}
                    className={`mr-2 h-[86px] w-[76px] overflow-hidden rounded-lg border ${isActive
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 bg-white'
                      }`}
                  >
                    <View className="h-[58px] items-center justify-center bg-slate-100">
                      {isImage && thumbUri ? (
                        <Image
                          source={{ uri: thumbUri }}
                          recyclingKey={`thumb-${item.id}`}
                          style={{ width: '100%', height: '100%' }}
                          contentFit="cover"
                          cachePolicy="memory-disk"
                        />
                      ) : isImage ? (
                        <ImageIcon size={18} color="#64748b" />
                      ) : (
                        <FileText size={18} color="#dc2626" />
                      )}
                    </View>
                    <View className="flex-1 items-center justify-center px-1">
                      <Text
                        className="text-[10px] text-slate-600"
                        numberOfLines={1}
                      >
                        {index + 1}
                      </Text>
                    </View>
                  </Pressable>
                );
              }}
            />
          </View>

          <View className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
            <Text className="text-sm font-semibold text-slate-900">
              Uploaded at
            </Text>
            <Text className="mt-1 text-xs text-slate-500">
              {activeAttachment?.uploadedAt
                ? new Date(activeAttachment.uploadedAt).toLocaleString()
                : ''}
            </Text>

            <Pressable
              onPress={openAttachmentExternally}
              className="mt-3 flex-row items-center justify-center rounded-md bg-slate-900 py-2"
            >
              <ExternalLink size={14} color="#fff" />
              <Text className="ml-2 text-sm font-semibold text-white">
                Open Original File
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </BaseView>
  );
}

function ButtonLike({
  onPress,
  label,
}: {
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="mt-4 flex-row items-center rounded-md bg-slate-900 px-4 py-2"
    >
      <ExternalLink size={14} color="#fff" />
      <Text className="ml-2 text-sm font-semibold text-white">{label}</Text>
    </Pressable>
  );
}
