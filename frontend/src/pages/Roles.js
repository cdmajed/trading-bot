import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { Plus, Edit, Trash2, Shield } from 'lucide-react';
import AddRoleDialog from '../components/dialogs/AddRoleDialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Roles = () => {
  const { t, language } = useLanguage();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/roles`);
      setRoles(response.data.roles);
    } catch (error) {
      console.error('Error loading roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (role) => {
    setEditingRole(role);
    setDialogOpen(true);
  };

  const handleDelete = async (roleId) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا الدور؟' : 'Are you sure you want to delete this role?')) {
      return;
    }

    try {
      await axios.delete(`${BACKEND_URL}/api/roles/${roleId}`);
      loadRoles();
    } catch (error) {
      console.error('Error deleting role:', error);
      alert(language === 'ar' ? 'فشل حذف الدور' : 'Failed to delete role');
    }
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
        <div className="flex items-center gap-3">
          <Shield className="text-[#1e5a8e]" size={32} />
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            {language === 'ar' ? 'إدارة الصلاحيات والأدوار' : 'Roles & Permissions Management'}
          </h1>
        </div>
        <Button 
          onClick={() => setDialogOpen(true)}
          className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          <span className="hidden sm:inline">{language === 'ar' ? 'إضافة دور' : 'Add Role'}</span>
        </Button>
      </div>

      <AddRoleDialog 
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingRole(null);
        }}
        onSuccess={loadRoles}
        editingRole={editingRole}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {roles.map((role) => (
          <Card key={role.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">{language === 'ar' ? role.name : role.nameEn}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                </div>
                <Badge variant={role.status === 'active' ? 'default' : 'secondary'}>
                  {role.status === 'active' ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'غير نشط' : 'Inactive')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <h4 className="font-semibold text-sm text-gray-700">{language === 'ar' ? 'الصلاحيات:' : 'Permissions:'}</h4>
                <div className="grid grid-cols-1 gap-2">
                  {role.permissions && role.permissions.map((perm, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="font-medium text-sm">
                        {language === 'ar' ? getModuleNameAr(perm.module) : getModuleNameEn(perm.module)}
                      </span>
                      <div className="flex gap-1">
                        {perm.canView && <Badge variant="outline" className="text-xs">عرض</Badge>}
                        {perm.canAdd && <Badge variant="outline" className="text-xs bg-green-50">إضافة</Badge>}
                        {perm.canEdit && <Badge variant="outline" className="text-xs bg-blue-50">تعديل</Badge>}
                        {perm.canDelete && <Badge variant="outline" className="text-xs bg-red-50">حذف</Badge>}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-3 border-t">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleEdit(role)}
                  >
                    <Edit size={16} className="mr-1" />
                    {language === 'ar' ? 'تعديل' : 'Edit'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-600 hover:text-red-700"
                    onClick={() => handleDelete(role.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const getModuleNameAr = (module) => {
  const names = {
    dashboard: 'لوحة التحكم',
    customers: 'العملاء',
    suppliers: 'الموردين',
    products: 'المنتجات',
    invoices: 'الفواتير',
    employees: 'الموظفين',
    assets: 'الأصول',
    accounting: 'المحاسبة',
    reports: 'التقارير',
    settings: 'الإعدادات'
  };
  return names[module] || module;
};

const getModuleNameEn = (module) => {
  const names = {
    dashboard: 'Dashboard',
    customers: 'Customers',
    suppliers: 'Suppliers',
    products: 'Products',
    invoices: 'Invoices',
    employees: 'Employees',
    assets: 'Assets',
    accounting: 'Accounting',
    reports: 'Reports',
    settings: 'Settings'
  };
  return names[module] || module;
};

export default Roles;
