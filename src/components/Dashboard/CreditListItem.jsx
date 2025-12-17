import { formatCurrency, formatDate } from '@/lib/utils';

/**
 * Reusable credit list item component
 * Displays credit information in a consistent format
 */
export const CreditListItem = ({ credit }) => {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
      <div className="flex-1">
        <p className="font-medium">
          {credit.bikeId?.bikeName || 'Unknown Bike'}
        </p>
        <div className="text-sm text-muted-foreground space-y-1 mt-1">
          <p>Buyer: {credit.buyerName}</p>
          <p>
            Total: {formatCurrency(credit.totalAmount)} |
            Paid: {formatCurrency(credit.totalAmount - credit.remainingAmount)} |
            Remaining: {formatCurrency(credit.remainingAmount)}
          </p>
          {credit.dueDate && (
            <p>Due Date: {formatDate(credit.dueDate)}</p>
          )}
          <p className="capitalize">Status: {credit.status}</p>
        </div>
      </div>
      <div className="text-right ml-4">
        <p className="font-bold text-orange-600 text-lg">
          {formatCurrency(credit.remainingAmount)}
        </p>
        <p className="text-xs text-muted-foreground">Outstanding</p>
      </div>
    </div>
  );
};

