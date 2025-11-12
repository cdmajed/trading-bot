import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import axios from 'axios';
import { ShoppingCart, Plus, Trash2 } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelPurchases = () => {
  const { language } = useLanguage();
  const [fuelTypes, setFuelTypes] = useState([]);
  const [tanks, setTanks] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    fuelTypeId: '',
    tankId: '',
    supplierId: '',
    quantity: '',
    pricePerLiter: '',
    totalCost: 0,
    invoiceNumber: '',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [fuelTypesRes, tanksRes, suppliersRes, refillsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/types`),
        axios.get(`${BACKEND_URL}/api/fuel/tanks`),
        axios.get(`${BACKEND_URL}/api/suppliers`),
        axios.get(`${BACKEND_URL}/api/fuel/purchases`).catch(() => ({ data: { refills: [] } }))
      ]);
      setFuelTypes(fuelTypesRes.data.fuelTypes);
      setTanks(tanksRes.data.tanks);
      setSuppliers(suppliersRes.data.suppliers);
      setPurchases(refillsRes.data.refills || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleQuantityChange = (value) => {
    const quantity = parseFloat(value) || 0;
    const pricePerLiter = parseFloat(formData.pricePerLiter) || 0;
    setFormData({
      ...formData,
      quantity: value,
      totalCost: quantity * pricePerLiter
    });
  };

  const handlePriceChange = (value) => {
    const quantity = parseFloat(formData.quantity) || 0;
    const pricePerLiter = parseFloat(value) || 0;
    setFormData({
      ...formData,
      pricePerLiter: value,
      totalCost: quantity * pricePerLiter
    });
  };

  const handleDelete = async (purchaseId) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف عملية الشراء هذه؟ سيتم تحديث مستوى الخزان.' : 'Are you sure you want to delete this purchase? Tank level will be updated.')) {
      return;
    }
    
    try {
      await axios.delete(`${BACKEND_URL}/api/fuel/purchases/${purchaseId}`);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حذف عملية الشراء بنجاح' : 'Purchase deleted successfully'
      });
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل حذف عملية الشراء' : 'Failed to delete purchase'),
        variant: 'destructive'
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${BACKEND_URL}/api/fuel/tanks/refill`, {
        tankId: formData.tankId,
        quantity: parseFloat(formData.quantity),
        cost: formData.totalCost,
        invoiceNumber: formData.invoiceNumber,
        notes: `مورد: ${suppliers.find(s => s.id === formData.supplierId)?.name || ''} - ${formData.notes}`
      });
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم تسجيل المشتريات وترحيل الكمية للخزان' : 'Purchase recorded and quantity transferred to tank'
      });
      
      setShowForm(false);
      setFormData({
        fuelTypeId: '',
        tankId: '',
        supplierId: '',
        quantity: '',
        pricePerLiter: '',
        totalCost: 0,
        invoiceNumber: '',
        notes: ''
      });
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل تسجيل المشتريات' : 'Failed to record purchase'),
        variant: 'destructive'
      });
    }
  };

  const filteredTanks = formData.fuelTypeId 
    ? tanks.filter(t => t.fuelTypeId === formData.fuelTypeId)
    : tanks;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShoppingCart className="text-blue-600" size={32} />
          <h1 className="text-2xl lg:text-3xl font-bold">{language === 'ar' ? 'مشتريات الوقود' : 'Fuel Purchases'}</h1>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-blue-600">
          <Plus size={20} className="mr-2" />
          {language === 'ar' ? 'تسجيل مشتريات' : 'Record Purchase'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'تسجيل مشتريات جديدة' : 'Record New Purchase'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</Label>
                  <Select value={formData.fuelTypeId} onValueChange={(value) => setFormData({...formData, fuelTypeId: value, tankId: ''})}>
                    <SelectTrigger>
                      <SelectValue placeholder={language === 'ar' ? 'اختر النوع' : 'Select type'} />
                    </SelectTrigger>
                    <SelectContent>
                      {fuelTypes.map(ft => (
                        <SelectItem key={ft.id} value={ft.id}>{ft.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'الخزان المستهدف' : 'Target Tank'}</Label>
                  <Select value={formData.tankId} onValueChange={(value) => setFormData({...formData, tankId: value})} disabled={!formData.fuelTypeId}>
                    <SelectTrigger>
                      <SelectValue placeholder={language === 'ar' ? 'اختر الخزان' : 'Select tank'} />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredTanks.map(t => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name} - {language === 'ar' ? 'المستوى:' : 'Level:'} {t.currentLevel}/{t.capacity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'المورد' : 'Supplier'}</Label>
                <Select value={formData.supplierId} onValueChange={(value) => setFormData({...formData, supplierId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'ar' ? 'اختر المورد' : 'Select supplier'} />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'الكمية (لتر)' : 'Quantity (L)'}</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    value={formData.quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'السعر/لتر' : 'Price/L'}</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    value={formData.pricePerLiter}
                    onChange={(e) => handlePriceChange(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'التكلفة الإجمالية' : 'Total Cost'}</Label>
                  <Input 
                    value={formData.totalCost.toFixed(3)}
                    disabled
                    className="bg-green-50 text-green-600 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'رقم الفاتورة' : 'Invoice Number'}</Label>
                  <Input 
                    value={formData.invoiceNumber}
                    onChange={(e) => setFormData({...formData, invoiceNumber: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'ملاحظات' : 'Notes'}</Label>
                  <Input 
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="bg-green-600">
                  {language === 'ar' ? '✓ حفظ وترحيل للخزان' : '✓ Save & Transfer to Tank'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{language === 'ar' ? 'سجل المشتريات' : 'Purchase History'}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                <TableHead>{language === 'ar' ? 'الخزان' : 'Tank'}</TableHead>
                <TableHead>{language === 'ar' ? 'الكمية' : 'Quantity'}</TableHead>
                <TableHead>{language === 'ar' ? 'التكلفة' : 'Cost'}</TableHead>
                <TableHead>{language === 'ar' ? 'رقم الفاتورة' : 'Invoice #'}</TableHead>
                <TableHead className="text-center">{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-500">
                    {language === 'ar' ? 'لا توجد مشتريات مسجلة' : 'No purchases recorded'}
                  </TableCell>
                </TableRow>
              ) : (
                purchases.map((purchase, idx) => (
                  <TableRow key={purchase.id || idx}>
                    <TableCell>{purchase.date}</TableCell>
                    <TableCell>{purchase.tankName || purchase.tankId}</TableCell>
                    <TableCell className="text-blue-600 font-bold">{purchase.quantity} {language === 'ar' ? 'لتر' : 'L'}</TableCell>
                    <TableCell className="text-green-600 font-bold">{purchase.cost} {language === 'ar' ? 'ر.س' : 'SAR'}</TableCell>
                    <TableCell>{purchase.invoiceNumber || '-'}</TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-center">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="hover:bg-red-50 hover:text-red-600"
                          onClick={() => handleDelete(purchase.id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default FuelPurchases;