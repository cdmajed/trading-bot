import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import axios from 'axios';
import { DollarSign, Calculator } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelSales = () => {
  const { language } = useLanguage();
  const [currentShift, setCurrentShift] = useState(null);
  const [pumps, setPumps] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [salesData, setSalesData] = useState([]);
  
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [shiftRes, pumpsRes, fuelTypesRes, customersRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/shifts/current`),
        axios.get(`${BACKEND_URL}/api/fuel/pumps`),
        axios.get(`${BACKEND_URL}/api/fuel/types`),
        axios.get(`${BACKEND_URL}/api/customers`)
      ]);
      setCurrentShift(shiftRes.data.shift);
      setPumps(pumpsRes.data.pumps);
      setFuelTypes(fuelTypesRes.data.fuelTypes);
      setCustomers(customersRes.data.customers);
      
      // Initialize sales data for all pumps
      const initialData = pumpsRes.data.pumps.map(pump => ({
        pumpId: pump.id,
        pumpName: pump.name,
        pumpNumber: pump.pumpNumber,
        fuelTypeId: pump.fuelTypeId,
        fuelTypeName: pump.fuelTypeName,
        openingReading: pump.currentReading,
        closingReading: pump.currentReading,
        liters: 0,
        pricePerLiter: fuelTypesRes.data.fuelTypes.find(ft => ft.id === pump.fuelTypeId)?.price || 0,
        totalAmount: 0,
        cashAmount: 0,
        cardAmount: 0,
        creditAmount: 0,
        customerId: ''
      }));
      setSalesData(initialData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleClosingReadingChange = (pumpId, value) => {
    setSalesData(prev => prev.map(sale => {
      if (sale.pumpId === pumpId) {
        const closingReading = parseFloat(value) || 0;
        const liters = closingReading - sale.openingReading;
        const totalAmount = liters * sale.pricePerLiter;
        // النقد = الإجمالي - (الشبكة + الآجل)
        const cashAmount = totalAmount - (sale.cardAmount + sale.creditAmount);
        return {
          ...sale,
          closingReading,
          liters: Math.max(0, liters),
          totalAmount: Math.max(0, totalAmount),
          cashAmount: Math.max(0, cashAmount)
        };
      }
      return sale;
    }));
  };

  const handlePaymentChange = (pumpId, field, value) => {
    setSalesData(prev => prev.map(sale => {
      if (sale.pumpId === pumpId) {
        const newSale = { ...sale, [field]: parseFloat(value) || 0 };
        // إعادة حساب النقد
        newSale.cashAmount = newSale.totalAmount - (newSale.cardAmount + newSale.creditAmount);
        newSale.cashAmount = Math.max(0, newSale.cashAmount);
        return newSale;
      }
      return sale;
    }));
  };

  const handleCustomerChange = (pumpId, customerId) => {
    setSalesData(prev => prev.map(sale => 
      sale.pumpId === pumpId ? { ...sale, customerId } : sale
    ));
  };

  const calculateTotals = () => {
    return salesData.reduce((acc, sale) => ({
      totalLiters: acc.totalLiters + sale.liters,
      totalAmount: acc.totalAmount + sale.totalAmount,
      totalCash: acc.totalCash + sale.cashAmount,
      totalCard: acc.totalCard + sale.cardAmount,
      totalCredit: acc.totalCredit + sale.creditAmount
    }), { totalLiters: 0, totalAmount: 0, totalCash: 0, totalCard: 0, totalCredit: 0 });
  };

  const handleSave = async () => {
    if (!currentShift) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'لا توجد وردية مفتوحة' : 'No open shift',
        variant: 'destructive'
      });
      return;
    }

    try {
      // Save each sale
      for (const sale of salesData) {
        if (sale.liters > 0) {
          // Save cash sale
          if (sale.cashAmount > 0) {
            await axios.post(`${BACKEND_URL}/api/fuel/sales`, {
              shiftId: currentShift.id,
              pumpId: sale.pumpId,
              fuelTypeId: sale.fuelTypeId,
              quantity: sale.liters * (sale.cashAmount / sale.totalAmount),
              pricePerLiter: sale.pricePerLiter,
              meterReading: sale.closingReading,
              paymentMethod: 'cash'
            });
          }
          // Save card sale
          if (sale.cardAmount > 0) {
            await axios.post(`${BACKEND_URL}/api/fuel/sales`, {
              shiftId: currentShift.id,
              pumpId: sale.pumpId,
              fuelTypeId: sale.fuelTypeId,
              quantity: sale.liters * (sale.cardAmount / sale.totalAmount),
              pricePerLiter: sale.pricePerLiter,
              meterReading: sale.closingReading,
              paymentMethod: 'card'
            });
          }
          // Save credit sale
          if (sale.creditAmount > 0 && sale.customerId) {
            await axios.post(`${BACKEND_URL}/api/fuel/sales`, {
              shiftId: currentShift.id,
              pumpId: sale.pumpId,
              fuelTypeId: sale.fuelTypeId,
              quantity: sale.liters * (sale.creditAmount / sale.totalAmount),
              pricePerLiter: sale.pricePerLiter,
              meterReading: sale.closingReading,
              paymentMethod: 'credit',
              customerId: sale.customerId
            });
          }
        }
      }
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حفظ المبيعات بنجاح' : 'Sales saved successfully'
      });
      
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل حفظ المبيعات' : 'Failed to save sales',
        variant: 'destructive'
      });
    }
  };

  const totals = calculateTotals();

  if (!currentShift) {
    return (
      <div className="p-6 text-center">
        <p className="text-lg text-gray-600">{language === 'ar' ? 'لا توجد وردية مفتوحة. يرجى فتح وردية أولاً.' : 'No open shift. Please open a shift first.'}</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <DollarSign className="text-green-600" size={32} />
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">{language === 'ar' ? 'تسجيل المبيعات' : 'Record Sales'}</h1>
          <p className="text-sm text-gray-600">{language === 'ar' ? 'الوردية:' : 'Shift:'} {currentShift.shiftNumber}</p>
        </div>
      </div>

      <div className="space-y-4">
        {salesData.map(sale => (
          <Card key={sale.pumpId}>
            <CardHeader className="bg-gradient-to-r from-[#1e5a8e] to-[#2870b5] text-white">
              <CardTitle className="flex items-center justify-between">
                <span>{sale.pumpName} - {sale.fuelTypeName}</span>
                <span className="text-sm">{language === 'ar' ? 'السعر:' : 'Price:'} {sale.pricePerLiter} {language === 'ar' ? 'ر.س/لتر' : 'SAR/L'}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'عداد الافتتاح' : 'Opening Reading'}</Label>
                  <Input value={sale.openingReading.toFixed(3)} disabled className="font-mono" />
                </div>
                <div className="space-y-2">
                  <Label className="text-green-600 font-bold">{language === 'ar' ? 'عداد الإغلاق ✍️' : 'Closing Reading ✍️'}</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    value={sale.closingReading}
                    onChange={(e) => handleClosingReadingChange(sale.pumpId, e.target.value)}
                    className="font-mono border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'اللترات المباعة' : 'Liters Sold'}</Label>
                  <Input value={sale.liters.toFixed(3)} disabled className="font-mono bg-blue-50 text-blue-600 font-bold" />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'المبلغ الإجمالي' : 'Total Amount'}</Label>
                  <Input value={sale.totalAmount.toFixed(3)} disabled className="font-mono bg-green-50 text-green-600 font-bold" />
                </div>
              </div>
              
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-bold mb-3">{language === 'ar' ? 'طرق الدفع' : 'Payment Methods'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>{language === 'ar' ? '💵 نقد (تلقائي)' : '💵 Cash (Auto)'}</Label>
                    <Input value={sale.cashAmount.toFixed(3)} disabled className="font-mono bg-yellow-50" />
                  </div>
                  <div className="space-y-2">
                    <Label>{language === 'ar' ? '💳 شبكة' : '💳 Card'}</Label>
                    <Input 
                      type="number"
                      step="0.01"
                      value={sale.cardAmount}
                      onChange={(e) => handlePaymentChange(sale.pumpId, 'cardAmount', e.target.value)}
                      className="font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{language === 'ar' ? '📝 آجل' : '📝 Credit'}</Label>
                    <Input 
                      type="number"
                      step="0.01"
                      value={sale.creditAmount}
                      onChange={(e) => handlePaymentChange(sale.pumpId, 'creditAmount', e.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>
                {sale.creditAmount > 0 && (
                  <div className="mt-3 space-y-2">
                    <Label>{language === 'ar' ? 'اختر العميل (للآجل)' : 'Select Customer (Credit)'}</Label>
                    <Select value={sale.customerId} onValueChange={(value) => handleCustomerChange(sale.pumpId, value)}>
                      <SelectTrigger>
                        <SelectValue placeholder={language === 'ar' ? 'اختر العميل' : 'Select customer'} />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map(customer => (
                          <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-r from-green-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator size={24} />
            {language === 'ar' ? 'الملخص الإجمالي' : 'Total Summary'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي اللترات' : 'Total Liters'}</p>
              <p className="text-2xl font-bold text-blue-600">{totals.totalLiters.toFixed(3)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{language === 'ar' ? 'الإجمالي' : 'Total'}</p>
              <p className="text-2xl font-bold text-green-600">{totals.totalAmount.toFixed(3)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{language === 'ar' ? 'نقد' : 'Cash'}</p>
              <p className="text-2xl font-bold text-yellow-600">{totals.totalCash.toFixed(3)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{language === 'ar' ? 'شبكة' : 'Card'}</p>
              <p className="text-2xl font-bold text-purple-600">{totals.totalCard.toFixed(3)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{language === 'ar' ? 'آجل' : 'Credit'}</p>
              <p className="text-2xl font-bold text-red-600">{totals.totalCredit.toFixed(3)}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <Button onClick={handleSave} size="lg" className="bg-green-600 hover:bg-green-700 text-lg px-8">
              {language === 'ar' ? '✓ حفظ جميع المبيعات' : '✓ Save All Sales'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FuelSales;