import React, { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

const PermissionsContext = createContext();

export const usePermissions = () => {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions must be used within PermissionsProvider');
  }
  return context;
};

export const PermissionsProvider = ({ children }) => {
  const { user } = useAuth();

  const hasPermission = (permission) => {
    // المدير له جميع الصلاحيات
    if (user?.role === 'admin') {
      return true;
    }

    // التحقق من الصلاحيات المخصصة للمستخدم
    if (user?.permissions && Array.isArray(user.permissions)) {
      return user.permissions.includes(permission);
    }

    return false;
  };

  const hasAnyPermission = (permissions) => {
    return permissions.some(permission => hasPermission(permission));
  };

  const hasAllPermissions = (permissions) => {
    return permissions.every(permission => hasPermission(permission));
  };

  const canAccessPage = (pageName) => {
    // المدير له الوصول إلى جميع الصفحات
    if (user?.role === 'admin') {
      return true;
    }

    // تعريف الصلاحيات المطلوبة لكل صفحة
    const pagePermissions = {
      // محطة الوقود
      'fuel-station': ['register_sales', 'view_sales_history', 'manage_pumps', 'manage_tanks', 'view_shifts'],
      'fuel-sales': ['register_sales'],
      'fuel-pumps': ['manage_pumps'],
      'fuel-tanks': ['manage_tanks'],
      'fuel-purchases': ['manage_purchases'],
      'fuel-shifts': ['view_shifts', 'open_shift', 'close_shift'],
      'issue-invoice': ['issue_invoices'],
      'invoices-history': ['view_sales_history'],
      'fuel-station-reports': ['view_reports'],
      
      // العملاء
      'customers': ['view_customers', 'manage_customers'],
      'customer-credit-report': ['view_customers', 'manage_customers'],
      
      // باقي الصفحات
      'reports': ['view_reports'],
      'roles': ['admin'],  // فقط المدير
      'users': ['admin'],  // فقط المدير
      'employees': ['admin'],  // فقط المدير
    };

    const requiredPermissions = pagePermissions[pageName];
    if (!requiredPermissions) {
      return true; // الصفحات غير المحددة متاحة للجميع
    }

    return hasAnyPermission(requiredPermissions);
  };

  const value = {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessPage,
    user
  };

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
};
