import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { type AdjustedTransaction } from '@/api/ledger';
import { useRoles } from '@/lib/providers/roles-provider';
import { formatAmount } from '@/lib/utils';

function TransactionItem(transaction: AdjustedTransaction) {
  const router = useRouter();
  const { activeRole } = useRoles();
  const isAdmin = activeRole === 'ADMIN' || activeRole === 'STAFF';

  const pendingColors = isAdmin
    ? { bg: '#FEF5F5', text: '#dc2626' }
    : { bg: '#F2FBF8', text: '#059669' };
  const paidColors = isAdmin
    ? { bg: '#F2FBF8', text: '#059669' }
    : { bg: '#FEF5F5', text: '#dc2626' };

  const handlePress = () => {
    router.push({
      pathname: '/transactions/[id]',
      params: { id: JSON.stringify(transaction) },
    });
  };

  return (
    <Pressable style={{ marginBottom: 0 }} onPress={handlePress}>
      <Animated.View style={[styles.container, { backgroundColor: '#fff' }]}>
        <View style={styles.leftSection}>
          <Text style={styles.dateText}>
            {format(
              new Date(transaction.transactionDate ?? transaction.createdAt),
              'dd MMM yy · hh:mm a'
            )}
          </Text>

          <Text
            style={styles.descriptionText}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {transaction.description ?? ''}
          </Text>

          <View className="mt-2 self-start rounded-sm bg-blue-50 px-1.5 py-0.5">
            <Text
              className="text-sm font-medium text-blue-500"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              Amt: {formatAmount(transaction.amount, 'currency', 0)}
            </Text>
          </View>
        </View>

        <View style={styles.rightSection}>
          <View style={[styles.amountBox, { backgroundColor: pendingColors.bg }]}>
            <Text
              style={[styles.amountText, { color: pendingColors.text }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.5}
            >
              {formatAmount(transaction.pending, 'currency', 0)}
            </Text>
          </View>
          <View style={[styles.amountBox, { backgroundColor: paidColors.bg }]}>
            <Text
              style={[styles.amountText, { color: paidColors.text }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.5}
            >
              {formatAmount(transaction.paid, 'currency', 0)}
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
    borderRadius: 0,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  leftSection: {
    width: '50%',
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 8, // Added padding to ensure text scaling triggers before hitting the middle boundary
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
    paddingVertical: 6,
    paddingHorizontal: 8,
    overflow: 'hidden', // Added to strictly enforce container boundaries for scaling
  },
  dateText: {
    fontSize: 12,
    fontWeight: '400',
    color: '#374151',
  },
  descriptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
    textTransform: 'capitalize',
    marginTop: 4,
  },
  amountText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default TransactionItem;
