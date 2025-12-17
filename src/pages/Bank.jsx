import { useEffect, useState } from 'react';
import { bankAPI, accountsAPI } from '@/utils/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, Search } from 'lucide-react';
import { logger } from '@/utils/logger';

export default function Bank() {
  const [bankEntries, setBankEntries] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    accountId: '',
    type: 'Deposit',
    amount: '',
    description: '',
    personName: '',
    bankName: '',
    transactionId: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBankEntries();
    fetchAccounts();
  }, [searchTerm]);

  const fetchBankEntries = async () => {
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      const response = await bankAPI.getAll(params);
      setBankEntries(response.data.bankEntries || []);
    } catch (error) {
      logger.error('Error fetching bank entries:', error);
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

  const handleOpenModal = (entry = null) => {
    if (entry) {
      setFormData({
        accountId: entry.accountId?._id || '',
        type: entry.type,
        amount: entry.amount,
        description: entry.description || '',
        personName: entry.personName || '',
        bankName: entry.bankName || '',
        transactionId: entry.transactionId || '',
        date: entry.date ? new Date(entry.date).toISOString().split('T')[0] : '',
      });
      setSelectedEntry(entry);
    } else {
      setFormData({
        accountId: '',
        type: 'Deposit',
        amount: '',
        description: '',
        personName: '',
        bankName: '',
        transactionId: '',
        date: new Date().toISOString().split('T')[0],
      });
      setSelectedEntry(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        amount: parseFloat(formData.amount),
      };

      if (selectedEntry) {
        await bankAPI.update(selectedEntry._id, data);
      } else {
        await bankAPI.create(data);
      }
      setIsModalOpen(false);
      fetchBankEntries();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;
    try {
      await bankAPI.delete(id);
      fetchBankEntries();
    } catch (error) {
      alert('Delete failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Bank & Online Payments</h1>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Entry
        </Button>
      </div>

      <div className="flex gap-4">
        <Input
          placeholder="Search entries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="space-y-4">
        {bankEntries.map((entry) => (
          <Card key={entry._id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{entry.type}</h3>
                    <span className="text-sm text-muted-foreground">
                      {entry.accountId?.name}
                    </span>
                  </div>
                  {entry.description && (
                    <p className="text-sm text-muted-foreground">{entry.description}</p>
                  )}
                  <div className="flex gap-4 text-sm">
                    {entry.bankName && (
                      <span>
                        <span className="text-muted-foreground">Bank:</span> {entry.bankName}
                      </span>
                    )}
                    {entry.personName && (
                      <span>
                        <span className="text-muted-foreground">Person:</span> {entry.personName}
                      </span>
                    )}
                    {entry.transactionId && (
                      <span>
                        <span className="text-muted-foreground">Txn ID:</span> {entry.transactionId}
                      </span>
                    )}
                    <span>
                      <span className="text-muted-foreground">Date:</span> {formatDate(entry.date)}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`text-2xl font-bold ${
                      entry.type === 'Deposit' ||
                      entry.type === 'Online Received' ||
                      entry.type === 'Customer Payment'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {entry.type === 'Withdrawal' ? '-' : '+'}
                    {formatCurrency(entry.amount)}
                  </p>
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenModal(entry)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(entry._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedEntry ? 'Edit Bank Entry' : 'Add Bank Entry'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Account</label>
            <select
              className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
              value={formData.accountId}
              onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
              required
            >
              <option value="">Select account</option>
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
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              required
            >
              <option value="Deposit">Deposit</option>
              <option value="Withdrawal">Withdrawal</option>
              <option value="Online Received">Online Received</option>
              <option value="Customer Payment">Customer Payment</option>
            </select>
          </div>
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Bank Name</label>
              <Input
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Transaction ID</label>
              <Input
                value={formData.transactionId}
                onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Person Name</label>
            <Input
              value={formData.personName}
              onChange={(e) => setFormData({ ...formData, personName: e.target.value })}
            />
          </div>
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
            <Button type="submit">{selectedEntry ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

