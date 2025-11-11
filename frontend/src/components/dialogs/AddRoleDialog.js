import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { useLanguage } from '../../contexts/LanguageContext';
import { toast } from '../../hooks/use-toast';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const MODULES = [
  { id: 'dashboard', nameAr: 'لوحة التحكم', nameEn: 'Dashboard' },
  { id: 'customers', nameAr: 'العملاء', nameEn: 'Customers' },
  { id: 'suppliers', nameAr: 'الموردين', nameEn: 'Suppliers' },
  { id: 'products', nameAr: 'المنتجات', nameEn: 'Products' },
  { id: 'invoices', nameAr: 'الفواتير', nameEn: 'Invoices' },
  { id: 'employees', nameAr: 'الموظفين', nameEn: 'Employees' },
  { id: 'assets', nameAr: 'الأصول', nameEn: 'Assets' },
  { id: 'accounting', nameAr: 'المحاسبة', nameEn: 'Accounting' },
  { id: 'reports', nameAr: 'التقارير', nameEn: 'Reports' },
  { id: 'settings', nameAr: 'الإعدادات', nameEn: 'Settings' }
];

const AddRoleDialog = ({ open, onOpenChange, onSuccess }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    status: 'active'
  });
  const [permissions, setPermissions] = useState(
    MODULES.map(module => ({
      module: module.id,
      canView: false,
      canAdd: false,
      canEdit: false,
      canDelete: false
    }))
  );
  const [loading, setLoading] = useState(false);

  const handlePermissionChange = (moduleId, permission, value) => {
    setPermissions(prev => prev.map(perm => 
      perm.module === moduleId 
        ? { ...perm, [permission]: value }
        : perm
    ));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${BACKEND_URL}/api/roles`, {
        ...formData,
        permissions
      });
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إضافة الدور بنجاح' : 'Role added successfully'
      });
      setFormData({ name: '', nameEn: '', description: '', status: 'active' });
      setPermissions(MODULES.map(module => ({
        module: module.id,
        canView: false,
        canAdd: false,
        canEdit: false,
        canDelete: false
      })));
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error adding role:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إضافة الدور' : 'Failed to add role',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{language === 'ar' ? 'إضافة دور جديد' : 'Add New Role'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">{language === 'ar' ? 'اسم الدور (عربي)' : 'Role Name (Arabic)'}</Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="nameEn">{language === 'ar' ? 'اسم الدور (إنجليزي)' : 'Role Name (English)'}</Label>
                <Input 
                  id="nameEn" 
                  value={formData.nameEn} 
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">{language === 'ar' ? 'الوصف' : 'Description'}</Label>
              <Input 
                id="description" 
                value={formData.description} 
                onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                required 
              />
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-4">{language === 'ar' ? 'الصلاحيات' : 'Permissions'}</h3>
              <div className="space-y-3">
                {MODULES.map((module) => {
                  const perm = permissions.find(p => p.module === module.id);
                  return (
                    <div key={module.id} className="border rounded p-3">
                      <div className="font-medium mb-2">
                        {language === 'ar' ? module.nameAr : module.nameEn}
                      </div>
                      <div className="grid grid-cols-4 gap-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id={`${module.id}-view`}
                            checked={perm?.canView}
                            onCheckedChange={(checked) => handlePermissionChange(module.id, 'canView', checked)}
                          />
                          <label htmlFor={`${module.id}-view`} className="text-sm">
                            {language === 'ar' ? 'عرض' : 'View'}
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id={`${module.id}-add`}
                            checked={perm?.canAdd}
                            onCheckedChange={(checked) => handlePermissionChange(module.id, 'canAdd', checked)}
                          />
                          <label htmlFor={`${module.id}-add`} className="text-sm">
                            {language === 'ar' ? 'إضافة' : 'Add'}
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id={`${module.id}-edit`}
                            checked={perm?.canEdit}
                            onCheckedChange={(checked) => handlePermissionChange(module.id, 'canEdit', checked)}
                          />
                          <label htmlFor={`${module.id}-edit`} className="text-sm">
                            {language === 'ar' ? 'تعديل' : 'Edit'}
                          </label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox 
                            id={`${module.id}-delete`}
                            checked={perm?.canDelete}
                            onCheckedChange={(checked) => handlePermissionChange(module.id, 'canDelete', checked)}
                          />
                          <label htmlFor={`${module.id}-delete`} className="text-sm">
                            {language === 'ar' ? 'حذف' : 'Delete'}
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#1e5a8e] hover:bg-[#16486f]">
              {loading ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...') : (language === 'ar' ? 'حفظ' : 'Save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddRoleDialog;