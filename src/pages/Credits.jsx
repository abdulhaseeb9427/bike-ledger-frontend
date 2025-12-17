import { useEffect, useState } from 'react';
import { creditsAPI, accountsAPI } from '@/utils/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Plus, DollarSign } from 'lucide-react';
import { logger } from '@/utils/logger';

export default function Credits() {
  const [credits, setCredits] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedCredit, setSelectedCredit] = useState(null);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    accountId: '',
    notes: '',
    paymentDate: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCredits();
    fetchAccounts();
  }, []);

  const fetchCredits = async () => {
    try {
      const response = await creditsAPI.getAll();
      setCredits(response.data.credits || []);
    } catch (error) {
      logger.error('Error fetching credits:', error);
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

  const handleOpenPaymentModal = (credit) => {
    setSelectedCredit(credit);
    setPaymentData({
      amount: '',
      accountId: credit.accountId?._id || '',
      notes: '',
      paymentDate: new Date().toISOString().split('T')[0],
    });
    setIsPaymentModalOpen(true);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      await creditsAPI.addPayment(selectedCredit._id, {
        ...paymentData,
        amount: parseFloat(paymentData.amount),
      });
      setIsPaymentModalOpen(false);
      fetchCredits();
    } catch (error) {
      alert(error.response?.data?.message || 'Payment failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  const pendingCredits = credits.filter((c) => c.status !== 'Paid');
  const paidCredits = credits.filter((c) => c.status === 'Paid');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Credits (Udhaar)</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(
                pendingCredits.reduce((sum, c) => sum + (c.remainingAmount || 0), 0)
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Pending Credits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCredits.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Paid Credits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{paidCredits.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Pending Credits</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingCredits.map((credit) => (
            <Card key={credit._id}>
              <CardHeader>
                <CardTitle>{credit.bikeId?.bikeName || 'N/A'}</CardTitle>
                <p className="text-sm text-muted-foreground">Buyer: {credit.buyerName}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Amount:</span>
                    <span className="font-medium">{formatCurrency(credit.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Remaining:</span>
                    <span className="font-bold text-orange-600">
                      {formatCurrency(credit.remainingAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="font-medium">{credit.status}</span>
                  </div>
                  {credit.dueDate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Due Date:</span>
                      <span>{formatDate(credit.dueDate)}</span>
                    </div>
                  )}
                  {credit.payments && credit.payments.length > 0 && (
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-xs text-muted-foreground mb-1">Payments:</p>
                      {credit.payments.map((payment, idx) => (
                        <div key={idx} className="flex justify-between text-xs">
                          <span>{formatDate(payment.paymentDate)}</span>
                          <span>{formatCurrency(payment.amount)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  className="w-full mt-4"
                  onClick={() => handleOpenPaymentModal(credit)}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Add Payment
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {paidCredits.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Paid Credits</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paidCredits.map((credit) => (
              <Card key={credit._id} className="opacity-75">
                <CardHeader>
                  <CardTitle>{credit.bikeId?.bikeName || 'N/A'}</CardTitle>
                  <p className="text-sm text-muted-foreground">Buyer: {credit.buyerName}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Amount:</span>
                      <span className="font-medium">{formatCurrency(credit.totalAmount)}</span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Status:</span>
                      <span className="font-bold">{credit.status}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={`Add Payment - ${selectedCredit?.buyerName}`}
      >
        <form onSubmit={handlePayment} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Amount</label>
            <Input
              type="number"
              step="0.01"
              max={selectedCredit?.remainingAmount}
              value={paymentData.amount}
              onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Remaining: {formatCurrency(selectedCredit?.remainingAmount || 0)}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Account</label>
            <select
              className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
              value={paymentData.accountId}
              onChange={(e) => setPaymentData({ ...paymentData, accountId: e.target.value })}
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
            <label className="text-sm font-medium mb-2 block">Payment Date</label>
            <Input
              type="date"
              value={paymentData.paymentDate}
              onChange={(e) => setPaymentData({ ...paymentData, paymentDate: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Notes</label>
            <Input
              value={paymentData.notes}
              onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setIsPaymentModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Payment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

