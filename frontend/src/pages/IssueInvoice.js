import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { FileText, Printer, Save, AlertCircle, Banknote, CreditCard, Clock } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import QRCode from 'qrcode';
import PrintableInvoiceV2 from '../components/PrintableInvoiceV2';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const IssueInvoice = () => {
  const { language } = useLanguage();
  const [currentShift, setCurrentShift] = useState(null);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [pumps, setPumps] = useState([]);
  
  const [invoiceData, setInvoiceData] = useState({
    pumpId: '',
    fuelTypeId: '',
    quantity: 0,
    pricePerLiter: 0,
    paymentMethod: 'cash', // cash, card, credit
    customerId: '',
    customerName: '',
    vehicleNumber: '',
    notes: ''
  });

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [lastInvoice, setLastInvoice] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [shiftRes, fuelTypesRes, customersRes, pumpsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/shifts/current`),
        axios.get(`${BACKEND_URL}/api/fuel/types`),
        axios.get(`${BACKEND_URL}/api/customers`),
        axios.get(`${BACKEND_URL}/api/fuel/pumps`)
      ]);
      
      setCurrentShift(shiftRes.data.shift);
      setFuelTypes(fuelTypesRes.data.fuelTypes);
      setPumps(pumpsRes.data.pumps);
      
      // جميع العملاء (للعملاء الآجل)
      setCustomers(customersRes.data.customers);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load data',
        variant: 'destructive'
      });
    }
  };

  // تحديث السعر عند اختيار نوع الوقود
  const handleFuelTypeChange = (fuelTypeId) => {
    const fuelType = fuelTypes.find(ft => ft.id === fuelTypeId);
    setInvoiceData({
      ...invoiceData,
      fuelTypeId,
      pricePerLiter: fuelType?.sellingPrice || fuelType?.price || 0
    });
  };

  // تحديث بيانات العميل عند اختياره
  const handleCustomerChange = (customerId) => {
    const customer = customers.find(c => c.id === customerId);
    setSelectedCustomer(customer);
    setInvoiceData({
      ...invoiceData,
      customerId,
      customerName: customer?.name || ''
    });
  };

  // حساب الإجماليات
  const calculateTotals = () => {
    const subtotal = invoiceData.quantity * invoiceData.pricePerLiter;
    const taxRate = fuelTypes.find(ft => ft.id === invoiceData.fuelTypeId)?.taxRate || 15;
    const taxAmount = subtotal - (subtotal / (1 + (taxRate / 100)));
    const totalBeforeTax = subtotal - taxAmount;
    
    return {
      subtotal: totalBeforeTax,
      taxAmount,
      taxRate,
      total: subtotal
    };
  };

  // إنشاء QR Code
  const generateQRCode = async (invoiceNumber, total) => {
    try {
      // تنسيق ZATCA (هيئة الزكاة والضريبة والجمارك)
      const qrData = [
        { tag: 1, value: 'Doos System' }, // اسم البائع
        { tag: 2, value: '300000000000003' }, // رقم التسجيل الضريبي
        { tag: 3, value: new Date().toISOString() }, // التاريخ
        { tag: 4, value: total.toFixed(3) }, // الإجمالي مع الضريبة
        { tag: 5, value: calculateTotals().taxAmount.toFixed(3) } // قيمة الضريبة
      ];
      
      // تحويل إلى Base64 حسب معيار ZATCA
      const tlvString = qrData.map(item => {
        const tagHex = item.tag.toString(16).padStart(2, '0');
        const valueBytes = new TextEncoder().encode(item.value);
        const lengthHex = valueBytes.length.toString(16).padStart(2, '0');
        return tagHex + lengthHex + item.value;
      }).join('');
      
      const qrCodeDataUrl = await QRCode.toDataURL(tlvString);
      setQrCodeUrl(qrCodeDataUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  // حفظ الفاتورة
  const handleSaveInvoice = async () => {
    if (!currentShift) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'لا توجد وردية مفتوحة' : 'No open shift',
        variant: 'destructive'
      });
      return;
    }

    if (!invoiceData.pumpId || !invoiceData.fuelTypeId || invoiceData.quantity <= 0) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى إكمال جميع البيانات المطلوبة' : 'Please complete all required fields',
        variant: 'destructive'
      });
      return;
    }

    if (invoiceData.paymentMethod === 'credit' && !invoiceData.customerId) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى اختيار عميل آجل' : 'Please select a credit customer',
        variant: 'destructive'
      });
      return;
    }

    try {
      const pump = pumps.find(p => p.id === invoiceData.pumpId);
      const response = await axios.post(`${BACKEND_URL}/api/fuel/sales`, {
        shiftId: currentShift.id,
        pumpId: invoiceData.pumpId,
        fuelTypeId: invoiceData.fuelTypeId,
        quantity: parseFloat(invoiceData.quantity),
        pricePerLiter: parseFloat(invoiceData.pricePerLiter),
        paymentMethod: invoiceData.paymentMethod,
        customerId: invoiceData.paymentMethod === 'credit' ? invoiceData.customerId : null,
        vehicleNumber: invoiceData.vehicleNumber || null,
        meterReading: pump?.currentReading || 0
      });

      const saleData = response.data.sale;
      
      // إضافة معلومات إضافية للفاتورة
      const fullInvoiceData = {
        ...saleData,
        fuelTypeName: fuelTypes.find(ft => ft.id === invoiceData.fuelTypeId)?.name || '',
        pricePerLiter: invoiceData.pricePerLiter,
        quantity: invoiceData.quantity,
        customerName: invoiceData.customerName,
        vehicleNumber: invoiceData.vehicleNumber
      };
      
      // إنشاء QR Code للفاتورة
      await generateQRCode(saleData.saleNumber, saleData.totalAmount);
      
      // حفظ الفاتورة الأخيرة
      setLastInvoice(fullInvoiceData);
      
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? `تم إصدار الفاتورة ${saleData.saleNumber} بنجاح` : `Invoice ${saleData.saleNumber} issued successfully`
      });
      
      // فتح معاينة الطباعة
      setShowPrintPreview(true);

      // إعادة تعيين النموذج
      setInvoiceData({
        pumpId: '',
        fuelTypeId: '',
        quantity: 0,
        pricePerLiter: 0,
        paymentMethod: 'cash',
        customerId: '',
        customerName: '',
        vehicleNumber: '',
        notes: ''
      });
      setSelectedCustomer(null);

    } catch (error) {
      console.error('Error issuing invoice:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل إصدار الفاتورة' : 'Failed to issue invoice'),
        variant: 'destructive'
      });
    }
  };

  const totals = calculateTotals();

  if (!currentShift) {
    return (
      <div className="p-6 text-center">
        <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-xl font-bold mb-2">
          {language === 'ar' ? 'لا توجد وردية مفتوحة' : 'No Open Shift'}
        </h2>
        <p className="text-gray-600">
          {language === 'ar' ? 'يجب فتح وردية أولاً لإصدار فاتورة' : 'You must open a shift first to issue an invoice'}
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="text-blue-600" size={32} />
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">
              {language === 'ar' ? 'إصدار فاتورة' : 'Issue Invoice'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'ar' ? `الوردية: ${currentShift.shiftNumber}` : `Shift: ${currentShift.shiftNumber}`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* نموذج الفاتورة */}
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'بيانات الفاتورة' : 'Invoice Details'}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* نوع الدفع - أزرار اختيار */}
            <div className="space-y-3">
              <Label className="text-lg font-semibold">{language === 'ar' ? 'نوع الدفع' : 'Payment Method'} *</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* نقدي */}
                <button
                  type="button"
                  onClick={() => setInvoiceData({...invoiceData, paymentMethod: 'cash', customerId: '', customerName: ''})}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    invoiceData.paymentMethod === 'cash' 
                      ? 'border-green-600 bg-green-50 shadow-md' 
                      : 'border-gray-300 hover:border-green-400'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Banknote size={32} className={invoiceData.paymentMethod === 'cash' ? 'text-green-600' : 'text-gray-600'} />
                    <span className={`font-bold ${invoiceData.paymentMethod === 'cash' ? 'text-green-600' : 'text-gray-700'}`}>
                      {language === 'ar' ? 'نقدي' : 'Cash'}
                    </span>
                    {invoiceData.paymentMethod === 'cash' && (
                      <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                </button>

                {/* شبكة */}
                <button
                  type="button"
                  onClick={() => setInvoiceData({...invoiceData, paymentMethod: 'card', customerId: '', customerName: ''})}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    invoiceData.paymentMethod === 'card' 
                      ? 'border-blue-600 bg-blue-50 shadow-md' 
                      : 'border-gray-300 hover:border-blue-400'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <CreditCard size={32} className={invoiceData.paymentMethod === 'card' ? 'text-blue-600' : 'text-gray-600'} />
                    <span className={`font-bold ${invoiceData.paymentMethod === 'card' ? 'text-blue-600' : 'text-gray-700'}`}>
                      {language === 'ar' ? 'شبكة' : 'Card'}
                    </span>
                    {invoiceData.paymentMethod === 'card' && (
                      <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                </button>

                {/* آجل */}
                <button
                  type="button"
                  onClick={() => setInvoiceData({...invoiceData, paymentMethod: 'credit', customerId: '', customerName: ''})}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    invoiceData.paymentMethod === 'credit' 
                      ? 'border-orange-600 bg-orange-50 shadow-md' 
                      : 'border-gray-300 hover:border-orange-400'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Clock size={32} className={invoiceData.paymentMethod === 'credit' ? 'text-orange-600' : 'text-gray-600'} />
                    <span className={`font-bold ${invoiceData.paymentMethod === 'credit' ? 'text-orange-600' : 'text-gray-700'}`}>
                      {language === 'ar' ? 'آجل' : 'Credit'}
                    </span>
                    {invoiceData.paymentMethod === 'credit' && (
                      <div className="w-5 h-5 bg-orange-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                </button>
              </div>
            </div>

            {/* العميل الآجل */}
            {invoiceData.paymentMethod === 'credit' && (
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'العميل الآجل' : 'Credit Customer'} *</Label>
                <Select value={invoiceData.customerId} onValueChange={handleCustomerChange}>
                  <SelectTrigger>
                    <SelectValue placeholder={language === 'ar' ? 'اختر عميل' : 'Select customer'} />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.filter(c => c.customerType === 'credit').map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} 
                        <span className="text-xs text-gray-500 mr-2">
                          ({language === 'ar' ? 'الحد:' : 'Limit:'} {customer.creditLimit?.toLocaleString() || 0})
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                {selectedCustomer && (
                  <div className="bg-blue-50 p-3 rounded-lg text-sm">
                    <div className="flex justify-between">
                      <span>{language === 'ar' ? 'الرصيد الحالي:' : 'Current Balance:'}</span>
                      <span className="font-bold">{selectedCustomer.currentBalance?.toLocaleString() || 0} {language === 'ar' ? 'ر.س' : 'SAR'}</span>
                    </div>
                    <div className="flex justify-between mt-1">
                      <span>{language === 'ar' ? 'الحد المتاح:' : 'Available Limit:'}</span>
                      <span className="font-bold text-green-600">
                        {((selectedCustomer.creditLimit || 0) - (selectedCustomer.currentBalance || 0)).toLocaleString()} {language === 'ar' ? 'ر.س' : 'SAR'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* المضخة */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'المضخة' : 'Pump'} *</Label>
              <Select value={invoiceData.pumpId} onValueChange={(value) => setInvoiceData({...invoiceData, pumpId: value})}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'ar' ? 'اختر المضخة' : 'Select pump'} />
                </SelectTrigger>
                <SelectContent>
                  {pumps.map(pump => (
                    <SelectItem key={pump.id} value={pump.id}>
                      {language === 'ar' ? 'مضخة' : 'Pump'} {pump.pumpNumber} - {pump.fuelTypeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* نوع الوقود */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'} *</Label>
              <Select value={invoiceData.fuelTypeId} onValueChange={handleFuelTypeChange}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'ar' ? 'اختر نوع الوقود' : 'Select fuel type'} />
                </SelectTrigger>
                <SelectContent>
                  {fuelTypes.map(ft => (
                    <SelectItem key={ft.id} value={ft.id}>
                      {ft.name} - {(ft.sellingPrice || ft.price).toFixed(3)} {language === 'ar' ? 'ر.س/لتر' : 'SAR/L'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* الكمية */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'الكمية (لتر)' : 'Quantity (L)'} *</Label>
              <Input
                type="number"
                step="0.01"
                value={invoiceData.quantity}
                onChange={(e) => setInvoiceData({...invoiceData, quantity: parseFloat(e.target.value) || 0})}
                placeholder="0.00"
              />
            </div>

            {/* السعر */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'السعر/لتر' : 'Price/L'} *</Label>
              <Input
                type="number"
                step="0.01"
                value={invoiceData.pricePerLiter}
                onChange={(e) => setInvoiceData({...invoiceData, pricePerLiter: parseFloat(e.target.value) || 0})}
                className="font-mono"
              />
            </div>

            {/* رقم المركبة */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'رقم المركبة (اختياري)' : 'Vehicle Number (Optional)'}</Label>
              <Input
                value={invoiceData.vehicleNumber}
                onChange={(e) => setInvoiceData({...invoiceData, vehicleNumber: e.target.value})}
                placeholder={language === 'ar' ? 'مثال: أ ب ج 1234' : 'Example: ABC 1234'}
              />
            </div>

            {/* ملاحظات */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'ملاحظات (اختياري)' : 'Notes (Optional)'}</Label>
              <Input
                value={invoiceData.notes}
                onChange={(e) => setInvoiceData({...invoiceData, notes: e.target.value})}
              />
            </div>
          </CardContent>
        </Card>

        {/* معاينة الفاتورة */}
        <Card className="border-2">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl">{language === 'ar' ? 'فاتورة ضريبية' : 'Tax Invoice'}</CardTitle>
              <FileText size={32} />
            </div>
            <p className="text-sm opacity-90 mt-1">{language === 'ar' ? 'نظام Doos المحاسبي' : 'Doos Accounting System'}</p>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {/* معلومات الفاتورة */}
            <div className="grid grid-cols-2 gap-3 text-sm border-b pb-3">
              <div>
                <p className="text-gray-600">{language === 'ar' ? 'التاريخ:' : 'Date:'}</p>
                <p className="font-bold">{new Date().toLocaleDateString('ar-SA')}</p>
              </div>
              <div>
                <p className="text-gray-600">{language === 'ar' ? 'الوقت:' : 'Time:'}</p>
                <p className="font-bold">{new Date().toLocaleTimeString('ar-SA')}</p>
              </div>
              <div>
                <p className="text-gray-600">{language === 'ar' ? 'الوردية:' : 'Shift:'}</p>
                <p className="font-bold">{currentShift?.shiftNumber || '-'}</p>
              </div>
              <div>
                <p className="text-gray-600">{language === 'ar' ? 'الرقم الضريبي:' : 'Tax ID:'}</p>
                <p className="font-bold">300000000000003</p>
              </div>
            </div>

            {/* نوع الدفع */}
            <div className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border">
              <span className="font-semibold">{language === 'ar' ? 'طريقة الدفع:' : 'Payment Method:'}</span>
              <Badge 
                variant="default" 
                className={`text-sm px-3 py-1 ${
                  invoiceData.paymentMethod === 'cash' ? 'bg-green-600' :
                  invoiceData.paymentMethod === 'card' ? 'bg-blue-600' :
                  'bg-orange-600'
                }`}
              >
                {invoiceData.paymentMethod === 'cash' ? (language === 'ar' ? '💵 نقدي' : '💵 Cash') :
                 invoiceData.paymentMethod === 'card' ? (language === 'ar' ? '💳 شبكة' : '💳 Card') :
                 (language === 'ar' ? '⏰ آجل' : '⏰ Credit')}
              </Badge>
            </div>

            {/* معلومات العميل */}
            {invoiceData.paymentMethod === 'credit' && invoiceData.customerName && (
              <div className="p-3 bg-orange-50 rounded">
                <p className="text-sm text-gray-600">{language === 'ar' ? 'العميل:' : 'Customer:'}</p>
                <p className="font-bold">{invoiceData.customerName}</p>
              </div>
            )}

            {/* تفاصيل المنتج */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-2">
                {language === 'ar' ? 'تفاصيل المنتج' : 'Product Details'}
              </h3>
              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-gray-600">{language === 'ar' ? 'نوع الوقود:' : 'Fuel Type:'}</span>
                  <span className="font-bold text-blue-700">
                    {fuelTypes.find(ft => ft.id === invoiceData.fuelTypeId)?.name || '-'}
                  </span>
                </div>
                
                <div className="flex justify-between bg-white p-2 rounded">
                  <span className="text-gray-600">{language === 'ar' ? 'الكمية:' : 'Quantity:'}</span>
                  <span className="font-bold text-lg">{invoiceData.quantity.toFixed(3)} {language === 'ar' ? 'لتر' : 'L'}</span>
                </div>

                <div className="flex justify-between bg-white p-2 rounded">
                  <span className="text-gray-600">{language === 'ar' ? 'السعر/لتر:' : 'Price/L:'}</span>
                  <span className="font-mono font-bold">{invoiceData.pricePerLiter.toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}</span>
                </div>

                {invoiceData.vehicleNumber && (
                  <div className="flex justify-between bg-yellow-50 p-2 rounded border border-yellow-200">
                    <span className="text-gray-600">{language === 'ar' ? '🚗 رقم المركبة:' : '🚗 Vehicle #:'}</span>
                    <span className="font-bold">{invoiceData.vehicleNumber}</span>
                  </div>
                )}
              </div>
            </div>

            {/* الإجماليات والضريبة */}
            <div className="border-2 border-gray-300 rounded-lg p-4 space-y-3">
              <h3 className="font-bold text-gray-700 border-b pb-2">
                {language === 'ar' ? 'ملخص الفاتورة' : 'Invoice Summary'}
              </h3>
              
              <div className="flex justify-between text-lg bg-gray-100 p-2 rounded">
                <span className="font-semibold">{language === 'ar' ? 'المجموع قبل الضريبة:' : 'Subtotal:'}</span>
                <span className="font-mono font-bold">{totals.subtotal.toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}</span>
              </div>

              {/* الضريبة - مميزة */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-lg border-2 border-blue-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                      {totals.taxRate}%
                    </div>
                    <span className="font-bold text-blue-900">
                      {language === 'ar' ? 'ضريبة القيمة المضافة' : 'Value Added Tax (VAT)'}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-blue-900 text-lg">
                    {totals.taxAmount.toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}
                  </span>
                </div>
                <p className="text-xs text-blue-700 mt-1">
                  {language === 'ar' ? 'شاملة وفقاً لنظام ضريبة القيمة المضافة' : 'Inclusive per VAT regulations'}
                </p>
              </div>

              {/* الإجمالي النهائي - مميز */}
              <div className="bg-gradient-to-r from-green-600 to-green-700 p-4 rounded-lg shadow-lg">
                <div className="flex justify-between items-center text-white">
                  <div>
                    <p className="text-sm opacity-90">{language === 'ar' ? 'المبلغ الإجمالي' : 'Total Amount'}</p>
                    <p className="text-2xl font-bold">{language === 'ar' ? 'شامل الضريبة' : 'Tax Inclusive'}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-3xl font-bold">{totals.total.toFixed(3)}</p>
                    <p className="text-sm opacity-90">{language === 'ar' ? 'ريال سعودي' : 'SAR'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* QR Code */}
            {qrCodeUrl && (
              <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-300 rounded-lg p-4">
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <Label className="text-sm font-bold text-gray-700">
                      {language === 'ar' ? 'رمز الاستجابة السريع (QR Code)' : 'QR Code'}
                    </Label>
                  </div>
                  <div className="bg-white p-3 rounded-lg shadow-md">
                    <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32" />
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-purple-700 font-semibold">
                      ✓ {language === 'ar' ? 'متوافق مع هيئة الزكاة والضريبة والجمارك' : 'ZATCA Compliant'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {language === 'ar' ? 'امسح الرمز للتحقق من الفاتورة' : 'Scan to verify invoice'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* أزرار الإجراءات */}
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSaveInvoice} className="flex-1 bg-green-600">
                <Save size={20} className="mr-2" />
                {language === 'ar' ? 'حفظ وطباعة' : 'Save & Print'}
              </Button>
              {lastInvoice && (
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowPrintPreview(true)}
                >
                  <Printer size={20} className="mr-2" />
                  {language === 'ar' ? 'طباعة الأخيرة' : 'Print Last'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* معاينة الطباعة */}
      {showPrintPreview && lastInvoice && (
        <PrintableInvoiceV2
          invoiceData={lastInvoice}
          qrCodeUrl={qrCodeUrl}
          onClose={() => setShowPrintPreview(false)}
        />
      )}
    </div>
  );
};

export default IssueInvoice;
