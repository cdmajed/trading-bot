import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import { useToast } from '../hooks/use-toast';
import {
  ArrowLeft,
  Download,
  Printer,
  AlertCircle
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

const SupplierDetails = () => {
  const { supplierId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { toast } = useToast();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [loading, setLoading] = useState(true);
  const [supplierData, setSupplierData] = useState(null);

  useEffect(() => {
    fetchSupplierDetails();
  }, [supplierId]);

  const fetchSupplierDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${apiUrl}/api/suppliers/${supplierId}/detailed-report`
      );
      setSupplierData(response.data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Failed to fetch supplier details'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    if (!supplierData) return;

    const supplier = supplierData.supplier;
    const stats = supplierData.statistics;
    
    let csvContent = 'تقرير تفصيلي للمورد\n';
    csvContent += `اسم المورد,${supplier.name}\n`;
    csvContent += `البريد الإلكتروني,${supplier.email}\n`;
    csvContent += `الهاتف,${supplier.phone}\n\n`;
    csvContent += `الإحصائيات\n`;
    csvContent += `إجمالي فواتير الشراء,${stats.totalPurchaseInvoices}\n`;
    csvContent += `إجمالي الإنفاق,${stats.totalSpent}\n`;
    csvContent += `إجمالي المدفوع,${stats.totalPaid}\n`;
    csvContent += `الرصيد الحالي,${stats.currentBalance}\n`;
    csvContent += `المبلغ المستحق,${stats.outstandingAmount}\n\n`;
    csvContent += `المعاملات الأخيرة\n`;
    csvContent += `النوع,التاريخ,المبلغ,الوصف\n`;
    
    supplierData.recentTransactions.forEach(trans => {
      csvContent += `${trans.type},${trans.date},${trans.amount},${trans.description}\n`;
    });

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `supplier_report_${supplier.name}_${new Date().toISOString().split('T')[0]}.csv`;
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

  if (!supplierData) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-xl">{language === 'ar' ? 'لم يتم العثور على المورد' : 'Supplier not found'}</p>
        <Button onClick={() => navigate('/suppliers')} className="mt-4">
          {language === 'ar' ? 'العودة للموردين' : 'Back to Suppliers'}
        </Button>
      </div>
    );
  }

  const { supplier, statistics, recentTransactions } = supplierData;

  return (
    <div className="p-6 print:p-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6 print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate('/suppliers')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {language === 'ar' ? 'رجوع' : 'Back'}
          </Button>
          <h1 className="text-3xl font-bold">
            {language === 'ar' ? 'تفاصيل المورد' : 'Supplier Details'}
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

      {/* Supplier Info Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">{supplier.name}</CardTitle>
          <CardDescription>
            {supplier.email} • {supplier.phone}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">{language === 'ar' ? 'الحالة' : 'Status'}</p>
              <p className={`text-lg font-semibold ${supplier.status === 'active' ? 'text-green-600' : 'text-gray-600'}`}>
                {supplier.status === 'active'
                  ? language === 'ar' ? 'نشط' : 'Active'
                  : language === 'ar' ? 'غير نشط' : 'Inactive'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">{language === 'ar' ? 'الرصيد' : 'Balance'}</p>
              <p className="text-lg font-semibold">{formatCurrency(supplier.balance)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'إجمالي الإنفاق' : 'Total Spent'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(statistics.totalSpent)}</p>
            <p className="text-xs text-gray-500 mt-1">
              {statistics.totalPurchaseInvoices}{' '}
              {language === 'ar' ? 'فاتورة' : 'invoices'}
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
              {language === 'ar' ? 'المبلغ المستحق' : 'Outstanding'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-600">{formatCurrency(statistics.outstandingAmount)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'عمليات التعبئة' : 'Refills'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{statistics.totalRefills}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for detailed data */}
      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full grid-cols-2 print:hidden">
          <TabsTrigger value="transactions">
            {language === 'ar' ? 'المعاملات الأخيرة' : 'Recent Transactions'}
          </TabsTrigger>
          <TabsTrigger value="invoices">
            {language === 'ar' ? 'فواتير الشراء' : 'Purchase Invoices'}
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
                      <TableHead>{language === 'ar' ? 'الوصف' : 'Description'}</TableHead>
                      <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTransactions.map((trans, index) => (
                      <TableRow key={index}>
                        <TableCell>{formatDate(trans.date)}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            trans.type === 'purchase_invoice'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {trans.type === 'purchase_invoice'
                              ? language === 'ar' ? 'فاتورة' : 'Invoice'
                              : language === 'ar' ? 'تعبئة' : 'Refill'}
                          </span>
                        </TableCell>
                        <TableCell>{trans.description}</TableCell>
                        <TableCell className="font-semibold">{formatCurrency(trans.amount)}</TableCell>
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
              <CardTitle>{language === 'ar' ? 'فواتير الشراء' : 'Purchase Invoices'}</CardTitle>
            </CardHeader>
            <CardContent>
              {supplierData.purchaseInvoices && supplierData.purchaseInvoices.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'ar' ? 'رقم الفاتورة' : 'Invoice Number'}</TableHead>
                      <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                      <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {supplierData.purchaseInvoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                        <TableCell>{formatDate(invoice.date)}</TableCell>
                        <TableCell className="font-semibold">{formatCurrency(invoice.total)}</TableCell>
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

export default SupplierDetails;
