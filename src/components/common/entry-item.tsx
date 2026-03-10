/* eslint-disable max-lines-per-function */
import { format } from 'date-fns';
import { Link } from 'expo-router';
import { Paperclip } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { type LedgerEntry } from '@/api/ledger';
import { formatAmount, formatAmountFull } from '@/lib/utils';

import RoleGate from '../role-gate';
import { Text } from '../ui';

// Helper function to keep your JSX clean
const getDynamicFontSize = (
  text: string,
  defaultSize: number,
  mediumSize: number,
  smallSize: number
) => {
  const len = text.length;
  if (len > 12) return smallSize;
  if (len > 10) return mediumSize;
  return defaultSize;
};

function EntryItem({
  entry,
  clickable = true,
}: {
  entry: LedgerEntry;
  clickable: boolean;
}) {
  const shouldFlash = clickable && !entry?.isApproved;
  const flashAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (shouldFlash) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(flashAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
          Animated.timing(flashAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      flashAnim.stopAnimation();
    }
  }, [flashAnim, shouldFlash]);

  if (!entry) return null;

  const creditBackgroundColor = shouldFlash
    ? flashAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['#e4f7f1', '#fff6cc'], // light green ↔ light yellow flash
    })
    : '#e4f7f1';

  const debitBackgroundColor = shouldFlash
    ? flashAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['#fce8e8', '#fff6cc'], // light red ↔ light yellow flash
    })
    : '#fce8e8';

  const hasAttachment =
    entry.attachments?.length && entry.attachments.length > 0;

  // Pre-calculate formatted amounts to avoid running the function multiple times
  const formattedCredit = formatAmountFull(entry.credit);
  const formattedDebit = formatAmountFull(entry.debit);
  const formattedBalance = formatAmountFull(entry.balance);

  const content = (
    <Animated.View style={[styles.container]}>
      <View style={styles.leftSection}>
        <View className="">
          <View className="flex flex-row items-center justify-start gap-x-1">
            <Text size="sm" style={styles.dateText}>
              {format(new Date(entry.createdAt), 'hh:mm a')}
            </Text>
            {entry.stage === 'C' && (
              <View className="w-4 rounded bg-blue-50 px-0.5 text-center">
                <Text
                  size="xs"
                  className="text-center font-medium text-blue-700"
                >
                  F
                </Text>
              </View>
            )}
            {hasAttachment && (
              <View className="flex flex-row items-center gap-x-1 rounded-md text-center">
                <Text>⋅</Text> <Paperclip size={10} />
              </View>
            )}
          </View>
        </View>

        {/* Dynamic Balance Display */}
        <View className="mt-2 self-start rounded-sm bg-blue-50 p-1">
          <Text
            className="font-medium text-blue-500"
            style={{
              fontSize: getDynamicFontSize(formattedBalance, 12, 11, 10),
            }} // 12 is equivalent to Tailwind's text-xs
          >
            Bal: {formattedBalance}
          </Text>
        </View>

        <Text
          numberOfLines={2}
          ellipsizeMode="tail"
          style={styles.descriptionText}
        >
          {entry.description ?? ''}
        </Text>
      </View>

      <View style={[styles.rightSection]}>
        {/* Credit Section */}
        <Animated.View
          style={[styles.amountBox, { backgroundColor: creditBackgroundColor }]}
        >
          <RoleGate allowRoles={['ADMIN', 'USER']}>
            <Text
              style={[
                styles.amountText,
                {
                  color: '#059669',
                  fontSize: getDynamicFontSize(formattedCredit, 15, 13, 12),
                },
              ]}
            >
              {formattedCredit}
            </Text>
          </RoleGate>
        </Animated.View>

        {/* Debit Section */}
        <Animated.View
          style={[styles.amountBox, { backgroundColor: debitBackgroundColor }]}
        >
          <RoleGate allowRoles={['ADMIN', 'USER']}>
            <Text
              style={[
                styles.amountText,
                {
                  color: '#dc2626',
                  fontSize: getDynamicFontSize(formattedDebit, 15, 13, 12),
                },
              ]}
            >
              {formattedDebit}
            </Text>
          </RoleGate>
        </Animated.View>
      </View>
    </Animated.View>
  );

  return clickable ? (
    <Link
      href={{
        pathname: '/entries/[entry]',
        params: { entry: JSON.stringify(entry) } as any,
      }}
    >
      {content}
    </Link>
  ) : (
    <View>{content}</View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  leftSection: {
    width: '50%',
    paddingVertical: 8,
    paddingLeft: 10,
  },
  rightSection: {
    flexDirection: 'row',
    width: '50%',
    height: '100%',
  },
  amountBox: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  descriptionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    textTransform: 'capitalize',
    marginTop: 4,
  },
  amountText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default EntryItem;
