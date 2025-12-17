import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { AccountListItem } from './AccountListItem';

/**
 * Accounts Tab Component
 * Displays all account balances
 */
export const AccountsTab = ({ accounts, loanAmountsByAccount }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Balances</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {accounts.map((account) => (
            <AccountListItem
              key={account._id}
              account={account}
              loanAmountsByAccount={loanAmountsByAccount}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

