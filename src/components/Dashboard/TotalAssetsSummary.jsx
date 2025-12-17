import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Calculator } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

/**
 * Total Assets Summary Card
 * Displays stock value, outstanding credits, account balances, and grand total
 */
export const TotalAssetsSummary = ({ stockValue, totalOutstandingCredits, totalAccountBalances, grandTotal, stockBikesCount }) => {
  return (
    <Card className="border-2 border-primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Calculator className="h-5 w-5" />
          Total Assets Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div className="p-3 sm:p-4 rounded-lg bg-muted">
              <p className="text-xs sm:text-sm text-muted-foreground mb-1">Stock Value</p>
              <p className="text-xl sm:text-2xl font-bold text-blue-600 break-words">
                {formatCurrency(stockValue || 0)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {stockBikesCount} bike{stockBikesCount !== 1 ? 's' : ''} available for sale
              </p>
            </div>
            <div className="p-3 sm:p-4 rounded-lg bg-muted">
              <p className="text-xs sm:text-sm text-muted-foreground mb-1">Outstanding Credits</p>
              <p className="text-xl sm:text-2xl font-bold text-orange-600 break-words">
                {formatCurrency(totalOutstandingCredits || 0)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Money to be received
              </p>
            </div>
            <div className="p-3 sm:p-4 rounded-lg bg-muted sm:col-span-2 lg:col-span-1">
              <p className="text-xs sm:text-sm text-muted-foreground mb-1">Account Balances</p>
              <p className="text-xl sm:text-2xl font-bold text-green-600 break-words">
                {formatCurrency(totalAccountBalances || 0)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Cash in all accounts
              </p>
            </div>
          </div>
          <div className="pt-4 border-t">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-base sm:text-lg font-semibold">Grand Total</span>
              <span className="text-2xl sm:text-3xl font-bold text-primary break-words">
                {formatCurrency(grandTotal || 0)}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">
              Total amount you have right now (Stock + Outstanding + Accounts)
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

