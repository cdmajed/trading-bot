import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { usePermissions } from '../contexts/PermissionsContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { Fuel, Gauge, Droplet, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelStation = () => {
  const { language } = useLanguage();
  const { hasPermission, user } = usePermissions();
  const [stats, setStats] = useState({
    tanks: [],
    pumps: [],
    currentShift: null,
    todaySales: 0,
    todayLiters: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tanksRes, pumpsRes, shiftRes, salesRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/tanks`),
        axios.get(`${BACKEND_URL}/api/fuel/pumps`),
        axios.get(`${BACKEND_URL}/api/fuel/shifts/current`),
        axios.get(`${BACKEND_URL}/api/fuel/sales`)
      ]);

      const today = new Date().toISOString().split('T')[0];
      const todaySales = salesRes.data.sales.filter(s => s.date === today);
      
      setStats({
        tanks: tanksRes.data.tanks,
        pumps: pumpsRes.data.pumps,
        currentShift: shiftRes.data.shift,
        todaySales: todaySales.reduce((sum, s) => sum + s.totalAmount, 0),
        todayLiters: todaySales.reduce((sum, s) => sum + s.quantity, 0)
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTankStatus = (tank) => {
    const percentage = (tank.currentLevel / tank.capacity) * 100;
    if (percentage < 20) return { color: 'text-red-600', bg: 'bg-red-100', label: language === 'ar' ? 'منخفض' : 'Low' };
    if (percentage < 50) return { color: 'text-yellow-600', bg: 'bg-yellow-100', label: language === 'ar' ? 'متوسط' : 'Medium' };
    return { color: 'text-green-600', bg: 'bg-green-100', label: language === 'ar' ? 'جيد' : 'Good' };
  };

  if (loading) {
    return <div className="p-6 text-center">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>;
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Fuel className="text-[#1e5a8e]" size={32} />
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            {language === 'ar' ? 'إدارة محطة الوقود' : 'Fuel Station Management'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'ar' ? 'لوحة تحكم شاملة لإدارة المحطة' : 'Complete dashboard for station management'}
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'مبيعات اليوم' : 'Today Sales'}</p>
                <p className="text-2xl font-bold text-green-600">{stats.todaySales.toFixed(3)} {language === 'ar' ? 'ر.س' : 'SAR'}</p>
              </div>
              <TrendingUp className="text-green-600" size={32} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'اللترات المباعة' : 'Liters Sold'}</p>
                <p className="text-2xl font-bold text-blue-600">{stats.todayLiters.toFixed(3)} {language === 'ar' ? 'لتر' : 'L'}</p>
              </div>
              <Droplet className="text-blue-600" size={32} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'الوردية الحالية' : 'Current Shift'}</p>
                <p className="text-lg font-bold">{stats.currentShift ? stats.currentShift.shiftNumber : (language === 'ar' ? 'لا يوجد' : 'None')}</p>
              </div>
              <Clock className="text-purple-600" size={32} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{language === 'ar' ? 'المضخات النشطة' : 'Active Pumps'}</p>
                <p className="text-2xl font-bold">{stats.pumps.filter(p => p.status === 'active').length}/{stats.pumps.length}</p>
              </div>
              <Gauge className="text-orange-600" size={32} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'ar' ? 'الإجراءات السريعة' : 'Quick Actions'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* إدارة الورديات */}
            {(user?.role === 'admin' || hasPermission('view_shifts') || hasPermission('open_shift') || hasPermission('close_shift')) && (
              <Link to="/fuel-station/shifts">
                <Button className="w-full bg-purple-600">
                  {language === 'ar' ? 'إدارة الورديات' : 'Manage Shifts'}
                </Button>
              </Link>
            )}

            {/* إدارة المضخات */}
            {(user?.role === 'admin' || hasPermission('manage_pumps')) && (
              <Link to="/fuel-station/pumps">
                <Button className="w-full bg-[#1e5a8e]">
                  {language === 'ar' ? 'إدارة المضخات' : 'Manage Pumps'}
                </Button>
              </Link>
            )}

            {/* إدارة الخزانات */}
            {(user?.role === 'admin' || hasPermission('manage_tanks')) && (
              <Link to="/fuel-station/tanks">
                <Button className="w-full bg-blue-600">
                  {language === 'ar' ? 'إدارة الخزانات' : 'Manage Tanks'}
                </Button>
              </Link>
            )}

            {/* تسجيل مبيعات */}
            {(user?.role === 'admin' || hasPermission('register_sales')) && (
              <Link to="/fuel-station/sales">
                <Button className="w-full bg-green-600">
                  {language === 'ar' ? 'تسجيل مبيعات' : 'Record Sales'}
                </Button>
              </Link>
            )}

            {/* إصدار فاتورة */}
            {(user?.role === 'admin' || hasPermission('issue_invoices')) && (
              <Link to="/fuel-station/issue-invoice">
                <Button className="w-full bg-teal-600">
                  {language === 'ar' ? 'إصدار فاتورة' : 'Issue Invoice'}
                </Button>
              </Link>
            )}

            {/* سجل الفواتير */}
            {(user?.role === 'admin' || hasPermission('view_sales_history')) && (
              <Link to="/fuel-station/invoices">
                <Button className="w-full bg-indigo-600">
                  {language === 'ar' ? 'سجل الفواتير' : 'Invoices History'}
                </Button>
              </Link>
            )}

            {/* مشتريات الوقود */}
            {(user?.role === 'admin' || hasPermission('manage_purchases')) && (
              <Link to="/fuel-station/purchases">
                <Button className="w-full bg-orange-600">
                  {language === 'ar' ? 'مشتريات الوقود' : 'Fuel Purchases'}
                </Button>
              </Link>
            )}

            {/* التقارير */}
            {(user?.role === 'admin' || hasPermission('view_reports') || hasPermission('view_financial_reports')) && (
              <Link to="/fuel-station/reports">
                <Button className="w-full bg-red-600">
                  {language === 'ar' ? 'التقارير' : 'Reports'}
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tanks Status */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'ar' ? 'حالة الخزانات' : 'Tank Status'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.tanks.map((tank) => {
              const status = getTankStatus(tank);
              const percentage = ((tank.currentLevel / tank.capacity) * 100).toFixed(1);
              
              return (
                <div key={tank.id} className={`p-4 rounded-lg border-2 ${status.bg}`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold">{tank.name}</h3>
                    <Badge className={status.bg}>{status.label}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{tank.fuelTypeName}</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{language === 'ar' ? 'المستوى الحالي:' : 'Current Level:'}</span>
                      <span className="font-bold">{tank.currentLevel.toFixed(0)} {language === 'ar' ? 'لتر' : 'L'}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${status.color.replace('text', 'bg')}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>0</span>
                      <span>{percentage}%</span>
                      <span>{tank.capacity} {language === 'ar' ? 'لتر' : 'L'}</span>
                    </div>
                  </div>
                  {percentage < 20 && (
                    <div className="mt-3 flex items-center gap-2 text-red-600 text-sm">
                      <AlertTriangle size={16} />
                      <span>{language === 'ar' ? 'يحتاج تعبئة عاجلة' : 'Needs urgent refill'}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FuelStation;
