import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import axios from 'axios';
import { BarChart3, Download, TrendingUp, Droplet, Gauge, Users, DollarSign } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelStationReports = () => {
  const { language } = useLanguage();
  const [dateRange, setDateRange] = useState({
    from: new Date().toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });
  
  const [reportData, setReportData] = useState({
    salesByFuel: [],
    salesByPayment: [],
    salesByPump: [],
    creditCustomers: [],
    shifts: [],
    purchases: [],
    summary: {
      totalSales: 0,
      totalQuantity: 0,
      totalTax: 0,
      totalCash: 0,
      totalCard: 0,
      totalCredit: 0
    }
  });

  const [activeTab, setActiveTab] = useState('summary');

  useEffect(() => {
    loadReports();
  }, [dateRange]);

  const loadReports = async () => {
    try {
      const [salesRes, purchasesRes, shiftsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/sales`),
        axios.get(`${BACKEND_URL}/api/fuel/purchases`),
        axios.get(`${BACKEND_URL}/api/fuel/shifts`)
      ]);

      const sales = salesRes.data.sales || [];
      const purchases = purchasesRes.data.refills || [];
      const shifts = shiftsRes.data.shifts || [];

      // تصفية حسب التاريخ
      const filteredSales = sales.filter(s => 
        s.date >= dateRange.from && s.date <= dateRange.to
      );

      // تقرير حسب نوع الوقود
      const salesByFuel = {};
      filteredSales.forEach(sale => {
        const fuelId = sale.fuelTypeId;
        if (!salesByFuel[fuelId]) {
          salesByFuel[fuelId] = {
            fuelTypeName: sale.fuelTypeName || 'Unknown',
            totalQuantity: 0,
            totalAmount: 0,
            salesCount: 0
          };
        }
        salesByFuel[fuelId].totalQuantity += sale.quantity;
        salesByFuel[fuelId].totalAmount += sale.totalAmount;
        salesByFuel[fuelId].salesCount += 1;
      });

      // تقرير حسب طريقة الدفع
      const salesByPayment = {
        cash: { amount: 0, count: 0, quantity: 0 },
        card: { amount: 0, count: 0, quantity: 0 },
        credit: { amount: 0, count: 0, quantity: 0 }
      };
      filteredSales.forEach(sale => {
        const method = sale.paymentMethod || 'cash';
        salesByPayment[method].amount += sale.totalAmount;
        salesByPayment[method].count += 1;
        salesByPayment[method].quantity += sale.quantity;
      });

      // تقرير حسب المضخة
      const salesByPump = {};
      filteredSales.forEach(sale => {
        const pumpId = sale.pumpId;
        if (!salesByPump[pumpId]) {
          salesByPump[pumpId] = {
            pumpId,
            totalQuantity: 0,
            totalAmount: 0,
            salesCount: 0
          };
        }
        salesByPump[pumpId].totalQuantity += sale.quantity;
        salesByPump[pumpId].totalAmount += sale.totalAmount;
        salesByPump[pumpId].salesCount += 1;
      });

      // العملاء الآجل
      const creditCustomers = {};
      filteredSales.filter(s => s.paymentMethod === 'credit' && s.customerId).forEach(sale => {
        const customerId = sale.customerId;
        if (!creditCustomers[customerId]) {
          creditCustomers[customerId] = {
            customerName: sale.customerName || 'Unknown',
            totalAmount: 0,
            salesCount: 0
          };
        }
        creditCustomers[customerId].totalAmount += sale.totalAmount;
        creditCustomers[customerId].salesCount += 1;
      });

      // الإجماليات
      const summary = {
        totalSales: filteredSales.reduce((sum, s) => sum + s.totalAmount, 0),
        totalQuantity: filteredSales.reduce((sum, s) => sum + s.quantity, 0),
        totalTax: filteredSales.reduce((sum, s) => sum + (s.taxAmount || 0), 0),
        totalCash: salesByPayment.cash.amount,
        totalCard: salesByPayment.card.amount,
        totalCredit: salesByPayment.credit.amount,
        salesCount: filteredSales.length
      };

      setReportData({
        salesByFuel: Object.values(salesByFuel),
        salesByPayment,
        salesByPump: Object.values(salesByPump),
        creditCustomers: Object.values(creditCustomers),
        shifts: shifts.filter(s => s.startDate >= dateRange.from && s.startDate <= dateRange.to),
        purchases: purchases.filter(p => p.date >= dateRange.from && p.date <= dateRange.to),
        summary
      });

    } catch (error) {
      console.error('Error loading reports:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل التقارير' : 'Failed to load reports',
        variant: 'destructive'
      });
    }
  };

  const exportReport = () => {
    let csvContent = '';
    
    if (activeTab === 'fuel') {
      csvContent = 'نوع الوقود,الكمية,المبلغ,عدد المبيعات\n';
      reportData.salesByFuel.forEach(item => {
        csvContent += `${item.fuelTypeName},${item.totalQuantity.toFixed(3)},${item.totalAmount.toFixed(3)},${item.salesCount}\n`;
      });
    } else if (activeTab === 'payment') {
      csvContent = 'طريقة الدفع,المبلغ,العدد,الكمية\n';
      csvContent += `نقدي,${reportData.salesByPayment.cash.amount.toFixed(3)},${reportData.salesByPayment.cash.count},${reportData.salesByPayment.cash.quantity.toFixed(3)}\n`;
      csvContent += `شبكة,${reportData.salesByPayment.card.amount.toFixed(3)},${reportData.salesByPayment.card.count},${reportData.salesByPayment.card.quantity.toFixed(3)}\n`;
      csvContent += `آجل,${reportData.salesByPayment.credit.amount.toFixed(3)},${reportData.salesByPayment.credit.count},${reportData.salesByPayment.credit.quantity.toFixed(3)}\n`;
    } else if (activeTab === 'customers') {
      csvContent = 'العميل,المبلغ,عدد الفواتير\n';
      reportData.creditCustomers.forEach(customer => {
        csvContent += `${customer.customerName},${customer.totalAmount.toFixed(3)},${customer.salesCount}\n`;
      });
    }

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `report_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast({
      title: language === 'ar' ? 'نجح' : 'Success',
      description: language === 'ar' ? 'تم تصدير التقرير بنجاح' : 'Report exported successfully'
    });
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BarChart3 className="text-blue-600" size={32} />
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">
              {language === 'ar' ? 'تقارير محطة الوقود' : 'Fuel Station Reports'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'ar' ? 'تقارير شاملة لجميع العمليات' : 'Comprehensive reports for all operations'}
            </p>
          </div>
        </div>
      </div>

      {/* فلتر التاريخ */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'من تاريخ' : 'From Date'}</Label>
              <Input
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'إلى تاريخ' : 'To Date'}</Label>
              <Input
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={exportReport} className="w-full bg-green-600">
                <Download size={20} className="mr-2" />
                {language === 'ar' ? 'تصدير' : 'Export'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* الإحصائيات العامة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">{language === 'ar' ? 'إجمالي المبيعات' : 'Total Sales'}</p>
                <p className="text-2xl font-bold">{reportData.summary.totalSales.toFixed(3)}</p>
                <p className="text-xs opacity-75">{language === 'ar' ? 'ريال سعودي' : 'SAR'}</p>
              </div>
              <DollarSign size={40} className="opacity-75" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">{language === 'ar' ? 'إجمالي الكمية' : 'Total Quantity'}</p>
                <p className="text-2xl font-bold">{reportData.summary.totalQuantity.toFixed(3)}</p>
                <p className="text-xs opacity-75">{language === 'ar' ? 'لتر' : 'Liters'}</p>
              </div>
              <Droplet size={40} className="opacity-75" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">{language === 'ar' ? 'إجمالي الضرائب' : 'Total Tax'}</p>
                <p className="text-2xl font-bold">{reportData.summary.totalTax.toFixed(3)}</p>
                <p className="text-xs opacity-75">{language === 'ar' ? 'ريال سعودي' : 'SAR'}</p>
              </div>
              <TrendingUp size={40} className="opacity-75" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">{language === 'ar' ? 'عدد المبيعات' : 'Sales Count'}</p>
                <p className="text-2xl font-bold">{reportData.summary.salesCount}</p>
                <p className="text-xs opacity-75">{language === 'ar' ? 'فاتورة' : 'Invoices'}</p>
              </div>
              <Gauge size={40} className="opacity-75" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* التبويبات */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={activeTab === 'summary' ? 'default' : 'outline'}
          onClick={() => setActiveTab('summary')}
        >
          {language === 'ar' ? 'ملخص' : 'Summary'}
        </Button>
        <Button
          variant={activeTab === 'fuel' ? 'default' : 'outline'}
          onClick={() => setActiveTab('fuel')}
        >
          {language === 'ar' ? 'حسب الوقود' : 'By Fuel'}
        </Button>
        <Button
          variant={activeTab === 'payment' ? 'default' : 'outline'}
          onClick={() => setActiveTab('payment')}
        >
          {language === 'ar' ? 'حسب الدفع' : 'By Payment'}
        </Button>
        <Button
          variant={activeTab === 'pumps' ? 'default' : 'outline'}
          onClick={() => setActiveTab('pumps')}
        >
          {language === 'ar' ? 'حسب المضخة' : 'By Pump'}
        </Button>
        <Button
          variant={activeTab === 'customers' ? 'default' : 'outline'}
          onClick={() => setActiveTab('customers')}
        >
          {language === 'ar' ? 'العملاء الآجل' : 'Credit Customers'}
        </Button>
        <Button
          variant={activeTab === 'purchases' ? 'default' : 'outline'}
          onClick={() => setActiveTab('purchases')}
        >
          {language === 'ar' ? 'المشتريات' : 'Purchases'}
        </Button>
      </div>

      {/* محتوى التقارير */}
      {activeTab === 'summary' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{language === 'ar' ? 'توزيع المبيعات' : 'Sales Distribution'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                <span>{language === 'ar' ? '💵 نقدي' : '💵 Cash'}</span>
                <span className="font-bold">{reportData.summary.totalCash.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                <span>{language === 'ar' ? '💳 شبكة' : '💳 Card'}</span>
                <span className="font-bold">{reportData.summary.totalCard.toFixed(3)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded">
                <span>{language === 'ar' ? '⏰ آجل' : '⏰ Credit'}</span>
                <span className="font-bold">{reportData.summary.totalCredit.toFixed(3)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{language === 'ar' ? 'أعلى الأصناف' : 'Top Items'}</CardTitle>
            </CardHeader>
            <CardContent>
              {reportData.salesByFuel.slice(0, 3).map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 border-b">
                  <span className="text-sm">{item.fuelTypeName}</span>
                  <span className="font-bold text-blue-600">{item.totalAmount.toFixed(3)}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{language === 'ar' ? 'معلومات إضافية' : 'Additional Info'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{language === 'ar' ? 'عدد الورديات:' : 'Shifts Count:'}</span>
                <span className="font-bold">{reportData.shifts.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>{language === 'ar' ? 'عدد المشتريات:' : 'Purchases Count:'}</span>
                <span className="font-bold">{reportData.purchases.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>{language === 'ar' ? 'عملاء الآجل:' : 'Credit Customers:'}</span>
                <span className="font-bold">{reportData.creditCustomers.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'fuel' && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الكمية (لتر)' : 'Quantity (L)'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                  <TableHead>{language === 'ar' ? 'عدد المبيعات' : 'Sales Count'}</TableHead>
                  <TableHead>{language === 'ar' ? 'متوسط السعر' : 'Avg Price'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.salesByFuel.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-bold">{item.fuelTypeName}</TableCell>
                    <TableCell className="text-blue-600 font-bold">{item.totalQuantity.toFixed(3)}</TableCell>
                    <TableCell className="text-green-600 font-bold">{item.totalAmount.toFixed(3)}</TableCell>
                    <TableCell>{item.salesCount}</TableCell>
                    <TableCell className="font-mono">{(item.totalAmount / item.totalQuantity).toFixed(3)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'payment' && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'طريقة الدفع' : 'Payment Method'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                  <TableHead>{language === 'ar' ? 'العدد' : 'Count'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الكمية' : 'Quantity'}</TableHead>
                  <TableHead>{language === 'ar' ? 'النسبة' : 'Percentage'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-bold">💵 {language === 'ar' ? 'نقدي' : 'Cash'}</TableCell>
                  <TableCell className="text-green-600 font-bold">{reportData.salesByPayment.cash.amount.toFixed(3)}</TableCell>
                  <TableCell>{reportData.salesByPayment.cash.count}</TableCell>
                  <TableCell className="font-mono">{reportData.salesByPayment.cash.quantity.toFixed(3)}</TableCell>
                  <TableCell>{((reportData.salesByPayment.cash.amount / reportData.summary.totalSales) * 100).toFixed(1)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-bold">💳 {language === 'ar' ? 'شبكة' : 'Card'}</TableCell>
                  <TableCell className="text-blue-600 font-bold">{reportData.salesByPayment.card.amount.toFixed(3)}</TableCell>
                  <TableCell>{reportData.salesByPayment.card.count}</TableCell>
                  <TableCell className="font-mono">{reportData.salesByPayment.card.quantity.toFixed(3)}</TableCell>
                  <TableCell>{((reportData.salesByPayment.card.amount / reportData.summary.totalSales) * 100).toFixed(1)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-bold">⏰ {language === 'ar' ? 'آجل' : 'Credit'}</TableCell>
                  <TableCell className="text-orange-600 font-bold">{reportData.salesByPayment.credit.amount.toFixed(3)}</TableCell>
                  <TableCell>{reportData.salesByPayment.credit.count}</TableCell>
                  <TableCell className="font-mono">{reportData.salesByPayment.credit.quantity.toFixed(3)}</TableCell>
                  <TableCell>{((reportData.salesByPayment.credit.amount / reportData.summary.totalSales) * 100).toFixed(1)}%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'pumps' && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'المضخة' : 'Pump'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الكمية' : 'Quantity'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                  <TableHead>{language === 'ar' ? 'عدد المبيعات' : 'Sales Count'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.salesByPump.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-bold">{item.pumpId}</TableCell>
                    <TableCell className="text-blue-600 font-bold">{item.totalQuantity.toFixed(3)}</TableCell>
                    <TableCell className="text-green-600 font-bold">{item.totalAmount.toFixed(3)}</TableCell>
                    <TableCell>{item.salesCount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'customers' && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'العميل' : 'Customer'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                  <TableHead>{language === 'ar' ? 'عدد الفواتير' : 'Invoices Count'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.creditCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-gray-500 py-8">
                      {language === 'ar' ? 'لا توجد مبيعات آجلة' : 'No credit sales'}
                    </TableCell>
                  </TableRow>
                ) : (
                  reportData.creditCustomers.map((customer, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-bold">{customer.customerName}</TableCell>
                      <TableCell className="text-orange-600 font-bold">{customer.totalAmount.toFixed(3)}</TableCell>
                      <TableCell>{customer.salesCount}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'purchases' && (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الخزان' : 'Tank'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الكمية' : 'Quantity'}</TableHead>
                  <TableHead>{language === 'ar' ? 'التكلفة' : 'Cost'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.purchases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                      {language === 'ar' ? 'لا توجد مشتريات' : 'No purchases'}
                    </TableCell>
                  </TableRow>
                ) : (
                  reportData.purchases.map((purchase, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{purchase.date}</TableCell>
                      <TableCell className="font-bold">{purchase.tankName}</TableCell>
                      <TableCell className="text-blue-600 font-bold">{purchase.quantity.toFixed(3)}</TableCell>
                      <TableCell className="text-green-600 font-bold">{purchase.cost.toFixed(3)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FuelStationReports;
