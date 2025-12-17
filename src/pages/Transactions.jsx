import { useEffect, useState } from 'react';
import { transactionsAPI, accountsAPI } from '@/utils/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Search, Filter } from 'lucide-react';
import { logger } from '@/utils/logger';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [filters, setFilters] = useState({
    accountId: '',
    type: '',
    search: '',
    startDate: '',
    endDate: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [filters]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.accountId) params.accountId = filters.accountId;
      if (filters.type) params.type = filters.type;
      if (filters.search) params.search = filters.search;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      params.limit = 100;

      const response = await transactionsAPI.getAll(params);
      setTransactions(response.data.transactions || []);
    } catch (error) {
      logger.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      const response = await accountsAPI.getAll();
      setAccounts(response.data.accounts || []);
    } catch (error) {
      logger.error('Error fetching accounts:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Transactions Ledger</h1>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Search</label>
              <Input
                placeholder="Search..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Account</label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                value={filters.accountId}
                onChange={(e) => setFilters({ ...filters, accountId: e.target.value })}
              >
                <option value="">All Accounts</option>
                {accounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Type</label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              >
                <option value="">All Types</option>
                <option value="Cash In">Cash In</option>
                <option value="Cash Out">Cash Out</option>
                <option value="Transfer">Transfer</option>
                <option value="Transfer Loan">Transfer Loan</option>
                <option value="Transfer Other">Transfer Other</option>
                <option value="Bank Entry">Bank Entry</option>
                <option value="Online Payment">Online Payment</option>
                <option value="Credit Payment">Credit Payment</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Start Date</label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">End Date</label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {transactions.map((transaction) => (
          <Card key={transaction._id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{transaction.type}</span>
                    <span className="text-sm text-muted-foreground">
                      {transaction.accountId?.name}
                    </span>
                  </div>
                  {transaction.description && (
                    <p className="text-sm text-muted-foreground">{transaction.description}</p>
                  )}
                  <div className="flex gap-4 text-sm">
                    {transaction.personName && (
                      <span>
                        <span className="text-muted-foreground">Person:</span> {transaction.personName}
                      </span>
                    )}
                    {transaction.relatedAccountId && (
                      <span>
                        <span className="text-muted-foreground">To/From:</span>{' '}
                        {transaction.relatedAccountId.name}
                      </span>
                    )}
                    <span>
                      <span className="text-muted-foreground">Date:</span> {formatDate(transaction.date)}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-xl font-bold ${
                      transaction.type === 'Cash In' ||
                      transaction.type === 'Online Payment' ||
                      transaction.type === 'Credit Payment' ||
                      transaction.type === 'Bank Entry'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {transaction.type === 'Cash Out' ||
                    transaction.type === 'Withdrawal' ||
                    transaction.type === 'Transfer' ||
                    transaction.type === 'Transfer Loan' ||
                    transaction.type === 'Transfer Other'
                      ? '-'
                      : '+'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {transactions.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No transactions found
        </div>
      )}
    </div>
  );
}

