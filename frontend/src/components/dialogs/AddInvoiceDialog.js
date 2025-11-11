import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useLanguage } from '../../contexts/LanguageContext';
import { createInvoice, getCustomers, getSuppliers, getProducts } from '../../services/api';
import { toast } from '../../hooks/use-toast';
import { Plus, Trash2 } from 'lucide-react';

const AddInvoiceDialog = ({ open, onOpenChange, onSuccess }) => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    type: 'sale',
    customer: '',
    date: new Date().toISOString().split('T')[0],
    items: [{ product: '', quantity: 1, price: 0 }],
    status: 'pending'
  });
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open]);

  const loadData = async () => {
    try {
      const [customersData, suppliersData, productsData] = await Promise.all([
        getCustomers(),
        getSuppliers(),
        getProducts()
      ]);
      setCustomers(customersData);
      setSuppliers(suppliersData);
      setProducts(productsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product: '', quantity: 1, price: 0 }]
    });
  };

  const handleRemoveItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    
    // Auto-fill price when product is selected
    if (field === 'product') {
      const product = products.find(p => p.name === value);
      if (product) {
        newItems[index].price = formData.type === 'sale' ? product.price : product.cost;
      }
    }
    
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const invoiceData = {
        ...formData,
        total: calculateTotal()
      };
      await createInvoice(invoiceData);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إضافة الفاتورة بنجاح' : 'Invoice added successfully'
      });
      setFormData({
        type: 'sale',
        customer: '',
        date: new Date().toISOString().split('T')[0],
        items: [{ product: '', quantity: 1, price: 0 }],
        status: 'pending'
      });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error adding invoice:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إضافة الفاتورة' : 'Failed to add invoice',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const clientsList = formData.type === 'sale' ? customers : suppliers;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{t('addInvoice')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="type">{language === 'ar' ? 'النوع' : 'Type'}</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value, customer: '' })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sale">{t('sale')}</SelectItem>
                    <SelectItem value="purchase">{t('purchase')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="customer">{formData.type === 'sale' ? t('customers') : t('suppliers')}</Label>
                <Select value={formData.customer} onValueChange={(value) => setFormData({ ...formData, customer: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'ar' ? 'اختر...' : 'Select...'} />
                  </SelectTrigger>
                  <SelectContent>
                    {clientsList.map((client) => (
                      <SelectItem key={client.id} value={client.name}>{client.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="date">{t('date')}</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{language === 'ar' ? 'المنتجات' : 'Items'}</Label>
                <Button type="button" size="sm" onClick={handleAddItem}>
                  <Plus size={16} />
                </Button>
              </div>
              
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <Select 
                      value={item.product} 
                      onValueChange={(value) => handleItemChange(index, 'product', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={language === 'ar' ? 'منتج' : 'Product'} />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem key={product.id} value={product.name}>{product.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-3">
                    <Input
                      type="number"
                      placeholder={language === 'ar' ? 'الكمية' : 'Qty'}
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))}
                      min="1"
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      type="number"
                      placeholder={language === 'ar' ? 'السعر' : 'Price'}
                      value={item.price}
                      onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value))}
                      step="0.01"
                    />
                  </div>
                  <div className="col-span-1">
                    {formData.items.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveItem(index)}>
                        <Trash2 size={16} className="text-red-600" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <span className="font-semibold">{t('total')}:</span>
              <span className="text-2xl font-bold text-[#1e5a8e]">
                {calculateTotal().toFixed(2)} {language === 'ar' ? 'ريال' : 'SAR'}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#1e5a8e] hover:bg-[#16486f]">
              {loading ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...') : t('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddInvoiceDialog;
