import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { getInvoices } from '../services/api';
import { Plus, Search, Eye, Download } from 'lucide-react';
import AddInvoiceDialog from '../components/dialogs/AddInvoiceDialog';

const Invoices = () => {
  const { t, language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const data = await getInvoices();
      setInvoices(data);
    } catch (error) {
      console.error('Error loading invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber && invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customer.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    return matchesSearch && invoice.type === activeTab;
  });

  const handleViewInvoice = (invoice) => {
    // فتح الفاتورة في نافذة جديدة للمعاينة
    const invoiceWindow = window.open('', '_blank', 'width=800,height=600');
    if (invoiceWindow) {
      invoiceWindow.document.write(`
        <!DOCTYPE html>
        <html dir="${language === 'ar' ? 'rtl' : 'ltr'}">
        <head>
          <title>${language === 'ar' ? 'فاتورة' : 'Invoice'} ${invoice.invoiceNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; direction: ${language === 'ar' ? 'rtl' : 'ltr'}; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1e5a8e; padding-bottom: 20px; }
            .invoice-info { margin: 20px 0; }
            .invoice-info div { margin: 10px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: ${language === 'ar' ? 'right' : 'left'}; }
            th { background-color: #1e5a8e; color: white; }
            .total { font-size: 18px; font-weight: bold; text-align: ${language === 'ar' ? 'left' : 'right'}; margin-top: 20px; }
            .status { padding: 5px 10px; border-radius: 5px; display: inline-block; }
            .status-paid { background-color: #d4edda; color: #155724; }
            .status-pending { background-color: #fff3cd; color: #856404; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${language === 'ar' ? 'فاتورة' : 'Invoice'}</h1>
            <h2>${invoice.invoiceNumber}</h2>
          </div>
          
          <div class="invoice-info">
            <div><strong>${language === 'ar' ? 'العميل:' : 'Customer:'}</strong> ${invoice.customer}</div>
            <div><strong>${language === 'ar' ? 'التاريخ:' : 'Date:'}</strong> ${invoice.date}</div>
            <div><strong>${language === 'ar' ? 'النوع:' : 'Type:'}</strong> ${invoice.type === 'sale' ? (language === 'ar' ? 'بيع' : 'Sale') : (language === 'ar' ? 'شراء' : 'Purchase')}</div>
            <div><strong>${language === 'ar' ? 'الحالة:' : 'Status:'}</strong> 
              <span class="status status-${invoice.status}">
                ${invoice.status === 'paid' ? (language === 'ar' ? 'مدفوع' : 'Paid') : (language === 'ar' ? 'معلق' : 'Pending')}
              </span>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>${language === 'ar' ? 'المنتج' : 'Product'}</th>
                <th>${language === 'ar' ? 'الكمية' : 'Quantity'}</th>
                <th>${language === 'ar' ? 'السعر' : 'Price'}</th>
                <th>${language === 'ar' ? 'الإجمالي' : 'Total'}</th>
              </tr>
            </thead>
            <tbody>
              ${(invoice.items || []).map(item => `
                <tr>
                  <td>${item.product || ''}</td>
                  <td>${item.quantity || 0}</td>
                  <td>${(item.price || 0).toLocaleString()} ${language === 'ar' ? 'ريال' : 'SAR'}</td>
                  <td>${((item.quantity || 0) * (item.price || 0)).toLocaleString()} ${language === 'ar' ? 'ريال' : 'SAR'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="total">
            <div>${language === 'ar' ? 'الضريبة:' : 'Tax:'} ${(invoice.tax || 0).toLocaleString()} ${language === 'ar' ? 'ريال' : 'SAR'}</div>
            <div style="margin-top: 10px; font-size: 20px;">${language === 'ar' ? 'المجموع الكلي:' : 'Total:'} ${(invoice.total || 0).toLocaleString()} ${language === 'ar' ? 'ريال' : 'SAR'}</div>
          </div>
          
          <div style="text-align: center; margin-top: 50px;">
            <button onclick="window.print()" style="padding: 10px 30px; background-color: #1e5a8e; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">
              ${language === 'ar' ? 'طباعة' : 'Print'}
            </button>
          </div>
        </body>
        </html>
      `);
      invoiceWindow.document.close();
    }
  };

  const handleDownloadInvoice = (invoice) => {
    // تحويل الفاتورة إلى CSV
    let csvContent = `${language === 'ar' ? 'فاتورة' : 'Invoice'} ${invoice.invoiceNumber}\n`;
    csvContent += `${language === 'ar' ? 'العميل' : 'Customer'},${invoice.customer}\n`;
    csvContent += `${language === 'ar' ? 'التاريخ' : 'Date'},${invoice.date}\n`;
    csvContent += `${language === 'ar' ? 'النوع' : 'Type'},${invoice.type === 'sale' ? (language === 'ar' ? 'بيع' : 'Sale') : (language === 'ar' ? 'شراء' : 'Purchase')}\n`;
    csvContent += `${language === 'ar' ? 'الحالة' : 'Status'},${invoice.status === 'paid' ? (language === 'ar' ? 'مدفوع' : 'Paid') : (language === 'ar' ? 'معلق' : 'Pending')}\n\n`;
    csvContent += `${language === 'ar' ? 'المنتج' : 'Product'},${language === 'ar' ? 'الكمية' : 'Quantity'},${language === 'ar' ? 'السعر' : 'Price'},${language === 'ar' ? 'الإجمالي' : 'Total'}\n`;
    
    (invoice.items || []).forEach(item => {
      csvContent += `${item.product || ''},${item.quantity || 0},${item.price || 0},${(item.quantity || 0) * (item.price || 0)}\n`;
    });
    
    csvContent += `\n${language === 'ar' ? 'الضريبة' : 'Tax'},${invoice.tax || 0}\n`;
    csvContent += `${language === 'ar' ? 'المجموع الكلي' : 'Total'},${invoice.total || 0}\n`;

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `invoice_${invoice.invoiceNumber}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{t('invoices')}</h1>
        <Button onClick={() => setDialogOpen(true)} className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2 w-full sm:w-auto">
          <Plus size={20} />
          <span className="hidden sm:inline">{t('addInvoice')}</span>
          <span className="sm:hidden">{language === 'ar' ? 'إضافة' : 'Add'}</span>
        </Button>
      </div>

      <AddInvoiceDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
        onSuccess={loadInvoices}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400`} size={20} />
              <Input
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={language === 'ar' ? 'pr-10' : 'pl-10'}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">{language === 'ar' ? 'الكل' : 'All'}</TabsTrigger>
              <TabsTrigger value="sale">{t('sale')}</TabsTrigger>
              <TabsTrigger value="purchase">{t('purchase')}</TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('invoiceNumber')}</TableHead>
                    <TableHead>{language === 'ar' ? 'النوع' : 'Type'}</TableHead>
                    <TableHead>{language === 'ar' ? 'العميل/المورد' : 'Customer/Supplier'}</TableHead>
                    <TableHead>{t('date')}</TableHead>
                    <TableHead>{t('total')}</TableHead>
                    <TableHead>{t('status')}</TableHead>
                    <TableHead className="text-center">{t('actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <TableRow key={invoice.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{invoice.invoiceNumber || invoice.id}</TableCell>
                      <TableCell>
                        <Badge variant={invoice.type === 'sale' ? 'default' : 'secondary'}>
                          {t(invoice.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>{invoice.customer}</TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell className="font-semibold text-green-600">
                        {invoice.total.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={invoice.status === 'paid' ? 'default' : 'destructive'}>
                          {t(invoice.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="hover:bg-blue-50 hover:text-blue-600"
                            onClick={() => handleViewInvoice(invoice)}
                            title={language === 'ar' ? 'معاينة' : 'Preview'}
                          >
                            <Eye size={16} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="hover:bg-green-50 hover:text-green-600"
                            onClick={() => handleDownloadInvoice(invoice)}
                            title={language === 'ar' ? 'تنزيل' : 'Download'}
                          >
                            <Download size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Invoices;