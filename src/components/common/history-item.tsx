import { format } from 'date-fns';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type BaseTransaction } from '@/api/ledger';
import { formatAmount } from '@/lib/utils';

function HistoryItem(transaction: BaseTransaction) {
  // Logic for color coding (Adjust based on your actual data structure)
  const isCredit =
    transaction.type?.toLowerCase() === 'credit' || transaction.amount > 0;
  const amountPrefix = isCredit ? '+' : '-';
  const amountColor = isCredit ? '#10b981' : '#ef4444';

  return (
    <Pressable
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}
    >
      <View style={styles.container}>
        <View style={styles.mainRow}>
          <View style={styles.infoSide}>
            <Text style={styles.descriptionText} numberOfLines={1}>
              {transaction.description || 'General Transaction'}
            </Text>
            <Text style={styles.dateText}>
              {format(
                new Date(transaction.createdAt),
                'MMM dd, yyyy • hh:mm a'
              )}
            </Text>
          </View>

          <View style={styles.amountSide}>
            <Text style={[styles.amountText, { color: amountColor }]}>
              {amountPrefix}
              {formatAmount(Math.abs(transaction.amount), 'currency', 0)}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.footerRow}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>
              {transaction.paymentMode || 'Cash'}
            </Text>
          </View>
          <Text style={styles.metaText}>
            {transaction.billType} • {transaction.type}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
    marginHorizontal: 16,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    // Subtle shadow for iOS
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.05,
    // shadowRadius: 8,
    // Elevation for Android
    // elevation: 2,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    marginBottom: 8,
  },
  mainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoSide: {
    flex: 1,
    paddingRight: 8,
  },
  amountSide: {
    alignItems: 'flex-end',
  },
  descriptionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 13,
    color: '#9ca3af',
  },
  amountText: {
    fontSize: 17,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginBottom: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tag: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  metaText: {
    fontSize: 12,
    color: '#9ca3af',
  },
});

export default HistoryItem;
