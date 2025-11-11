import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import StatCard from '../components/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { getDashboardStats, getChartData, getRecentActivities } from '../services/api';
import { DollarSign, TrendingUp, TrendingDown, Users, Package, FileText, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { t, language } = useLanguage();
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, chartResponse, activitiesData] = await Promise.all([
        getDashboardStats(),
        getChartData(),
        getRecentActivities()
      ]);
      setStats(statsData);
      setChartData(chartResponse);
      setActivities(activitiesData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats || !chartData) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard
          title={t('totalRevenue')}
          value={`${stats.totalRevenue.toLocaleString()} ${language === 'ar' ? 'ريال' : 'SAR'}`}
          icon={DollarSign}
          trend="up"
          trendValue="+12.5%"
          color="blue"
        />
        <StatCard
          title={t('totalExpenses')}
          value={`${stats.totalExpenses.toLocaleString()} ${language === 'ar' ? 'ريال' : 'SAR'}`}
          icon={TrendingDown}
          color="orange"
        />
        <StatCard
          title={t('netProfit')}
          value={`${stats.netProfit.toLocaleString()} ${language === 'ar' ? 'ريال' : 'SAR'}`}
          icon={TrendingUp}
          trend="up"
          trendValue="+8.2%"
          color="green"
        />
        <StatCard
          title={t('customers')}
          value={stats.customers}
          icon={Users}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('revenueChart')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 flex items-end gap-4">
              {chartData.revenue.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full relative">
                    <div
                      className="w-full bg-gradient-to-t from-[#1e5a8e] to-[#2870b5] rounded-t-lg transition-all hover:opacity-80"
                      style={{
                        height: `${(item.value / Math.max(...chartData.revenue.map(r => r.value))) * 300}px`
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-600">{item.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('recentActivities')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <FileText size={16} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('products')}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.products}</h3>
              </div>
              <Package size={32} className="text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('suppliers')}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.suppliers}</h3>
              </div>
              <Users size={32} className="text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('pendingInvoices')}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.pendingInvoices}</h3>
              </div>
              <FileText size={32} className="text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('lowStockItems')}</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">{stats.lowStockItems}</h3>
              </div>
              <AlertCircle size={32} className="text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;