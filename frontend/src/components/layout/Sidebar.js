import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { usePermissions } from '../../contexts/PermissionsContext';
import {
  LayoutDashboard,
  Users,
  Truck,
  Package,
  FileText,
  BarChart3,
  Settings,
  UserCheck,
  Landmark,
  Calculator,
  Shield,
  Building2,
  Link as LinkIcon,
  UserCog,
  Wallet,
  DollarSign,
  Box,
  FileCheck
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { t, language } = useLanguage();
  const { canAccessPage } = usePermissions();
  const location = useLocation();

  const allMenuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: t('dashboard'), page: 'dashboard' },
    { path: '/fuel-station', icon: LayoutDashboard, label: language === 'ar' ? 'محطة الوقود' : 'Fuel Station', page: 'fuel-station' },
    { path: '/inventory', icon: Box, label: language === 'ar' ? '📦 المخزون' : '📦 Inventory', page: 'inventory' },
    { path: '/licenses', icon: FileCheck, label: language === 'ar' ? '📋 الرخص والسجلات' : '📋 Licenses', page: 'licenses', requiredPermission: 'manage_licenses' },
    { path: '/financial-summary', icon: DollarSign, label: language === 'ar' ? 'الملخص المالي' : 'Financial Summary', page: 'financial-summary' },
    { path: '/bank-accounts', icon: Wallet, label: language === 'ar' ? 'الحسابات البنكية' : 'Bank Accounts', page: 'bank-accounts' },
    { path: '/customers', icon: Users, label: t('customers'), page: 'customers' },
    { path: '/suppliers', icon: Truck, label: t('suppliers'), page: 'suppliers' },
    { path: '/products', icon: Package, label: t('products'), page: 'products' },
    { path: '/invoices', icon: FileText, label: t('invoices'), page: 'invoices' },
    { path: '/users', icon: UserCog, label: language === 'ar' ? 'الموظفين' : 'Employees', page: 'users' },
    { path: '/assets', icon: Landmark, label: t('assets'), page: 'assets' },
    { path: '/accounting', icon: Calculator, label: t('accounting'), page: 'accounting' },
    { path: '/reports', icon: BarChart3, label: t('reports'), page: 'reports' },
    { path: '/roles', icon: Shield, label: language === 'ar' ? 'الصلاحيات' : 'Roles', page: 'roles' },
    { path: '/companies', icon: Building2, label: language === 'ar' ? 'المنشآت' : 'Companies', page: 'companies' },
    { path: '/integrations', icon: LinkIcon, label: language === 'ar' ? 'التكاملات' : 'Integrations', page: 'integrations' },
    { path: '/settings', icon: Settings, label: t('settings'), page: 'settings' }
  ];

  // تصفية القائمة بناءً على الصلاحيات
  const menuItems = allMenuItems.filter(item => {
    // إذا كان العنصر يحتاج صلاحية محددة
    if (item.requiredPermission) {
      return hasPermission(item.requiredPermission);
    }
    // إذا لم يكن يحتاج صلاحية محددة، استخدم الفحص العادي
    return canAccessPage(item.page);
  });

  const isActive = (path) => location.pathname === path;

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'}
        bg-[#1e5a8e] h-screen w-64 text-white flex flex-col z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : language === 'ar' ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-[#1e5a8e] font-bold text-xl">D</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">Doos</h1>
              <p className="text-xs text-white/70">{language === 'ar' ? 'نظام محاسبي' : 'Accounting System'}</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={handleLinkClick}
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
    </>
  );
};

export default Sidebar;