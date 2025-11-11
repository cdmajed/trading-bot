import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  LayoutDashboard,
  Users,
  Truck,
  Package,
  FileText,
  BarChart3,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  const { t, language } = useLanguage();
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: t('dashboard') },
    { path: '/customers', icon: Users, label: t('customers') },
    { path: '/suppliers', icon: Truck, label: t('suppliers') },
    { path: '/products', icon: Package, label: t('products') },
    { path: '/invoices', icon: FileText, label: t('invoices') },
    { path: '/reports', icon: BarChart3, label: t('reports') },
    { path: '/settings', icon: Settings, label: t('settings') }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="bg-[#1e5a8e] h-screen w-64 text-white flex flex-col">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
            <span className="text-[#1e5a8e] font-bold text-xl">S</span>
          </div>
          <div>
            <h1 className="text-xl font-bold">SMACC</h1>
            <p className="text-xs text-white/70">{language === 'ar' ? 'نظام محاسبي' : 'Accounting System'}</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                active
                  ? 'bg-white text-[#1e5a8e] shadow-lg'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;