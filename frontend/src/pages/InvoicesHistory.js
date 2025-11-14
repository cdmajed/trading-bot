import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { FileText, Printer, Search, Download, Eye } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import PrintableInvoiceV2 from '../components/PrintableInvoiceV2';
import QRCode from 'qrcode';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const InvoicesHistory = () => {
  const { language } = useLanguage();
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [dateFilter, setDateFilter] = useState({
    from: '',
    to: ''
  });

  useEffect(() => {
    loadInvoices();
  }, []);

  useEffect(() => {
    filterInvoices();
  }, [searchTerm, dateFilter, invoices]);

  const loadInvoices = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/fuel/sales`);
      setInvoices(response.data.sales || []);
    } catch (error) {
      console.error('Error loading invoices:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل الفواتير' : 'Failed to load invoices',
        variant: 'destructive'
      });
    }
  };

  const filterInvoices = () => {
    let filtered = [...invoices];

    // البحث
    if (searchTerm) {
      filtered = filtered.filter(inv => 
        inv.saleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // تصفية التاريخ
    if (dateFilter.from) {
      filtered = filtered.filter(inv => inv.date >= dateFilter.from);
    }
    if (dateFilter.to) {
      filtered = filtered.filter(inv => inv.date <= dateFilter.to);
    }

    setFilteredInvoices(filtered);
  };

  const generateQRCode = async (invoiceNumber, total, taxAmount) => {
    try {
      const qrData = [
        { tag: 1, value: 'Doos System' },
        { tag: 2, value: '300000000000003' },
        { tag: 3, value: new Date().toISOString() },
        { tag: 4, value: total.toFixed(3) },
        { tag: 5, value: taxAmount.toFixed(3) }
      ];
      
      const tlvString = qrData.map(item => {
        const tagHex = item.tag.toString(16).padStart(2, '0');
        const valueBytes = new TextEncoder().encode(item.value);
        const lengthHex = valueBytes.length.toString(16).padStart(2, '0');
        return tagHex + lengthHex + item.value;
      }).join('');
      
      const qrCodeDataUrl = await QRCode.toDataURL(tlvString);
      return qrCodeDataUrl;
    } catch (error) {
      console.error('Error generating QR code:', error);
      return '';
    }
  };

  const handlePrintInvoice = async (invoice) => {
    try {
      // تحميل البيانات الكاملة للفاتورة
      const [fuelTypesRes, pumpsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/types`),
        axios.get(`${BACKEND_URL}/api/fuel/pumps`)
      ]);

      const fuelTypes = fuelTypesRes.data.fuelTypes || [];
      const pumps = pumpsRes.data.pumps || [];

      // إضافة البيانات المفقودة
      const fuelType = fuelTypes.find(ft => ft.id === invoice.fuelTypeId);
      const pump = pumps.find(p => p.id === invoice.pumpId);

      const completeInvoice = {
        ...invoice,
        fuelTypeName: fuelType?.name || invoice.fuelTypeName || 'Unknown',
        pricePerLiter: invoice.pricePerLiter || 0,
        quantity: invoice.quantity || 0,
        totalAmount: invoice.totalAmount || 0,
        taxAmount: invoice.taxAmount || 0,
        saleNumber: invoice.saleNumber || 'INV-XXXX'
      };

      console.log('Complete Invoice Data:', completeInvoice);

      const qrCode = await generateQRCode(completeInvoice.saleNumber, completeInvoice.totalAmount, completeInvoice.taxAmount);
      setQrCodeUrl(qrCode);
      setSelectedInvoice(completeInvoice);
    } catch (error) {
      console.error('Error loading invoice details:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل تفاصيل الفاتورة' : 'Failed to load invoice details',
        variant: 'destructive'
      });
    }
  };

  const exportToCSV = () => {
    const headers = ['رقم الفاتورة', 'التاريخ', 'نوع الوقود', 'الكمية', 'السعر', 'المبلغ', 'الضريبة', 'الإجمالي', 'طريقة الدفع', 'العميل'];
    
    const rows = filteredInvoices.map(inv => [
      inv.saleNumber,
      inv.date,
      inv.fuelTypeName || '-',
      inv.quantity.toFixed(3),
      inv.pricePerLiter.toFixed(3),
      (inv.totalAmount - (inv.taxAmount || 0)).toFixed(3),
      (inv.taxAmount || 0).toFixed(3),
      inv.totalAmount.toFixed(3),
      inv.paymentMethod === 'cash' ? 'نقدي' : inv.paymentMethod === 'card' ? 'شبكة' : 'آجل',
      inv.customerName || '-'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `invoices_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: language === 'ar' ? 'نجح' : 'Success',
      description: language === 'ar' ? 'تم تصدير الفواتير بنجاح' : 'Invoices exported successfully'
    });
  };

  const getTotalAmount = () => {
    return filteredInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  };

  const getTotalTax = () => {
    return filteredInvoices.reduce((sum, inv) => sum + (inv.taxAmount || 0), 0);
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="text-blue-600" size={32} />
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">
              {language === 'ar' ? 'سجل الفواتير' : 'Invoices History'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'ar' ? `إجمالي الفواتير: ${filteredInvoices.length}` : `Total Invoices: ${filteredInvoices.length}`}
            </p>
          </div>
        </div>
        <Button onClick={exportToCSV} className="bg-green-600">
          <Download size={20} className="mr-2" />
          {language === 'ar' ? 'تصدير Excel' : 'Export Excel'}
        </Button>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">{language === 'ar' ? 'عدد الفواتير' : 'Total Invoices'}</p>
              <p className="text-3xl font-bold text-blue-600">{filteredInvoices.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي المبيعات' : 'Total Sales'}</p>
              <p className="text-3xl font-bold text-green-600">
                {getTotalAmount().toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي الضرائب' : 'Total Tax'}</p>
              <p className="text-3xl font-bold text-purple-600">
                {getTotalTax().toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* البحث والتصفية */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <Input
                placeholder={language === 'ar' ? 'بحث برقم الفاتورة، العميل، أو المركبة...' : 'Search by invoice #, customer, or vehicle...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Input
              type="date"
              value={dateFilter.from}
              onChange={(e) => setDateFilter({...dateFilter, from: e.target.value})}
              placeholder={language === 'ar' ? 'من تاريخ' : 'From Date'}
            />
            <Input
              type="date"
              value={dateFilter.to}
              onChange={(e) => setDateFilter({...dateFilter, to: e.target.value})}
              placeholder={language === 'ar' ? 'إلى تاريخ' : 'To Date'}
            />
          </div>
        </CardContent>
      </Card>

      {/* جدول الفواتير */}
      <Card>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'رقم الفاتورة' : 'Invoice #'}</TableHead>
                  <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الوقت' : 'Time'}</TableHead>
                  <TableHead>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الكمية' : 'Quantity'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الدفع' : 'Payment'}</TableHead>
                  <TableHead>{language === 'ar' ? 'العميل' : 'Customer'}</TableHead>
                  <TableHead className="text-center">{language === 'ar' ? 'إجراءات' : 'Actions'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                      {language === 'ar' ? 'لا توجد فواتير' : 'No invoices found'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices.map(invoice => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-bold text-blue-600">{invoice.saleNumber}</TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell className="text-sm">{invoice.time}</TableCell>
                      <TableCell>{invoice.fuelTypeName || '-'}</TableCell>
                      <TableCell className="font-mono">{invoice.quantity.toFixed(3)} {language === 'ar' ? 'لتر' : 'L'}</TableCell>
                      <TableCell className="font-bold text-green-600">{invoice.totalAmount.toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}</TableCell>
                      <TableCell>
                        <Badge variant={
                          invoice.paymentMethod === 'cash' ? 'default' :
                          invoice.paymentMethod === 'card' ? 'secondary' :
                          'destructive'
                        }>
                          {invoice.paymentMethod === 'cash' ? (language === 'ar' ? 'نقدي' : 'Cash') :
                           invoice.paymentMethod === 'card' ? (language === 'ar' ? 'شبكة' : 'Card') :
                           (language === 'ar' ? 'آجل' : 'Credit')}
                        </Badge>
                      </TableCell>
                      <TableCell>{invoice.customerName || '-'}</TableCell>
                      <TableCell>
                        <div className="flex gap-2 justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-blue-50 hover:text-blue-600"
                            onClick={() => handlePrintInvoice(invoice)}
                          >
                            <Printer size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* معاينة الطباعة */}
      {selectedInvoice && (
        <PrintableInvoiceV2
          invoiceData={selectedInvoice}
          qrCodeUrl={qrCodeUrl}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
};

export default InvoicesHistory;
