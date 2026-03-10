type TransactionSMSData = {
  type: 'PURCHASE' | 'PAYMENT';
  amount: number;
  description: string;
  date?: Date;
};

/**
 * Formats amount with Indian Rupee symbol
 */
function formatAmount(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Formats date in readable format
 */
function formatDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Generates SMS message for transaction notification
 */
export function generateTransactionSMS(data: TransactionSMSData): string {
  const { type, amount, description, date = new Date() } = data;

  const typeLabel = type === 'PURCHASE' ? 'Purchase' : 'Payment';
  const formattedAmount = formatAmount(amount);
  const formattedDate = formatDate(date);

  return `RightKhata Entry Notification

Type: ${typeLabel}
Amount: ${formattedAmount}
Description: ${description}
Date: ${formattedDate}

Thank you for your business!`;
}
