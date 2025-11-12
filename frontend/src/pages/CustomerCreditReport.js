import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { ArrowLeft, User, CreditCard, TrendingUp, AlertTriangle } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CustomerCreditReport = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, [customerId]);

  const loadReport = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/fuel/customers/${customerId}/report`);
      setReport(response.data);
    } catch (error) {
      console.error('Error loading report:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل التقرير' : 'Failed to load report',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-6 text-center">
        <p className="text-lg text-gray-600">{language === 'ar' ? 'لم يتم العثور على التقرير' : 'Report not found'}</p>
      </div>
    );
  }

  const { customer, sales, summary } = report;
  const usagePercentage = (summary.currentBalance / summary.creditLimit) * 100;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/customers')}>
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">
            {language === 'ar' ? 'تقرير العميل الآجل' : 'Credit Customer Report'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">{customer.name}</p>
        </div>
      </div>

      {/* Customer Info & Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <User className="text-blue-600" size={40} />
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'معلومات العميل' : 'Customer Info'}</p>
                <p className="font-bold text-lg">{customer.name}</p>
                <p className="text-sm text-gray-500">{customer.phone}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <CreditCard className="text-orange-600" size={40} />
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'الحد الائتماني' : 'Credit Limit'}</p>
                <p className="font-bold text-lg">{summary.creditLimit.toLocaleString()} {language === 'ar' ? 'ر.س' : 'SAR'}</p>
                <p className="text-sm text-green-600">
                  {language === 'ar' ? 'المتاح:' : 'Available:'} {summary.availableCredit.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <TrendingUp className={usagePercentage > 80 ? 'text-red-600' : 'text-blue-600'} size={40} />
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'الرصيد المستحق' : 'Balance Due'}</p>
                <p className={`font-bold text-lg ${usagePercentage > 80 ? 'text-red-600' : 'text-orange-600'}`}>
                  {summary.currentBalance.toLocaleString()} {language === 'ar' ? 'ر.س' : 'SAR'}
                </p>
                <p className="text-sm text-gray-500">
                  {usagePercentage.toFixed(1)}% {language === 'ar' ? 'مستخدم' : 'used'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Credit Usage Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{language === 'ar' ? 'استخدام الحد الائتماني' : 'Credit Usage'}</span>
              <span className="font-bold">{usagePercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className={`h-4 rounded-full transition-all ${
                  usagePercentage > 90 ? 'bg-red-600' :
                  usagePercentage > 80 ? 'bg-orange-600' :
                  'bg-green-600'
                }`}
                style={{ width: `${Math.min(usagePercentage, 100)}%` }}
              />
            </div>
            {usagePercentage > 80 && (
              <div className="flex items-center gap-2 text-orange-600 text-sm mt-2">
                <AlertTriangle size={16} />
                <span>
                  {language === 'ar' ? 'تحذير: اقترب من الحد الائتماني' : 'Warning: Approaching credit limit'}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sales Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">{language === 'ar' ? 'عدد الفواتير' : 'Invoice Count'}</p>
              <p className="text-3xl font-bold text-blue-600">{summary.totalCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">{language === 'ar' ? 'إجمالي المبيعات' : 'Total Sales'}</p>
              <p className="text-3xl font-bold text-green-600">
                {summary.totalAmount.toLocaleString()} {language === 'ar' ? 'ر.س' : 'SAR'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">{language === 'ar' ? 'متوسط الفاتورة' : 'Average Invoice'}</p>
              <p className="text-3xl font-bold text-orange-600">
                {(summary.totalAmount / summary.totalCount || 0).toFixed(0)} {language === 'ar' ? 'ر.س' : 'SAR'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales History */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'ar' ? 'سجل الفواتير' : 'Invoice History'}</CardTitle>
        </CardHeader>
        <CardContent>
          {sales.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              {language === 'ar' ? 'لا توجد فواتير' : 'No invoices'}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'رقم الفاتورة' : 'Invoice #'}</TableHead>
                  <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                  <TableHead>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الكمية (لتر)' : 'Quantity (L)'}</TableHead>
                  <TableHead>{language === 'ar' ? 'السعر/لتر' : 'Price/L'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.map(sale => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-bold">{sale.saleNumber}</TableCell>
                    <TableCell>{sale.date} {sale.time}</TableCell>
                    <TableCell>{sale.fuelTypeName}</TableCell>
                    <TableCell className="text-blue-600 font-bold">{sale.quantity.toFixed(2)}</TableCell>
                    <TableCell className="font-mono">{sale.pricePerLiter.toFixed(2)}</TableCell>
                    <TableCell className="text-green-600 font-bold">
                      {sale.totalAmount.toFixed(2)} {language === 'ar' ? 'ر.س' : 'SAR'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{sale.status === 'completed' ? (language === 'ar' ? 'مكتمل' : 'Completed') : sale.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerCreditReport;
