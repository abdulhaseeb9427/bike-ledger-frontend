import { useEffect, useState } from 'react';
import { bikesAPI, accountsAPI, uploadAPI, creditsAPI } from '@/utils/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { formatCurrency } from '@/lib/utils';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { logger } from '@/utils/logger';

export default function Bikes() {
  const [bikes, setBikes] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [credits, setCredits] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [selectedBike, setSelectedBike] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formData, setFormData] = useState({
    bikeName: '',
    purchasePrice: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    sellerName: '',
    extraExpenses: '',
    notes: '',
    accountId: '',
    images: [],
    partners: [],
    salePrice: '',
    buyerName: '',
    saleDate: '',
  });
  const [sellData, setSellData] = useState({
    salePrice: '',
    buyerName: '',
    saleDate: new Date().toISOString().split('T')[0],
    accountId: '',
    onCredit: false,
  });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBikes();
    fetchAccounts();
    fetchCredits();
  }, [statusFilter, searchTerm]);

  const fetchBikes = async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      const response = await bikesAPI.getAll(params);
      setBikes(response.data.bikes || []);
    } catch (error) {
      logger.error('Error fetching bikes:', error);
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

  const fetchCredits = async () => {
    try {
      const response = await creditsAPI.getAll();
      setCredits(response.data.credits || []);
    } catch (error) {
      logger.error('Error fetching credits:', error);
    }
  };

  const handleOpenModal = (bike = null) => {
    if (bike) {
      setFormData({
        bikeName: bike.bikeName,
        purchasePrice: bike.purchasePrice,
        purchaseDate: bike.purchaseDate ? new Date(bike.purchaseDate).toISOString().split('T')[0] : '',
        sellerName: bike.sellerName,
        extraExpenses: bike.extraExpenses || '',
        notes: bike.notes || '',
        accountId: bike.accountId?._id || '',
        images: bike.images || [],
        partners: (bike.partners || []).map(p => ({
          accountId: typeof p.accountId === 'object' ? p.accountId._id : p.accountId,
          investmentAmount: p.investmentAmount || ''
        })),
        salePrice: bike.salePrice || '',
        buyerName: bike.buyerName || '',
        saleDate: bike.saleDate ? new Date(bike.saleDate).toISOString().split('T')[0] : '',
      });
      setSelectedBike(bike);
    } else {
      setFormData({
        bikeName: '',
        purchasePrice: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        sellerName: '',
        extraExpenses: '',
        notes: '',
        accountId: '',
        images: [],
        partners: [],
        salePrice: '',
        buyerName: '',
        saleDate: '',
      });
      setSelectedBike(null);
    }
    setIsModalOpen(true);
  };

  const handleOpenSellModal = (bike) => {
    setSelectedBike(bike);
    setSellData({
      salePrice: '',
      buyerName: '',
      saleDate: new Date().toISOString().split('T')[0],
      accountId: bike.accountId?._id || '',
      onCredit: false,
    });
    setIsSellModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map((file) => uploadAPI.uploadImage(file));
      const results = await Promise.all(uploadPromises);
      const newImages = results.map((res) => res.data.image);
      setFormData({ ...formData, images: [...formData.images, ...newImages] });
    } catch (error) {
      alert('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const handleAddPartner = () => {
    setFormData({
      ...formData,
      partners: [...formData.partners, { accountId: '', investmentAmount: '' }]
    });
  };

  const handleRemovePartner = (index) => {
    const newPartners = formData.partners.filter((_, i) => i !== index);
    setFormData({ ...formData, partners: newPartners });
  };

  const handlePartnerChange = (index, field, value) => {
    const newPartners = [...formData.partners];
    newPartners[index] = { ...newPartners[index], [field]: value };
    setFormData({ ...formData, partners: newPartners });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        purchasePrice: parseFloat(formData.purchasePrice),
        extraExpenses: parseFloat(formData.extraExpenses) || 0,
        accountId: formData.partners.length > 0 ? null : (formData.accountId && formData.accountId.trim() !== '' ? formData.accountId : null),
        partners: formData.partners.map(p => ({
          accountId: p.accountId,
          investmentAmount: parseFloat(p.investmentAmount) || 0
        })).filter(p => p.accountId && p.investmentAmount > 0),
        salePrice: formData.salePrice ? parseFloat(formData.salePrice) : 0,
        buyerName: formData.buyerName || '',
        saleDate: formData.saleDate || null,
        // Update status based on sale price
        status: formData.salePrice && parseFloat(formData.salePrice) > 0 ? 'Sold' : (selectedBike?.status || 'Available'),
      };

      if (selectedBike) {
        await bikesAPI.update(selectedBike._id, data);
      } else {
        await bikesAPI.create(data);
      }
      setIsModalOpen(false);
      fetchBikes();
      fetchCredits();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleSell = async (e) => {
    e.preventDefault();
    try {
      await bikesAPI.sell(selectedBike._id, {
        ...sellData,
        salePrice: parseFloat(sellData.salePrice),
        accountId: sellData.accountId && sellData.accountId.trim() !== '' ? sellData.accountId : null,
      });
      setIsSellModalOpen(false);
      fetchBikes();
      fetchCredits();
    } catch (error) {
      alert(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this bike?')) return;
    try {
      await bikesAPI.delete(id);
      fetchBikes();
    } catch (error) {
      alert('Delete failed');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Bikes</h1>
        <Button onClick={() => handleOpenModal()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Bike
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search bikes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <select
          className="h-10 rounded-md border border-input bg-background px-3"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Available">Available</option>
          <option value="Sold">Sold</option>
          <option value="On Credit">On Credit</option>
          <option value="Returned">Returned</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {bikes.map((bike) => {
          // Find credit for this bike
          const bikeCredit = credits.find(
            (credit) => credit.bikeId?._id === bike._id || credit.bikeId === bike._id
          );
          
          return (
          <Card key={bike._id}>
            {bike.images && bike.images.length > 0 && (
              <div className="h-48 bg-muted rounded-t-lg overflow-hidden">
                <img
                  src={bike.images[0].url.startsWith('http') ? bike.images[0].url : `http://localhost:5000${bike.images[0].url}`}
                  alt={bike.bikeName}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <CardHeader>
              <CardTitle>{bike.bikeName}</CardTitle>
              <p className="text-sm text-muted-foreground">
                Status: <span className="font-medium">{bike.status}</span>
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Purchase Price:</span>
                  <span className="font-medium">{formatCurrency(bike.purchasePrice || 0)}</span>
                </div>
                {bike.extraExpenses > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Extra Expenses:</span>
                    <span className="font-medium">{formatCurrency(bike.extraExpenses)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t">
                  <span className="text-muted-foreground font-medium">Total Purchase Cost:</span>
                  <span className="font-bold text-blue-600">
                    {formatCurrency((bike.purchasePrice || 0) + (bike.extraExpenses || 0))}
                  </span>
                </div>
                {bike.salePrice > 0 && (
                  <div className="flex justify-between pt-1 border-t">
                    <span className="text-muted-foreground">Sale Price:</span>
                    <span className="font-medium">{formatCurrency(bike.salePrice)}</span>
                  </div>
                )}
                {bike.profit > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Profit:</span>
                    <span className="font-bold">
                      {(() => {
                        // For partnership bikes, show Father's profit share
                        if (bike.partners && bike.partners.length > 0) {
                          const fatherPartner = bike.partners.find(p => {
                            const partnerName = typeof p.accountId === 'object' 
                              ? p.accountId?.name || '' 
                              : '';
                            return partnerName.toLowerCase().includes('father');
                          });
                          return formatCurrency(fatherPartner?.profitShare || bike.profit);
                        }
                        return formatCurrency(bike.profit);
                      })()}
                    </span>
                  </div>
                )}
                {bike.loss > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Loss:</span>
                    <span className="font-bold">{formatCurrency(bike.loss)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t">
                  <span className="text-muted-foreground">Seller:</span>
                  <span>{bike.sellerName}</span>
                </div>
                {bike.buyerName && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Buyer:</span>
                    <span>{bike.buyerName}</span>
                  </div>
                )}
                {bike.partners && bike.partners.length > 0 && (
                  <div className="pt-1 border-t">
                    <p className="text-xs text-muted-foreground mb-1">Partners:</p>
                    {bike.partners.map((partner, idx) => (
                      <div key={idx} className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">
                          {partner.accountId?.name || 'Unknown'}: {formatCurrency(partner.investmentAmount || 0)}
                        </span>
                        {bike.profit > 0 && partner.profitShare > 0 && (
                          <span className="text-green-600 font-medium">
                            Profit: {formatCurrency(partner.profitShare)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {bike.status === 'On Credit' && bikeCredit && (
                  <div className="flex justify-between pt-1 border-t">
                    <span className="text-muted-foreground">Remaining Amount:</span>
                    <span className="font-bold text-orange-600">
                      {formatCurrency(bikeCredit.remainingAmount || 0)}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenModal(bike)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                {bike.status === 'Available' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenSellModal(bike)}
                  >
                    Sell
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(bike._id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedBike ? 'Edit Bike' : 'Add New Bike'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Bike Name</label>
            <Input
              value={formData.bikeName}
              onChange={(e) => setFormData({ ...formData, bikeName: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Purchase Price</label>
              <Input
                type="number"
                step="0.01"
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Purchase Date</label>
              <Input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Seller Name</label>
            <Input
              value={formData.sellerName}
              onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Extra Expenses</label>
              <Input
                type="number"
                step="0.01"
                value={formData.extraExpenses}
                onChange={(e) => setFormData({ ...formData, extraExpenses: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Account (Single Owner)</label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                value={formData.accountId}
                onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                disabled={formData.partners.length > 0}
              >
                <option value="">Select account (if single owner)</option>
                {accounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name}
                  </option>
                ))}
              </select>
              {formData.partners.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">Disabled when partners are added</p>
              )}
            </div>
          </div>
          
          {/* Partners Section */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium">Partners (Partnership)</label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddPartner}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Partner
              </Button>
            </div>
            {formData.partners.map((partner, index) => (
              <div key={index} className="grid grid-cols-3 gap-2 mb-2 p-3 bg-muted rounded-lg">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Account</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-2 py-1 text-sm"
                    value={partner.accountId}
                    onChange={(e) => handlePartnerChange(index, 'accountId', e.target.value)}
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
                  <label className="text-xs text-muted-foreground mb-1 block">Investment Amount</label>
                  <Input
                    type="number"
                    step="0.01"
                    className="h-9 text-sm"
                    value={partner.investmentAmount}
                    onChange={(e) => handlePartnerChange(index, 'investmentAmount', e.target.value)}
                    required
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => handleRemovePartner(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {formData.partners.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Total Investment: {formatCurrency(
                  formData.partners.reduce((sum, p) => sum + (parseFloat(p.investmentAmount) || 0), 0)
                )}
              </p>
            )}
          </div>
          
          {/* Sale Information Section */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold mb-3">Sale Information (Optional)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Sale Price</label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.salePrice}
                  onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                  placeholder="Enter sale price if sold"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Sale Date</label>
                <Input
                  type="date"
                  value={formData.saleDate}
                  onChange={(e) => setFormData({ ...formData, saleDate: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium mb-2 block">Buyer Name</label>
              <Input
                value={formData.buyerName}
                onChange={(e) => setFormData({ ...formData, buyerName: e.target.value })}
                placeholder="Enter buyer name if sold"
              />
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium mb-2 block">Notes</label>
            <textarea
              className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Images</label>
            <div className="grid grid-cols-3 gap-2 mb-2">
              {formData.images.map((img, idx) => (
                <div key={idx} className="relative">
                  <img
                    src={img.url.startsWith('http') ? img.url : `http://localhost:5000${img.url}`}
                    alt={`Preview ${idx}`}
                    className="w-full h-24 object-cover rounded"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={uploading}
            />
            {uploading && <p className="text-sm text-muted-foreground">Uploading...</p>}
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploading}>
              {selectedBike ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Sell Modal */}
      <Modal
        isOpen={isSellModalOpen}
        onClose={() => setIsSellModalOpen(false)}
        title={`Sell Bike - ${selectedBike?.bikeName}`}
      >
        <form onSubmit={handleSell} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Sale Price</label>
            <Input
              type="number"
              step="0.01"
              value={sellData.salePrice}
              onChange={(e) => setSellData({ ...sellData, salePrice: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Buyer Name</label>
            <Input
              value={sellData.buyerName}
              onChange={(e) => setSellData({ ...sellData, buyerName: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Sale Date</label>
            <Input
              type="date"
              value={sellData.saleDate}
              onChange={(e) => setSellData({ ...sellData, saleDate: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Account</label>
            <select
              className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
              value={sellData.accountId}
              onChange={(e) => setSellData({ ...sellData, accountId: e.target.value })}
            >
              <option value="">Select account</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="onCredit"
              checked={sellData.onCredit}
              onChange={(e) => setSellData({ ...sellData, onCredit: e.target.checked })}
            />
            <label htmlFor="onCredit" className="text-sm">
              Sell on Credit
            </label>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setIsSellModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Sell</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

