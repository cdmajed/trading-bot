import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import axios from 'axios';
import { Save, Calculator, TrendingUp, AlertCircle } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelSalesNew = () => {
  const { language } = useLanguage();
  const [currentShift, setCurrentShift] = useState(null);
  const [pumps, setPumps] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [step, setStep] = useState(1);
  
  // الخطوة 1: قراءات المضخات
  const [pumpReadings, setPumpReadings] = useState([]);
  
  // الخطوة 2: التجميع حسب نوع الوقود
  const [fuelSummary, setFuelSummary] = useState([]);
  
  // الخطوة 3: توزيع المدفوعات
  const [payments, setPayments] = useState({
    cash: 0,
    card: 0,
    credit: 0
  });
  const [creditCustomers, setCreditCustomers] = useState([]);
  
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
      
      // فقط العملاء الآجل
      const creditCustomers = customersRes.data.customers.filter(c => c.customerType === 'credit');
      setCustomers(creditCustomers);
      
      // تهيئة قراءات المضخات
      const initialReadings = pumpsRes.data.pumps.map(pump => ({
        pumpId: pump.id,
        pumpName: pump.name,
        pumpNumber: pump.pumpNumber,
        fuelTypeId: pump.fuelTypeId,
        fuelTypeName: pump.fuelTypeName,
        openingReading: pump.currentReading,
        closingReading: pump.currentReading,
        quantity: 0
      }));
      setPumpReadings(initialReadings);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load data',
        variant: 'destructive'
      });
    }
  };

  // تحديث قراءة الإغلاق وحساب الكمية
  const handleClosingReadingChange = (pumpId, value) => {
    setPumpReadings(prev => prev.map(reading => {
      if (reading.pumpId === pumpId) {
        const closingReading = parseFloat(value) || 0;
        const quantity = Math.max(0, closingReading - reading.openingReading);
        return { ...reading, closingReading, quantity };
      }
      return reading;
    }));
  };

  // الانتقال للخطوة 2: حساب التجميع حسب نوع الوقود
  const goToStep2 = () => {
    // تجميع حسب نوع الوقود
    const summary = {};
    
    pumpReadings.forEach(reading => {
      if (reading.quantity > 0) {
        if (!summary[reading.fuelTypeId]) {
          const fuelType = fuelTypes.find(ft => ft.id === reading.fuelTypeId);
          summary[reading.fuelTypeId] = {
            fuelTypeId: reading.fuelTypeId,
            fuelTypeName: reading.fuelTypeName,
            totalQuantity: 0,
            pricePerLiter: fuelType?.sellingPrice || fuelType?.price || 0,
            totalAmount: 0
          };
        }
        summary[reading.fuelTypeId].totalQuantity += reading.quantity;
      }
    });
    
    // حساب المبلغ الإجمالي لكل نوع
    Object.keys(summary).forEach(key => {
      summary[key].totalAmount = summary[key].totalQuantity * summary[key].pricePerLiter;
    });
    
    setFuelSummary(Object.values(summary));
    setStep(2);
  };

  // الانتقال للخطوة 3: توزيع المدفوعات
  const goToStep3 = () => {
    setStep(3);
  };

  // إضافة عميل آجل
  const addCreditCustomer = () => {
    setCreditCustomers([...creditCustomers, {
      customerId: '',
      customerName: '',
      quantity: 0,
      amount: 0
    }]);
  };

  // تحديث بيانات عميل آجل
  const updateCreditCustomer = (index, field, value) => {
    setCreditCustomers(prev => prev.map((customer, i) => {
      if (i === index) {
        if (field === 'customerId') {
          const selectedCustomer = customers.find(c => c.id === value);
          return {
            ...customer,
            customerId: value,
            customerName: selectedCustomer?.name || ''
          };
        }
        return { ...customer, [field]: parseFloat(value) || 0 };
      }
      return customer;
    }));
  };

  // حذف عميل آجل
  const removeCreditCustomer = (index) => {
    setCreditCustomers(prev => prev.filter((_, i) => i !== index));
  };

  // حساب الإجماليات
  const getTotalAmount = () => {
    return fuelSummary.reduce((sum, item) => sum + item.totalAmount, 0);
  };

  const getTotalPayments = () => {
    const creditTotal = creditCustomers.reduce((sum, customer) => sum + customer.amount, 0);
    return payments.cash + payments.card + creditTotal;
  };

  // حفظ المبيعات
  const handleSave = async () => {
    if (!currentShift) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'لا توجد وردية مفتوحة' : 'No open shift',
        variant: 'destructive'
      });
      return;
    }

    const totalAmount = getTotalAmount();
    const totalPayments = getTotalPayments();
    
    if (Math.abs(totalAmount - totalPayments) > 0.01) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'المدفوعات لا تتطابق مع إجمالي المبيعات' : 'Payments do not match total sales',
        variant: 'destructive'
      });
      return;
    }

    try {
      // حفظ كل مبيعة بشكل منفصل
      const salesPromises = [];
      
      pumpReadings.forEach(reading => {
        if (reading.quantity > 0) {
          const fuelType = fuelTypes.find(ft => ft.id === reading.fuelTypeId);
          
          // مبيعات نقدية وشبكة - نوزعها بنسبة
          const pumpShare = (reading.quantity / fuelSummary.find(s => s.fuelTypeId === reading.fuelTypeId).totalQuantity);
          const cashShare = payments.cash * pumpShare;
          const cardShare = payments.card * pumpShare;
          
          if (cashShare > 0) {
            salesPromises.push(
              axios.post(`${BACKEND_URL}/api/fuel/sales`, {
                shiftId: currentShift.id,
                pumpId: reading.pumpId,
                fuelTypeId: reading.fuelTypeId,
                quantity: reading.quantity * (cashShare / (cashShare + cardShare)),
                pricePerLiter: fuelType?.sellingPrice || fuelType?.price || 0,
                paymentMethod: 'cash',
                meterReading: reading.closingReading
              })
            );
          }
          
          if (cardShare > 0) {
            salesPromises.push(
              axios.post(`${BACKEND_URL}/api/fuel/sales`, {
                shiftId: currentShift.id,
                pumpId: reading.pumpId,
                fuelTypeId: reading.fuelTypeId,
                quantity: reading.quantity * (cardShare / (cashShare + cardShare)),
                pricePerLiter: fuelType?.sellingPrice || fuelType?.price || 0,
                paymentMethod: 'card',
                meterReading: reading.closingReading
              })
            );
          }
        }
      });
      
      // مبيعات العملاء الآجل
      creditCustomers.forEach(customer => {
        if (customer.customerId && customer.quantity > 0) {
          // نجد المضخة المناسبة لهذا النوع من الوقود
          const reading = pumpReadings.find(r => r.quantity > 0);
          if (reading) {
            const fuelType = fuelTypes.find(ft => ft.id === reading.fuelTypeId);
            salesPromises.push(
              axios.post(`${BACKEND_URL}/api/fuel/sales`, {
                shiftId: currentShift.id,
                pumpId: reading.pumpId,
                fuelTypeId: reading.fuelTypeId,
                quantity: customer.quantity,
                pricePerLiter: fuelType?.sellingPrice || fuelType?.price || 0,
                paymentMethod: 'credit',
                customerId: customer.customerId,
                meterReading: reading.closingReading
              })
            );
          }
        }
      });
      
      await Promise.all(salesPromises);
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حفظ المبيعات بنجاح' : 'Sales saved successfully'
      });
      
      // إعادة تحميل البيانات
      loadData();
      setStep(1);
      setPayments({ cash: 0, card: 0, credit: 0 });
      setCreditCustomers([]);
      
    } catch (error) {
      console.error('Error saving sales:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل حفظ المبيعات' : 'Failed to save sales'),
        variant: 'destructive'
      });
    }
  };

  if (!currentShift) {
    return (
      <div className="p-6 text-center">
        <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-xl font-bold mb-2">
          {language === 'ar' ? 'لا توجد وردية مفتوحة' : 'No Open Shift'}
        </h2>
        <p className="text-gray-600">
          {language === 'ar' ? 'يجب فتح وردية أولاً لتسجيل المبيعات' : 'You must open a shift first to record sales'}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">
            {language === 'ar' ? 'تسجيل المبيعات' : 'Record Sales'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'ar' ? `الوردية: ${currentShift.shiftNumber}` : `Shift: ${currentShift.shiftNumber}`}
          </p>
        </div>
      </div>

      {/* Steps Indicator */}
      <div className="flex items-center justify-center gap-4">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>1</div>
          <span className="hidden sm:inline">{language === 'ar' ? 'قراءات المضخات' : 'Pump Readings'}</span>
        </div>
        <div className="w-12 h-1 bg-gray-300"></div>
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>2</div>
          <span className="hidden sm:inline">{language === 'ar' ? 'التجميع' : 'Summary'}</span>
        </div>
        <div className="w-12 h-1 bg-gray-300"></div>
        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>3</div>
          <span className="hidden sm:inline">{language === 'ar' ? 'المدفوعات' : 'Payments'}</span>
        </div>
      </div>

      {/* Step 1: Pump Readings */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'الخطوة 1: تسجيل قراءات المضخات' : 'Step 1: Record Pump Readings'}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'رقم المضخة' : 'Pump #'}</TableHead>
                  <TableHead>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</TableHead>
                  <TableHead>{language === 'ar' ? 'عداد الافتتاح' : 'Opening'}</TableHead>
                  <TableHead>{language === 'ar' ? 'عداد الإغلاق' : 'Closing'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الكمية (لتر)' : 'Quantity (L)'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pumpReadings.map(reading => (
                  <TableRow key={reading.pumpId}>
                    <TableCell className="font-bold">{reading.pumpNumber}</TableCell>
                    <TableCell>{reading.fuelTypeName}</TableCell>
                    <TableCell className="text-blue-600 font-mono">{reading.openingReading.toFixed(2)}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        value={reading.closingReading}
                        onChange={(e) => handleClosingReadingChange(reading.pumpId, e.target.value)}
                        className="w-32 font-mono"
                      />
                    </TableCell>
                    <TableCell className="text-green-600 font-bold">{reading.quantity.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="mt-6 flex justify-end">
              <Button onClick={goToStep2} className="bg-blue-600">
                {language === 'ar' ? 'التالي: التجميع' : 'Next: Summary'} →
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Fuel Summary */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'الخطوة 2: التجميع حسب نوع الوقود' : 'Step 2: Summary by Fuel Type'}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</TableHead>
                  <TableHead>{language === 'ar' ? 'إجمالي الكمية (لتر)' : 'Total Quantity (L)'}</TableHead>
                  <TableHead>{language === 'ar' ? 'السعر/لتر' : 'Price/L'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ الإجمالي' : 'Total Amount'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fuelSummary.map(item => (
                  <TableRow key={item.fuelTypeId}>
                    <TableCell className="font-bold">{item.fuelTypeName}</TableCell>
                    <TableCell className="text-blue-600 font-bold">{item.totalQuantity.toFixed(2)}</TableCell>
                    <TableCell className="font-mono">{item.pricePerLiter.toFixed(2)}</TableCell>
                    <TableCell className="text-green-600 font-bold text-lg">
                      {item.totalAmount.toFixed(2)} {language === 'ar' ? 'ر.س' : 'SAR'}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-blue-50">
                  <TableCell colSpan={3} className="font-bold text-lg">
                    {language === 'ar' ? 'الإجمالي الكلي' : 'Grand Total'}
                  </TableCell>
                  <TableCell className="text-green-600 font-bold text-xl">
                    {getTotalAmount().toFixed(2)} {language === 'ar' ? 'ر.س' : 'SAR'}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                ← {language === 'ar' ? 'السابق' : 'Previous'}
              </Button>
              <Button onClick={goToStep3} className="bg-blue-600">
                {language === 'ar' ? 'التالي: المدفوعات' : 'Next: Payments'} →
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Payments Distribution */}
      {step === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'الخطوة 3: توزيع المدفوعات' : 'Step 3: Payment Distribution'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* الإجمالي المطلوب */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">{language === 'ar' ? 'الإجمالي المطلوب:' : 'Total Required:'}</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {getTotalAmount().toFixed(2)} {language === 'ar' ? 'ر.س' : 'SAR'}
                  </span>
                </div>
              </div>

              {/* النقد */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'النقد' : 'Cash'}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={payments.cash}
                    onChange={(e) => setPayments({...payments, cash: parseFloat(e.target.value) || 0})}
                    className="text-lg font-bold"
                  />
                </div>

                {/* الشبكة */}
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'الشبكة' : 'Card'}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={payments.card}
                    onChange={(e) => setPayments({...payments, card: parseFloat(e.target.value) || 0})}
                    className="text-lg font-bold"
                  />
                </div>
              </div>

              {/* العملاء الآجل */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-lg">{language === 'ar' ? 'العملاء الآجل' : 'Credit Customers'}</Label>
                  <Button onClick={addCreditCustomer} variant="outline" size="sm">
                    + {language === 'ar' ? 'إضافة عميل' : 'Add Customer'}
                  </Button>
                </div>

                {creditCustomers.map((customer, index) => (
                  <Card key={index} className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'العميل' : 'Customer'}</Label>
                        <Select 
                          value={customer.customerId} 
                          onValueChange={(value) => updateCreditCustomer(index, 'customerId', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={language === 'ar' ? 'اختر عميل' : 'Select customer'} />
                          </SelectTrigger>
                          <SelectContent>
                            {customers.map(c => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name} ({language === 'ar' ? 'الحد:' : 'Limit:'} {c.creditLimit?.toFixed(0)})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'الكمية (لتر)' : 'Quantity (L)'}</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={customer.quantity}
                          onChange={(e) => updateCreditCustomer(index, 'quantity', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>{language === 'ar' ? 'المبلغ' : 'Amount'}</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={customer.amount}
                          onChange={(e) => updateCreditCustomer(index, 'amount', e.target.value)}
                        />
                      </div>

                      <div className="flex items-end">
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => removeCreditCustomer(index)}
                          className="w-full"
                        >
                          {language === 'ar' ? 'حذف' : 'Remove'}
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}

                {creditCustomers.length > 0 && (
                  <div className="bg-orange-50 p-3 rounded">
                    <div className="flex justify-between">
                      <span className="font-semibold">{language === 'ar' ? 'إجمالي الآجل:' : 'Total Credit:'}</span>
                      <span className="font-bold text-orange-600">
                        {creditCustomers.reduce((sum, c) => sum + c.amount, 0).toFixed(2)} {language === 'ar' ? 'ر.س' : 'SAR'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* ملخص المدفوعات */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{language === 'ar' ? 'النقد:' : 'Cash:'}</span>
                  <span className="font-bold">{payments.cash.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>{language === 'ar' ? 'الشبكة:' : 'Card:'}</span>
                  <span className="font-bold">{payments.card.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>{language === 'ar' ? 'الآجل:' : 'Credit:'}</span>
                  <span className="font-bold">
                    {creditCustomers.reduce((sum, c) => sum + c.amount, 0).toFixed(2)}
                  </span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between text-lg font-bold">
                  <span>{language === 'ar' ? 'إجمالي المدفوعات:' : 'Total Payments:'}</span>
                  <span className={getTotalPayments() === getTotalAmount() ? 'text-green-600' : 'text-red-600'}>
                    {getTotalPayments().toFixed(2)} {language === 'ar' ? 'ر.س' : 'SAR'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>{language === 'ar' ? 'الفرق:' : 'Difference:'}</span>
                  <span className={Math.abs(getTotalAmount() - getTotalPayments()) < 0.01 ? 'text-green-600' : 'text-red-600'}>
                    {(getTotalAmount() - getTotalPayments()).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(2)}>
                  ← {language === 'ar' ? 'السابق' : 'Previous'}
                </Button>
                <Button 
                  onClick={handleSave} 
                  className="bg-green-600"
                  disabled={Math.abs(getTotalAmount() - getTotalPayments()) > 0.01}
                >
                  <Save size={20} className="mr-2" />
                  {language === 'ar' ? 'حفظ المبيعات' : 'Save Sales'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default FuelSalesNew;
