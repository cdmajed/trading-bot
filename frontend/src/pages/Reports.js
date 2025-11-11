import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { FileText, Download, TrendingUp, TrendingDown, DollarSign, Package } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const Reports = () => {
  const { t, language } = useLanguage();

  const handleDownloadReport = (reportType) => {
    // Simulate report download
    toast({
      title: language === 'ar' ? 'جاري التحضير' : 'Preparing',
      description: language === 'ar' ? `جاري تحضير ${reportType}...` : `Preparing ${reportType}...`
    });

    setTimeout(() => {
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم تنزيل التقرير بنجاح' : 'Report downloaded successfully'
      });
    }, 1500);
  };

  const reportTypes = [
    {
      title: language === 'ar' ? 'تقرير المبيعات' : 'Sales Report',
      description: language === 'ar' ? 'تقرير شامل للمبيعات' : 'Comprehensive sales report',
      icon: TrendingUp,
      color: 'blue'
    },
    {
      title: language === 'ar' ? 'تقرير المشتريات' : 'Purchases Report',
      description: language === 'ar' ? 'تقرير شامل للمشتريات' : 'Comprehensive purchases report',
      icon: TrendingDown,
      color: 'orange'
    },
    {
      title: language === 'ar' ? 'تقرير الربحية' : 'Profitability Report',
      description: language === 'ar' ? 'تحليل الربحية' : 'Profitability analysis',
      icon: DollarSign,
      color: 'green'
    },
    {
      title: language === 'ar' ? 'تقرير المخزون' : 'Inventory Report',
      description: language === 'ar' ? 'حالة المخزون' : 'Inventory status',
      icon: Package,
      color: 'purple'
    },
    {
      title: language === 'ar' ? 'تقرير العملاء' : 'Customer Report',
      description: language === 'ar' ? 'تحليل العملاء' : 'Customer analysis',
      icon: FileText,
      color: 'blue'
    },
    {
      title: language === 'ar' ? 'تقرير الموردين' : 'Supplier Report',
      description: language === 'ar' ? 'تحليل الموردين' : 'Supplier analysis',
      icon: FileText,
      color: 'orange'
    }
  ];

  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600'
  };

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{t('reports')}</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {reportTypes.map((report, index) => {
          const Icon = report.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-all">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{report.title}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg ${colorClasses[report.color]} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={24} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handleDownloadReport(report.title)}
                  className="w-full bg-[#1e5a8e] hover:bg-[#16486f] gap-2"
                >
                  <Download size={16} />
                  {language === 'ar' ? 'تنزيل التقرير' : 'Download Report'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{language === 'ar' ? 'تقارير مخصصة' : 'Custom Reports'}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            {language === 'ar' 
              ? 'قم بإنشاء تقارير مخصصة حسب احتياجاتك'
              : 'Create custom reports according to your needs'
            }
          </p>
          <Button 
            onClick={() => handleDownloadReport(language === 'ar' ? 'تقرير مخصص' : 'Custom Report')}
            className="bg-[#1e5a8e] hover:bg-[#16486f]"
          >
            {language === 'ar' ? 'إنشاء تقرير مخصص' : 'Create Custom Report'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;