/* eslint-disable max-lines-per-function */
import { format } from 'date-fns';
import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { type AdjustedTransaction } from '@/api/ledger';
import { type Attachment, type LocalAttachment } from '@/api/upload';
import {
  AttachmentThumbnail,
  AttachmentViewer,
} from '@/components/attachments';
import { Text, View } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import { formatAmount } from '@/lib/utils';

function PurchaseAllocationItem({
  allocation,
}: {
  allocation: AdjustedTransaction['paymentAllocations'][number];
}) {
  return (
    <View style={styles.allocationCard}>
      <View style={styles.allocationRow}>
        <Text style={styles.label}>Payment Date</Text>
        <Text style={styles.value}>
          {format(new Date(allocation.paymentDate), 'dd MMM yyyy · hh:mm a')}
        </Text>
      </View>
      <View style={styles.allocationRow}>
        <Text style={styles.label}>Amount</Text>
        <Text style={[styles.value, styles.amountText]}>
          {formatAmount(allocation.amount, 'currency', 0)}
        </Text>
      </View>
      <View style={styles.allocationRow}>
        <Text style={styles.label}>Payment Mode</Text>
        <Text style={styles.value}>{allocation.paymentMode}</Text>
      </View>
      {allocation.reference && (
        <View style={styles.allocationRow}>
          <Text style={styles.label}>Reference</Text>
          <Text style={styles.value}>{allocation.reference}</Text>
        </View>
      )}
    </View>
  );
}

function TransactionDetails() {
  const params = useLocalSearchParams<{ id: string }>();
  const transaction = JSON.parse(params.id) as unknown as AdjustedTransaction;

  // Attachment viewer state
  const [viewingAttachment, setViewingAttachment] = useState<
    LocalAttachment | Attachment | null
  >(null);

  return (
    <View style={styles.container}>
      <View style={styles.header} className="ios:pt-[56px] android:pt-[40px]">
        <ScreenHeader
          title="Purchase Allocations"
          backBtnEnabled={true}
          darkMode
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Transaction Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Transaction Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Date</Text>
            <Text style={styles.value}>
              {format(
                new Date(transaction.transactionDate ?? transaction.createdAt),
                'dd MMM yyyy · hh:mm a'
              )}
            </Text>
          </View>

          {transaction.description && (
            <View style={styles.summaryRow}>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.value}>{transaction.description}</Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Total Amount</Text>
            <Text style={[styles.value, styles.totalAmount]}>
              {formatAmount(transaction.amount, 'currency', 0)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Pending</Text>
            <Text style={[styles.value, styles.pendingAmount]}>
              {formatAmount(transaction.pending, 'currency', 0)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Paid</Text>
            <Text style={[styles.value, styles.paidAmount]}>
              {formatAmount(transaction.paid, 'currency', 0)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Type</Text>
            <Text style={styles.value}>{transaction.type}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Bill Type</Text>
            <Text style={styles.value}>{transaction.billType}</Text>
          </View>

          {transaction.reference && (
            <View style={styles.summaryRow}>
              <Text style={styles.label}>Reference</Text>
              <Text style={styles.value}>{transaction.reference}</Text>
            </View>
          )}
        </View>

        {/* Attachments */}
        {transaction.attachments && transaction.attachments.length > 0 && (
          <View style={styles.allocationsSection}>
            <Text style={styles.sectionTitle}>
              Attachments ({transaction.attachments.length})
            </Text>
            <View style={styles.attachmentsGrid}>
              {transaction.attachments.map((attachment) => (
                <AttachmentThumbnail
                  key={attachment.id}
                  attachment={attachment}
                  onPress={() => setViewingAttachment(attachment)}
                  showRemove={false}
                  size="large"
                />
              ))}
            </View>
          </View>
        )}

        {/* Payment Allocations */}
        <View style={styles.allocationsSection}>
          <Text style={styles.sectionTitle}>
            Purchase Allocations ({transaction.paymentAllocations.length})
          </Text>

          {transaction.paymentAllocations.length > 0 ? (
            transaction.paymentAllocations.map((allocation) => (
              <PurchaseAllocationItem
                key={allocation.paymentId}
                allocation={allocation}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No purchase allocations found</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Attachment Viewer Modal */}
      <AttachmentViewer
        attachment={viewingAttachment}
        visible={viewingAttachment !== null}
        onClose={() => setViewingAttachment(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#1e40af',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  allocationsSection: {
    marginBottom: 16,
  },
  attachmentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  allocationCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  allocationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
    flex: 1,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e40af',
  },
  pendingAmount: {
    color: '#dc2626',
  },
  paidAmount: {
    color: '#059669',
  },
  amountText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#059669',
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    backgroundColor: '#fff',
  },
});

export default TransactionDetails;
