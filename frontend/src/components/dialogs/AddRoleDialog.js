import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { useLanguage } from '../../contexts/LanguageContext';
import { toast } from '../../hooks/use-toast';
import axios from 'axios';
import { Shield } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const AddRoleDialog = ({ open, onOpenChange, onSuccess, editingRole }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    status: 'active'
  });
  const [allPermissions, setAllPermissions] = useState({});
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadPermissions();
      if (editingRole) {
        setFormData({
          name: editingRole.name,
          nameEn: editingRole.nameEn,
          description: editingRole.description,
          status: editingRole.status
        });
        // تحويل الصلاحيات القديمة أو الجديدة إلى قائمة
        if (Array.isArray(editingRole.permissions)) {
          if (editingRole.permissions.length > 0 && typeof editingRole.permissions[0] === 'string') {
            setSelectedPermissions(editingRole.permissions);
          }
        }
      } else {
        setFormData({
          name: '',
          nameEn: '',
          description: '',
          status: 'active'
        });
        setSelectedPermissions([]);
      }
    }
  }, [open, editingRole]);

  const loadPermissions = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/users/permissions`);
      setAllPermissions(response.data.permissions || {});
    } catch (error) {
      console.error('Error loading permissions:', error);
    }
  };

  const handlePermissionToggle = (permissionKey) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionKey)
        ? prev.filter(p => p !== permissionKey)
        : [...prev, permissionKey]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingRole) {
        // تحديث الدور
        await axios.put(`${BACKEND_URL}/api/roles/${editingRole.id}`, {
          ...formData,
          permissions: selectedPermissions
        });
        toast({
          title: language === 'ar' ? 'نجح' : 'Success',
          description: language === 'ar' ? 'تم تحديث الدور بنجاح' : 'Role updated successfully'
        });
      } else {
        // إضافة دور جديد
        await axios.post(`${BACKEND_URL}/api/roles`, {
          ...formData,
          permissions: selectedPermissions
        });
        toast({
          title: language === 'ar' ? 'نجح' : 'Success',
          description: language === 'ar' ? 'تم إضافة الدور بنجاح' : 'Role added successfully'
        });
      }
      
      setFormData({ name: '', nameEn: '', description: '', status: 'active' });
      setSelectedPermissions([]);
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error saving role:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: editingRole 
          ? (language === 'ar' ? 'فشل تحديث الدور' : 'Failed to update role')
          : (language === 'ar' ? 'فشل إضافة الدور' : 'Failed to add role'),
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
          <DialogTitle>
            {editingRole 
              ? (language === 'ar' ? 'تعديل الدور' : 'Edit Role')
              : (language === 'ar' ? 'إضافة دور جديد' : 'Add New Role')}
          </DialogTitle>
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
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Shield size={20} />
                {language === 'ar' ? 'الصلاحيات المخصصة' : 'Custom Permissions'}
              </h3>
              <div className="space-y-4">
                {/* المبيعات */}
                {allPermissions.sales && allPermissions.sales.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-blue-600">
                      {language === 'ar' ? '📊 المبيعات والفواتير' : '📊 Sales & Invoices'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                      {allPermissions.sales.map(perm => (
                        <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                          <Checkbox
                            id={`new-${perm.key}`}
                            checked={selectedPermissions.includes(perm.key)}
                            onCheckedChange={() => handlePermissionToggle(perm.key)}
                          />
                          <label htmlFor={`new-${perm.key}`} className="text-sm cursor-pointer">
                            {language === 'ar' ? perm.name_ar : perm.name_en}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* الورديات */}
                {allPermissions.shifts && allPermissions.shifts.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-green-600">
                      {language === 'ar' ? '⏰ الورديات' : '⏰ Shifts'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                      {allPermissions.shifts.map(perm => (
                        <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                          <Checkbox
                            id={`new-${perm.key}`}
                            checked={selectedPermissions.includes(perm.key)}
                            onCheckedChange={() => handlePermissionToggle(perm.key)}
                          />
                          <label htmlFor={`new-${perm.key}`} className="text-sm cursor-pointer">
                            {language === 'ar' ? perm.name_ar : perm.name_en}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* الإدارة */}
                {allPermissions.management && allPermissions.management.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-purple-600">
                      {language === 'ar' ? '⚙️ الإدارة' : '⚙️ Management'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                      {allPermissions.management.map(perm => (
                        <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                          <Checkbox
                            id={`new-${perm.key}`}
                            checked={selectedPermissions.includes(perm.key)}
                            onCheckedChange={() => handlePermissionToggle(perm.key)}
                          />
                          <label htmlFor={`new-${perm.key}`} className="text-sm cursor-pointer">
                            {language === 'ar' ? perm.name_ar : perm.name_en}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* العملاء */}
                {allPermissions.customers && allPermissions.customers.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-orange-600">
                      {language === 'ar' ? '👥 العملاء' : '👥 Customers'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                      {allPermissions.customers.map(perm => (
                        <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                          <Checkbox
                            id={`new-${perm.key}`}
                            checked={selectedPermissions.includes(perm.key)}
                            onCheckedChange={() => handlePermissionToggle(perm.key)}
                          />
                          <label htmlFor={`new-${perm.key}`} className="text-sm cursor-pointer">
                            {language === 'ar' ? perm.name_ar : perm.name_en}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* التقارير */}
                {allPermissions.reports && allPermissions.reports.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-red-600">
                      {language === 'ar' ? '📈 التقارير' : '📈 Reports'}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                      {allPermissions.reports.map(perm => (
                        <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                          <Checkbox
                            id={`new-${perm.key}`}
                            checked={selectedPermissions.includes(perm.key)}
                            onCheckedChange={() => handlePermissionToggle(perm.key)}
                          />
                          <label htmlFor={`new-${perm.key}`} className="text-sm cursor-pointer">
                            {language === 'ar' ? perm.name_ar : perm.name_en}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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