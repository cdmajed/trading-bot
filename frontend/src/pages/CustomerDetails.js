import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import { useToast } from '../hooks/use-toast';
import {
  ArrowLeft,
  Download,
  Printer,
  Receipt,
  TrendingUp,
  AlertCircle,
  Calendar,
  DollarSign,
  FileText
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const CustomerDetails = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { toast } = useToast();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [loading, setLoading] = useState(true);
  const [customerData, setCustomerData] = useState(null);

  useEffect(() => {
    fetchCustomerDetails();
  }, [customerId]);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${apiUrl}/api/customers/${customerId}/detailed-report`
      );
      setCustomerData(response.data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Failed to fetch customer details'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    if (!customerData) return;

    // تحويل البيانات إلى CSV
    const customer = customerData.customer;
    const stats = customerData.statistics;
    
    let csvContent = 'تقرير تفصيلي للعميل\n';
    csvContent += `اسم العميل,${customer.name}\n`;
    csvContent += `البريد الإلكتروني,${customer.email}\n`;
    csvContent += `الهاتف,${customer.phone}\n`;
    csvContent += `نوع العميل,${customer.customerType === 'credit' ? 'آجل' : 'نقدي'}\n`;
    csvContent += `\n`;
    csvContent += `الإحصائيات\n`;
    csvContent += `إجمالي الفواتير,${stats.totalInvoices}\n`;
    csvContent += `إجمالي مبيعات الوقود,${stats.totalFuelSales}\n`;
    csvContent += `إجمالي المشتريات,${stats.totalPurchases}\n`;
    csvContent += `إجمالي المدفوع,${stats.totalPaid}\n`;
    csvContent += `الرصيد الحالي,${stats.currentBalance}\n`;
    csvContent += `\n`;
    csvContent += `المعاملات الأخيرة\n`;
    csvContent += `النوع,التاريخ,الرقم,المبلغ,الحالة\n`;
    
    customerData.recentTransactions.forEach(trans => {
      csvContent += `${trans.description},${trans.date},${trans.number || ''},${trans.amount},${trans.status || ''}\n`;
    });

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `customer_report_${customer.name}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: language === 'ar' ? 'تم التصدير' : 'Exported',
      description: language === 'ar' ? 'تم تصدير التقرير بنجاح' : 'Report exported successfully'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR'
    }).format(amount || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('ar-SA');
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!customerData) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-xl">{language === 'ar' ? 'لم يتم العثور على العميل' : 'Customer not found'}</p>
        <Button onClick={() => navigate('/customers')} className="mt-4">
          {language === 'ar' ? 'العودة للعملاء' : 'Back to Customers'}
        </Button>
      </div>
    );
  }

  const { customer, statistics, recentTransactions, salesByMonth } = customerData;

  return (
    <div className="p-6 print:p-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6 print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate('/customers')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {language === 'ar' ? 'رجوع' : 'Back'}
          </Button>
          <h1 className="text-3xl font-bold">
            {language === 'ar' ? 'تفاصيل العميل' : 'Customer Details'}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            {language === 'ar' ? 'تصدير' : 'Export'}
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            {language === 'ar' ? 'طباعة' : 'Print'}
          </Button>
        </div>
      </div>

      {/* Customer Info Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">{customer.name}</CardTitle>
          <CardDescription>
            {customer.email} • {customer.phone}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500">{language === 'ar' ? 'نوع العميل' : 'Customer Type'}</p>
              <p className="text-lg font-semibold">
                {customer.customerType === 'credit'
                  ? language === 'ar' ? 'آجل' : 'Credit'
                  : language === 'ar' ? 'نقدي' : 'Cash'}
              </p>
            </div>
            {customer.customerType === 'credit' && (
              <>
                <div>
                  <p className="text-sm text-gray-500">{language === 'ar' ? 'الحد الائتماني' : 'Credit Limit'}</p>
                  <p className="text-lg font-semibold">{formatCurrency(customer.creditLimit)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">{language === 'ar' ? 'الائتمان المتاح' : 'Available Credit'}</p>
                  <p className="text-lg font-semibold text-green-600">
                    {formatCurrency(statistics.availableCredit)}
                  </p>
                </div>
              </>
            )}
            <div>
              <p className="text-sm text-gray-500">{language === 'ar' ? 'الحالة' : 'Status'}</p>
              <p className={`text-lg font-semibold ${customer.status === 'active' ? 'text-green-600' : 'text-gray-600'}`}>
                {customer.status === 'active'
                  ? language === 'ar' ? 'نشط' : 'Active'
                  : language === 'ar' ? 'غير نشط' : 'Inactive'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'إجمالي المشتريات' : 'Total Purchases'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(statistics.totalPurchases)}</p>
            <p className="text-xs text-gray-500 mt-1">
              {statistics.totalInvoices + statistics.totalFuelSales}{' '}
              {language === 'ar' ? 'معاملة' : 'transactions'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'المبلغ المدفوع' : 'Total Paid'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(statistics.totalPaid)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'الرصيد الحالي' : 'Current Balance'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${statistics.currentBalance > 0 ? 'text-orange-600' : 'text-gray-600'}`}>
              {formatCurrency(statistics.currentBalance)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'مبيعات الوقود' : 'Fuel Sales'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{statistics.totalFuelSales}</p>
            <p className="text-xs text-gray-500 mt-1">
              {language === 'ar' ? 'عملية' : 'transactions'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for detailed data */}
      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full grid-cols-3 print:hidden">
          <TabsTrigger value="transactions">
            {language === 'ar' ? 'المعاملات الأخيرة' : 'Recent Transactions'}
          </TabsTrigger>
          <TabsTrigger value="invoices">
            {language === 'ar' ? 'الفواتير' : 'Invoices'}
          </TabsTrigger>
          <TabsTrigger value="fuel-sales">
            {language === 'ar' ? 'مبيعات الوقود' : 'Fuel Sales'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'المعاملات الأخيرة' : 'Recent Transactions'}</CardTitle>
            </CardHeader>
            <CardContent>
              {recentTransactions && recentTransactions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                      <TableHead>{language === 'ar' ? 'النوع' : 'Type'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الرقم' : 'Number'}</TableHead>
                      <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTransactions.map((trans, index) => (
                      <TableRow key={index}>
                        <TableCell>{formatDate(trans.date)}</TableCell>
                        <TableCell>{trans.description}</TableCell>
                        <TableCell>{trans.number || '-'}</TableCell>
                        <TableCell className="font-semibold">{formatCurrency(trans.amount)}</TableCell>
                        <TableCell>
                          {trans.status && (
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              trans.status === 'paid' || trans.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-orange-100 text-orange-800'
                            }`}>
                              {trans.status === 'paid' || trans.status === 'completed'
                                ? language === 'ar' ? 'مدفوع' : 'Paid'
                                : language === 'ar' ? 'معلق' : 'Pending'}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center py-8 text-gray-500">
                  {language === 'ar' ? 'لا توجد معاملات' : 'No transactions found'}
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'جميع الفواتير' : 'All Invoices'}</CardTitle>
            </CardHeader>
            <CardContent>
              {customerData.invoices && customerData.invoices.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'ar' ? 'رقم الفاتورة' : 'Invoice Number'}</TableHead>
                      <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                      <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الضريبة' : 'Tax'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customerData.invoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                        <TableCell>{formatDate(invoice.date)}</TableCell>
                        <TableCell className="font-semibold">{formatCurrency(invoice.total)}</TableCell>
                        <TableCell>{formatCurrency(invoice.tax)}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            invoice.status === 'paid'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}>
                            {invoice.status === 'paid'
                              ? language === 'ar' ? 'مدفوع' : 'Paid'
                              : language === 'ar' ? 'معلق' : 'Pending'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center py-8 text-gray-500">
                  {language === 'ar' ? 'لا توجد فواتير' : 'No invoices found'}
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fuel-sales">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'مبيعات الوقود' : 'Fuel Sales'}</CardTitle>
            </CardHeader>
            <CardContent>
              {customerData.fuelSales && customerData.fuelSales.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'ar' ? 'رقم البيع' : 'Sale Number'}</TableHead>
                      <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الكمية (لتر)' : 'Quantity (L)'}</TableHead>
                      <TableHead>{language === 'ar' ? 'السعر/لتر' : 'Price/L'}</TableHead>
                      <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                      <TableHead>{language === 'ar' ? 'طريقة الدفع' : 'Payment'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customerData.fuelSales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-medium">{sale.saleNumber}</TableCell>
                        <TableCell>{formatDate(sale.date)}</TableCell>
                        <TableCell>{sale.quantity.toFixed(2)}</TableCell>
                        <TableCell>{formatCurrency(sale.pricePerLiter)}</TableCell>
                        <TableCell className="font-semibold">{formatCurrency(sale.totalAmount)}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            sale.paymentMethod === 'cash'
                              ? 'bg-green-100 text-green-800'
                              : sale.paymentMethod === 'card'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-orange-100 text-orange-800'
                          }`}>
                            {sale.paymentMethod === 'cash'
                              ? language === 'ar' ? 'نقدي' : 'Cash'
                              : sale.paymentMethod === 'card'
                              ? language === 'ar' ? 'شبكة' : 'Card'
                              : language === 'ar' ? 'آجل' : 'Credit'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center py-8 text-gray-500">
                  {language === 'ar' ? 'لا توجد مبيعات وقود' : 'No fuel sales found'}
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .print\\:hidden {
            display: none !important;
          }
          @page {
            size: A4;
            margin: 1cm;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerDetails;
