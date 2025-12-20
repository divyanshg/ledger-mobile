import { format } from 'date-fns';
import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { type BaseTransaction } from '@/api/ledger';
import { formatAmount } from '@/lib/utils';

function HistoryItem(transaction: BaseTransaction) {
  return (
    <Pressable style={{ marginBottom: 8 }}>
      <Animated.View style={[styles.container, { backgroundColor: '#fff' }]}>
        <View style={styles.leftSection}>
          <Text style={styles.dateText}>
            {format(new Date(transaction.createdAt), 'dd MMM yyyy · hh:mm a')}
          </Text>

          <Text style={styles.descriptionText}>
            {transaction.description ?? ''}
          </Text>
        </View>

        <View style={styles.rightSection}>
          <View style={[styles.amountBox]}>
            <Text style={[styles.amountText, { color: '#000' }]}>
              {formatAmount(transaction.amount, 'currency', 0)}
            </Text>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  leftSection: {
    width: '50%',
    paddingVertical: 16,
    paddingLeft: 16,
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
    fontWeight: '500',
    color: '#374151',
  },
  descriptionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textTransform: 'capitalize',
    marginTop: 4,
  },
  amountText: {
    fontSize: 18,
    fontWeight: '600',
  },
});

export default HistoryItem;
