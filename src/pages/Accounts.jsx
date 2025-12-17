import { useEffect, useState } from 'react';
import { accountsAPI } from '@/utils/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency } from '@/lib/utils';
import { Plus, ArrowLeftRight, ArrowDown, ArrowUp } from 'lucide-react';
import { logger } from '@/utils/logger';

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('cashIn'); // cashIn, cashOut, transfer, createAccount
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    personName: '',
    date: new Date().toISOString().split('T')[0],
    toAccountId: '',
    transferType: 'Transfer',
    accountName: '',
    initialBalance: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await accountsAPI.getAll();
      setAccounts(response.data.accounts || []);
    } catch (error) {
      logger.error('Error fetching accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type, account = null) => {
    setModalType(type);
    setSelectedAccount(account);
    setIsModalOpen(true);
    setFormData({
      amount: '',
      description: '',
      personName: '',
      date: new Date().toISOString().split('T')[0],
      toAccountId: '',
      transferType: 'Transfer',
      accountName: '',
      initialBalance: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'createAccount') {
        await accountsAPI.create({
          name: formData.accountName,
          balance: parseFloat(formData.initialBalance) || 0,
        });
      } else if (modalType === 'transfer') {
        await accountsAPI.transfer({
          fromAccountId: selectedAccount._id,
          toAccountId: formData.toAccountId,
          amount: parseFloat(formData.amount),
          description: formData.description,
          date: formData.date,
          transferType: formData.transferType,
        });
      } else if (modalType === 'cashIn') {
        await accountsAPI.cashIn(selectedAccount._id, {
          amount: parseFloat(formData.amount),
          description: formData.description,
          personName: formData.personName,
          date: formData.date,
        });
      } else if (modalType === 'cashOut') {
        await accountsAPI.cashOut(selectedAccount._id, {
          amount: parseFloat(formData.amount),
          description: formData.description,
          personName: formData.personName,
          date: formData.date,
        });
      }
      setIsModalOpen(false);
      fetchAccounts();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Accounts</h1>
        <div className="flex gap-2">
          <Button 
            onClick={() => handleOpenModal('createAccount')}
            variant="default"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Account
          </Button>
          <Button 
            onClick={() => accountsAPI.initialize().then(fetchAccounts)}
            variant="outline"
          >
            Initialize Accounts
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {accounts.map((account) => (
          <Card key={account._id}>
            <CardHeader>
              <CardTitle>{account.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Balance</p>
                  <p
                    className={`text-2xl font-bold ${
                      account.balance >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {formatCurrency(account.balance)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenModal('cashIn', account)}
                  >
                    <ArrowDown className="h-4 w-4 mr-1" />
                    Cash In
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenModal('cashOut', account)}
                  >
                    <ArrowUp className="h-4 w-4 mr-1" />
                    Cash Out
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenModal('transfer', account)}
                  >
                    <ArrowLeftRight className="h-4 w-4 mr-1" />
                    Transfer
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          modalType === 'createAccount'
            ? 'Create New Account'
            : modalType === 'cashIn'
            ? `Cash In - ${selectedAccount?.name}`
            : modalType === 'cashOut'
            ? `Cash Out - ${selectedAccount?.name}`
            : `Transfer from ${selectedAccount?.name}`
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalType === 'createAccount' && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">Account Name</label>
                <Input
                  value={formData.accountName}
                  onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                  placeholder="Enter account name"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Initial Balance (optional)</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.initialBalance}
                  onChange={(e) => setFormData({ ...formData, initialBalance: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </>
          )}
          {modalType === 'transfer' && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">Transfer Type</label>
                <select
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                  value={formData.transferType}
                  onChange={(e) => setFormData({ ...formData, transferType: e.target.value })}
                  required
                >
                  <option value="Transfer">Transfer</option>
                  <option value="Transfer Loan">Loan</option>
                  <option value="Transfer Other">Other (e.g., Bike Payment)</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">To Account</label>
                <select
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                  value={formData.toAccountId}
                  onChange={(e) => setFormData({ ...formData, toAccountId: e.target.value })}
                  required
                >
                  <option value="">Select account</option>
                  {accounts
                    .filter((acc) => acc._id !== selectedAccount?._id)
                    .map((acc) => (
                      <option key={acc._id} value={acc._id}>
                        {acc.name}
                      </option>
                    ))}
                </select>
              </div>
            </>
          )}
          <div>
            <label className="text-sm font-medium mb-2 block">Amount</label>
            <Input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Description</label>
            <Input
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          {modalType !== 'transfer' && (
            <div>
              <label className="text-sm font-medium mb-2 block">Person Name</label>
              <Input
                value={formData.personName}
                onChange={(e) => setFormData({ ...formData, personName: e.target.value })}
              />
            </div>
          )}
          <div>
            <label className="text-sm font-medium mb-2 block">Date</label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

