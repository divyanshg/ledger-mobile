/* eslint-disable max-lines-per-function */
import { format } from 'date-fns';
import { Link } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { type LedgerEntry } from '@/api/ledger';
import { useRoles } from '@/lib/providers/roles-provider';
import { formatAmount } from '@/lib/utils';

import RoleGate from '../role-gate';
import { colors } from '../ui';

function EntryItem({
  entry,
  clickable = true,
}: {
  entry: LedgerEntry;
  clickable: boolean;
}) {
  const { roles } = useRoles();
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

  const backgroundColor = shouldFlash
    ? flashAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#ffffff', '#fff6cc'], // white ↔ light yellow flash
      })
    : '#ffffff';

  if (!entry) return;

  const content = (
    <Animated.View style={[styles.container]}>
      <View style={styles.leftSection}>
        <Text style={styles.dateText}>
          {format(new Date(entry.createdAt), 'dd MMM yyyy · hh:mm a')}
        </Text>

        <Text style={styles.descriptionText}>{entry.description ?? ''}</Text>
      </View>

      <Animated.View style={[styles.rightSection, { backgroundColor }]}>
        <Animated.View
          style={[
            styles.amountBox,
            {
              backgroundColor:
                backgroundColor === '#ffffff'
                  ? colors.brand['dark-gray']
                  : (backgroundColor as never),
            },
          ]}
        >
          <Text style={[styles.amountText, { color: '#059669' }]}>
            <RoleGate allowRoles={['ADMIN']}>
              {formatAmount(entry.credit, 'currency', 0)}
            </RoleGate>
            <RoleGate allowRoles={['USER']}>
              {formatAmount(entry.debit, 'currency', 0)}
            </RoleGate>
          </Text>
        </Animated.View>
        <View style={[styles.amountBox]}>
          <Text style={[styles.amountText, { color: '#dc2626' }]}>
            <RoleGate allowRoles={['ADMIN']}>
              {formatAmount(entry.debit, 'currency', 0)}
            </RoleGate>
            <RoleGate allowRoles={['USER']}>
              {formatAmount(entry.credit, 'currency', 0)}
            </RoleGate>
          </Text>
        </View>
      </Animated.View>
    </Animated.View>
  );

  return clickable ? (
    <Link
      href={{
        pathname: '/entries/[entry]',
        params: { entry: JSON.stringify(entry) } as any,
      }}
      style={{ marginBottom: 8 }}
    >
      {content}
    </Link>
  ) : (
    <View style={{ marginBottom: 8 }}>{content}</View>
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
    fontSize: 16,
    fontWeight: '600',
  },
});

export default EntryItem;
