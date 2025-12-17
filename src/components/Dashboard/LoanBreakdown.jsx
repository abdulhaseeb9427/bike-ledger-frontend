import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Receipt } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

/**
 * Loan Breakdown Card
 * Displays loan details by account
 */
export const LoanBreakdown = ({ accounts, loanAmountsByAccount, totalLoans }) => {
  if (totalLoans === 0) {
    return null;
  }

  const accountsWithLoans = accounts.filter(account => {
    const accountId = account._id;
    const loanAmount = loanAmountsByAccount?.[accountId] || 0;
    return loanAmount > 0;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Loan Details by Account
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Total Loans: {formatCurrency(totalLoans || 0)}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {accountsWithLoans.map((account) => {
            const accountId = account._id;
            const loanAmount = loanAmountsByAccount?.[accountId] || 0;

            return (
              <div
                key={account._id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted"
              >
                <div>
                  <p className="font-medium">{account.name}</p>
                  <p className="text-sm text-muted-foreground">Loan (Owed)</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-orange-600 text-lg">
                    {formatCurrency(loanAmount)}
                  </p>
                </div>
              </div>
            );
          })}
          {accountsWithLoans.length === 0 && (
            <p className="text-center text-muted-foreground py-4">
              No loans recorded
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

