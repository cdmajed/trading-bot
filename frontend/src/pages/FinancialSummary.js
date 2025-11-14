import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import { useToast } from '../components/ui/use-toast';
import { useAuth } from '../contexts/AuthContext';
import {
  DollarSign,
  Wallet,
  CreditCard,
  TrendingUp,
  Users,
  Building2,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const FinancialSummary = () => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const { user } = useAuth();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [loading, setLoading] = useState(true);
  const [cashSummary, setCashSummary] = useState(null);
  const [creditSummary, setCreditSummary] = useState(null);
  const [financialOverview, setFinancialOverview] = useState(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [cashRes, creditRes, overviewRes] = await Promise.all([
        axios.get(`${apiUrl}/api/fuel/financial/cash-summary`),
        axios.get(`${apiUrl}/api/fuel/financial/credit-summary`),
        axios.get(`${apiUrl}/api/fuel/financial/overview`)
      ]);
      
      setCashSummary(cashRes.data);
      setCreditSummary(creditRes.data);
      setFinancialOverview(overviewRes.data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Failed to fetch financial data'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR'
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <h1 className="text-3xl font-bold mb-6">
        {language === 'ar' ? 'الملخص المالي' : 'Financial Summary'}
      </h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'إجمالي المبيعات' : 'Total Sales'}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(financialOverview?.totalSales)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'الكاش المتوفر' : 'Available Cash'}
            </CardTitle>
            <Wallet className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(cashSummary?.availableCash)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {cashSummary?.details?.cashSalesCount}{' '}
              {language === 'ar' ? 'معاملة نقدية' : 'cash transactions'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'إجمالي الديون' : 'Total Debts'}
            </CardTitle>
            <CreditCard className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(creditSummary?.totalDebt)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {creditSummary?.totalCustomersWithDebt}{' '}
              {language === 'ar' ? 'عميل مديون' : 'customers with debt'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'أرصدة البنوك' : 'Bank Balances'}
            </CardTitle>
            <Building2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(financialOverview?.bankAccounts?.totalBalance)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {financialOverview?.bankAccounts?.accountsCount}{' '}
              {language === 'ar' ? 'حساب بنكي' : 'bank accounts'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Sales Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'المبيعات النقدية' : 'Cash Sales'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialOverview?.cash?.amount)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {financialOverview?.cash?.percentage}% {language === 'ar' ? 'من الإجمالي' : 'of total'} ({financialOverview?.cash?.count} {language === 'ar' ? 'معاملة' : 'transactions'})
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'المبيعات الآجلة' : 'Credit Sales'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialOverview?.credit?.amount)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {financialOverview?.credit?.percentage}% {language === 'ar' ? 'من الإجمالي' : 'of total'} ({financialOverview?.credit?.count} {language === 'ar' ? 'معاملة' : 'transactions'})
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'مبيعات الشبكة' : 'Card Sales'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(financialOverview?.card?.amount)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {financialOverview?.card?.percentage}% {language === 'ar' ? 'من الإجمالي' : 'of total'} ({financialOverview?.card?.count} {language === 'ar' ? 'معاملة' : 'transactions'})
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tabs */}
      <Tabs defaultValue="cash" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cash">
            {language === 'ar' ? 'تفاصيل الكاش' : 'Cash Details'}
          </TabsTrigger>
          <TabsTrigger value="credit">
            {language === 'ar' ? 'تفاصيل الديون' : 'Credit Details'}
          </TabsTrigger>
          <TabsTrigger value="assets">
            {language === 'ar' ? 'الأصول السائلة' : 'Liquid Assets'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cash">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'تفاصيل الكاش المتوفر' : 'Available Cash Details'}</CardTitle>
              <CardDescription>
                {language === 'ar' ? 'تحليل مصادر الكاش المتوفر' : 'Analysis of available cash sources'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium">
                    {language === 'ar' ? 'إجمالي المبيعات النقدية' : 'Total Cash Sales'}
                  </span>
                  <span className="text-xl font-bold text-green-600">
                    {formatCurrency(cashSummary?.totalCashSales)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium">
                    {language === 'ar' ? 'الورديات المفتوحة' : 'Open Shifts'}
                  </span>
                  <span className="text-xl font-bold">
                    {cashSummary?.openShiftsCount || 0} {language === 'ar' ? 'وردية' : 'shifts'}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium">
                    {language === 'ar' ? 'كاش الورديات المفتوحة' : 'Open Shifts Cash'}
                  </span>
                  <span className="text-xl font-bold">
                    {formatCurrency(cashSummary?.openShiftsCash)}
                  </span>
                </div>

                {cashSummary?.details?.openShifts && cashSummary.details.openShifts.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold mb-3">
                      {language === 'ar' ? 'الورديات النشطة حالياً' : 'Currently Active Shifts'}
                    </h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{language === 'ar' ? 'رقم الوردية' : 'Shift Number'}</TableHead>
                          <TableHead>{language === 'ar' ? 'الموظف' : 'Employee'}</TableHead>
                          <TableHead>{language === 'ar' ? 'تاريخ البدء' : 'Start Date'}</TableHead>
                          <TableHead>{language === 'ar' ? 'الكاش الافتتاحي' : 'Opening Cash'}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {cashSummary.details.openShifts.map((shift) => (
                          <TableRow key={shift.id}>
                            <TableCell className="font-medium">{shift.shiftNumber}</TableCell>
                            <TableCell>{shift.employeeName}</TableCell>
                            <TableCell>{shift.startDate}</TableCell>
                            <TableCell className="font-bold text-green-600">
                              {formatCurrency(shift.openingCash)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="credit">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'تفاصيل الديون (المبيعات الآجلة)' : 'Credit Details (Debts)'}</CardTitle>
              <CardDescription>
                {language === 'ar' ? 'قائمة العملاء والمبالغ المستحقة' : 'List of customers and outstanding amounts'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-orange-50 rounded-lg flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-900">
                    {language === 'ar' ? 'إجمالي الديون:' : 'Total Debts:'} {formatCurrency(creditSummary?.totalDebt)}
                  </p>
                  <p className="text-sm text-orange-700 mt-1">
                    {creditSummary?.totalCustomersWithDebt} {language === 'ar' ? 'عميل لديه مبالغ مستحقة' : 'customers have outstanding amounts'}
                  </p>
                </div>
              </div>

              {creditSummary?.customerDebts && creditSummary.customerDebts.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'ar' ? 'اسم العميل' : 'Customer Name'}</TableHead>
                      <TableHead>{language === 'ar' ? 'إجمالي الدين' : 'Total Debt'}</TableHead>
                      <TableHead>{language === 'ar' ? 'عدد المبيعات' : 'Sales Count'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الحد الائتماني' : 'Credit Limit'}</TableHead>
                      <TableHead>{language === 'ar' ? 'المتاح' : 'Available'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {creditSummary.customerDebts.map((customer) => (
                      <TableRow key={customer.customerId}>
                        <TableCell className="font-medium">{customer.customerName}</TableCell>
                        <TableCell className="font-bold text-orange-600">
                          {formatCurrency(customer.totalDebt)}
                        </TableCell>
                        <TableCell>{customer.salesCount}</TableCell>
                        <TableCell>
                          {formatCurrency(customer.creditLimit || 0)}
                        </TableCell>
                        <TableCell className={customer.availableCredit < 0 ? 'text-red-600 font-semibold' : 'text-green-600'}>
                          {formatCurrency(customer.availableCredit || 0)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  {language === 'ar' ? 'لا توجد ديون مسجلة' : 'No debts recorded'}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assets">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'الأصول السائلة' : 'Liquid Assets'}</CardTitle>
              <CardDescription>
                {language === 'ar' ? 'الكاش والبنوك القابلة للاستخدام الفوري' : 'Cash and banks available for immediate use'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                  <div>
                    <p className="font-medium text-green-900">
                      {language === 'ar' ? 'الكاش المتوفر' : 'Available Cash'}
                    </p>
                    <p className="text-sm text-green-700 mt-1">
                      {language === 'ar' ? 'المبالغ النقدية في المحطة' : 'Cash amounts at the station'}
                    </p>
                  </div>
                  <span className="text-2xl font-bold text-green-600">
                    {formatCurrency(cashSummary?.availableCash)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-medium text-blue-900">
                      {language === 'ar' ? 'أرصدة البنوك' : 'Bank Balances'}
                    </p>
                    <p className="text-sm text-blue-700 mt-1">
                      {financialOverview?.bankAccounts?.accountsCount || 0} {language === 'ar' ? 'حساب بنكي نشط' : 'active bank accounts'}
                    </p>
                  </div>
                  <span className="text-2xl font-bold text-blue-600">
                    {formatCurrency(financialOverview?.bankAccounts?.totalBalance)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-4 bg-gray-100 rounded-lg border-2 border-gray-300">
                  <div>
                    <p className="font-bold text-gray-900 text-lg">
                      {language === 'ar' ? 'إجمالي الأصول السائلة' : 'Total Liquid Assets'}
                    </p>
                    <p className="text-sm text-gray-700 mt-1">
                      {language === 'ar' ? 'الكاش + البنوك' : 'Cash + Banks'}
                    </p>
                  </div>
                  <span className="text-3xl font-bold text-gray-900">
                    {formatCurrency(financialOverview?.liquidAssets)}
                  </span>
                </div>

                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                  <h3 className="font-semibold text-yellow-900 mb-2">
                    {language === 'ar' ? '📊 ملاحظة مالية' : '📊 Financial Note'}
                  </h3>
                  <p className="text-sm text-yellow-800">
                    {language === 'ar'
                      ? 'الأصول السائلة هي الأموال المتاحة للاستخدام الفوري. المبيعات الآجلة (الديون) لا تعتبر ضمن الأصول السائلة حتى يتم تحصيلها.'
                      : 'Liquid assets are funds available for immediate use. Credit sales (debts) are not considered liquid assets until collected.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FinancialSummary;
