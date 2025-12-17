import { formatCurrency } from '@/lib/utils';

/**
 * Reusable account list item component
 * Displays account balance information
 */
export const AccountListItem = ({ account, loanAmountsByAccount }) => {
  const hasLoanTransactions = (loanAmountsByAccount?.[account._id] || 0) > 0;
  const balance = account.balance || 0;
  const loanAmount = hasLoanTransactions ? Math.abs(balance) : 0;
  const hasLoan = hasLoanTransactions && balance > 0;

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
      <div>
        <p className="font-medium">{account.name}</p>
        <p className="text-sm text-muted-foreground">
          {hasLoan ? 'Loan (Owed)' : 'Balance'}
        </p>
      </div>
      <div className="text-right">
        <p
          className={`font-bold ${
            hasLoan ? 'text-orange-600' : balance >= 0 ? 'text-green-600' : 'text-orange-600'
          }`}
        >
          {formatCurrency(Math.abs(balance))}
          {hasLoan && (
            <span className="text-xs block text-muted-foreground">
              (Loan: {formatCurrency(loanAmount)})
            </span>
          )}
        </p>
      </div>
    </div>
  );
};

