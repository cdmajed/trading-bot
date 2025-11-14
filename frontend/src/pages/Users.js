import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Checkbox } from '../components/ui/checkbox';
import axios from 'axios';
import { Plus, Edit, Trash2, Users as UsersIcon, Shield } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Users = () => {
  const { language } = useLanguage();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [defaultPermissions, setDefaultPermissions] = useState({});
  const [showDialog, setShowDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'fuel_station_employee',
    company: currentUser?.company || '',
    permissions: [],
    // حقول الموظف الإضافية
    phone: '',
    position: '',
    department: '',
    salary: 0,
    hireDate: new Date().toISOString().split('T')[0],
    status: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersRes, permissionsRes, rolesRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/users`),
        axios.get(`${BACKEND_URL}/api/users/permissions`),
        axios.get(`${BACKEND_URL}/api/roles`)
      ]);

      setUsers(usersRes.data.users || []);
      setPermissions(permissionsRes.data.permissions || {});
      setDefaultPermissions(permissionsRes.data.defaultRolePermissions || {});
      setRoles(rolesRes.data.roles || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load data',
        variant: 'destructive'
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingUser) {
        await axios.put(`${BACKEND_URL}/api/users/${editingUser.id}`, formData);
        toast({
          title: language === 'ar' ? 'نجح' : 'Success',
          description: language === 'ar' ? 'تم تحديث المستخدم بنجاح' : 'User updated successfully'
        });
      } else {
        await axios.post(`${BACKEND_URL}/api/users`, formData);
        toast({
          title: language === 'ar' ? 'نجح' : 'Success',
          description: language === 'ar' ? 'تم إنشاء المستخدم بنجاح' : 'User created successfully'
        });
      }
      
      setShowDialog(false);
      resetForm();
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشلت العملية' : 'Operation failed'),
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا المستخدم؟' : 'Are you sure you want to delete this user?')) {
      return;
    }
    
    try {
      await axios.delete(`${BACKEND_URL}/api/users/${userId}`);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حذف المستخدم بنجاح' : 'User deleted successfully'
      });
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل حذف المستخدم' : 'Failed to delete user'),
        variant: 'destructive'
      });
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      username: user.username,
      email: user.email,
      password: '',
      role: user.role,
      company: user.company,
      permissions: user.permissions || [],
      phone: user.phone || '',
      position: user.position || '',
      department: user.department || '',
      salary: user.salary || 0,
      hireDate: user.hireDate || new Date().toISOString().split('T')[0],
      status: user.status || 'active'
    });
    setShowDialog(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      username: '',
      email: '',
      password: '',
      role: 'fuel_station_employee',
      company: currentUser?.company || '',
      permissions: [],
      phone: '',
      position: '',
      department: '',
      salary: 0,
      hireDate: new Date().toISOString().split('T')[0],
      status: 'active'
    });
    setEditingUser(null);
  };

  const handleRoleChange = (role) => {
    setFormData({
      ...formData,
      role,
      permissions: defaultPermissions[role] || []
    });
  };

  const handlePermissionToggle = (permissionKey) => {
    const newPermissions = formData.permissions.includes(permissionKey)
      ? formData.permissions.filter(p => p !== permissionKey)
      : [...formData.permissions, permissionKey];
    
    setFormData({ ...formData, permissions: newPermissions });
  };

  const getRoleKey = (nameEn) => {
    // تحويل اسم الدور الإنجليزي إلى المفتاح المستخدم في النظام
    const roleKeyMap = {
      'Administrator': 'admin',
      'Accountant': 'accountant',
      'Fuel Station Employee': 'fuel_station_employee'
    };
    return roleKeyMap[nameEn] || nameEn.toLowerCase().replace(/ /g, '_');
  };

  const getRoleBadge = (role) => {
    const roleMap = {
      'admin': { color: 'bg-red-500', text: language === 'ar' ? 'مدير' : 'Admin' },
      'accountant': { color: 'bg-blue-500', text: language === 'ar' ? 'محاسب' : 'Accountant' },
      'fuel_station_employee': { color: 'bg-green-500', text: language === 'ar' ? 'موظف محطة' : 'Station Employee' }
    };
    
    const roleData = roleMap[role] || { color: 'bg-gray-500', text: role };
    
    return (
      <Badge className={`${roleData.color} text-white`}>
        {roleData.text}
      </Badge>
    );
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <UsersIcon className="text-blue-600" size={32} />
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">
              {language === 'ar' ? 'إدارة الموظفين' : 'Employees Management'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'ar' ? 'إدارة الموظفين والصلاحيات والمعلومات الوظيفية' : 'Manage employees, permissions and employment details'}
            </p>
          </div>
        </div>
        <Button onClick={() => setShowDialog(true)} className="bg-blue-600">
          <Plus size={20} className="mr-2" />
          {language === 'ar' ? 'إضافة موظف' : 'Add Employee'}
        </Button>
      </div>

      {/* Users Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'الاسم' : 'Name'}</TableHead>
                <TableHead>{language === 'ar' ? 'البريد' : 'Email'}</TableHead>
                <TableHead>{language === 'ar' ? 'الوظيفة' : 'Position'}</TableHead>
                <TableHead>{language === 'ar' ? 'القسم' : 'Department'}</TableHead>
                <TableHead>{language === 'ar' ? 'الدور' : 'Role'}</TableHead>
                <TableHead>{language === 'ar' ? 'الصلاحيات' : 'Permissions'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                <TableHead className="text-center">{language === 'ar' ? 'إجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-gray-500 py-8">
                    {language === 'ar' ? 'لا يوجد موظفون' : 'No employees found'}
                  </TableCell>
                </TableRow>
              ) : (
                users.map(user => (
                  <TableRow key={user.id}>
                    <TableCell className="font-semibold">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.position || '-'}</TableCell>
                    <TableCell>{user.department || '-'}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        <Shield size={14} className="mr-1" />
                        {user.permissions?.length || 0} {language === 'ar' ? 'صلاحية' : 'permissions'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={user.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
                        {user.status === 'active' ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'غير نشط' : 'Inactive')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(user)}
                          className="hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Edit size={16} />
                        </Button>
                        {currentUser?.role === 'admin' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(user.id)}
                            className="hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      {showDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>
                {editingUser 
                  ? (language === 'ar' ? 'تعديل موظف' : 'Edit Employee')
                  : (language === 'ar' ? 'إضافة موظف جديد' : 'Add New Employee')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>{language === 'ar' ? 'الاسم' : 'Name'}</Label>
                    <Input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={language === 'ar' ? 'أدخل الاسم' : 'Enter name'}
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'اسم المستخدم' : 'Username'}</Label>
                    <Input
                      required
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder={language === 'ar' ? 'أدخل اسم المستخدم' : 'Enter username'}
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</Label>
                    <Input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder={language === 'ar' ? 'أدخل البريد الإلكتروني' : 'Enter email'}
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'كلمة المرور' : 'Password'}</Label>
                    <Input
                      required={!editingUser}
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder={editingUser ? (language === 'ar' ? 'اتركه فارغاً للإبقاء على الحالي' : 'Leave empty to keep current') : (language === 'ar' ? 'أدخل كلمة المرور' : 'Enter password')}
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'الدور' : 'Role'}</Label>
                    <Select value={formData.role} onValueChange={handleRoleChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.length > 0 ? (
                          roles.map(role => (
                            <SelectItem key={role.id} value={getRoleKey(role.nameEn)}>
                              {language === 'ar' ? role.name : role.nameEn}
                            </SelectItem>
                          ))
                        ) : (
                          <>
                            <SelectItem value="admin">{language === 'ar' ? 'مدير' : 'Admin'}</SelectItem>
                            <SelectItem value="accountant">{language === 'ar' ? 'محاسب' : 'Accountant'}</SelectItem>
                            <SelectItem value="fuel_station_employee">{language === 'ar' ? 'موظف محطة وقود' : 'Fuel Station Employee'}</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* معلومات الموظف الإضافية */}
                <div className="border-t pt-4">
                  <h3 className="text-lg font-bold mb-4">{language === 'ar' ? '📋 معلومات الوظيفة' : '📋 Employment Details'}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>{language === 'ar' ? 'رقم الهاتف' : 'Phone'}</Label>
                      <Input
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder={language === 'ar' ? 'أدخل رقم الهاتف' : 'Enter phone'}
                      />
                    </div>
                    <div>
                      <Label>{language === 'ar' ? 'الوظيفة' : 'Position'}</Label>
                      <Input
                        value={formData.position}
                        onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        placeholder={language === 'ar' ? 'أدخل الوظيفة' : 'Enter position'}
                      />
                    </div>
                    <div>
                      <Label>{language === 'ar' ? 'القسم' : 'Department'}</Label>
                      <Input
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        placeholder={language === 'ar' ? 'أدخل القسم' : 'Enter department'}
                      />
                    </div>
                    <div>
                      <Label>{language === 'ar' ? 'الراتب' : 'Salary'}</Label>
                      <Input
                        type="number"
                        value={formData.salary}
                        onChange={(e) => setFormData({ ...formData, salary: parseFloat(e.target.value) || 0 })}
                        placeholder={language === 'ar' ? 'أدخل الراتب' : 'Enter salary'}
                      />
                    </div>
                    <div>
                      <Label>{language === 'ar' ? 'تاريخ التوظيف' : 'Hire Date'}</Label>
                      <Input
                        type="date"
                        value={formData.hireDate}
                        onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>{language === 'ar' ? 'الحالة' : 'Status'}</Label>
                      <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">{language === 'ar' ? 'نشط' : 'Active'}</SelectItem>
                          <SelectItem value="inactive">{language === 'ar' ? 'غير نشط' : 'Inactive'}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Permissions Section */}
                <div className="border-t pt-4">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Shield size={20} />
                    {language === 'ar' ? 'الصلاحيات المخصصة' : 'Custom Permissions'}
                  </h3>
                  
                  {formData.role === 'admin' ? (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                      <p className="text-blue-700 font-semibold">
                        {language === 'ar' ? '✨ المدير يمتلك جميع الصلاحيات تلقائياً' : '✨ Admin has all permissions automatically'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* المبيعات */}
                      {permissions.sales && permissions.sales.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2 text-blue-600">
                            {language === 'ar' ? '📊 المبيعات والفواتير' : '📊 Sales & Invoices'}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                            {permissions.sales.map(perm => (
                              <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                                <Checkbox
                                  id={perm.key}
                                  checked={formData.permissions.includes(perm.key)}
                                  onCheckedChange={() => handlePermissionToggle(perm.key)}
                                />
                                <label htmlFor={perm.key} className="text-sm cursor-pointer">
                                  {language === 'ar' ? perm.name_ar : perm.name_en}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* الورديات */}
                      {permissions.shifts && permissions.shifts.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2 text-green-600">
                            {language === 'ar' ? '⏰ الورديات' : '⏰ Shifts'}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                            {permissions.shifts.map(perm => (
                              <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                                <Checkbox
                                  id={perm.key}
                                  checked={formData.permissions.includes(perm.key)}
                                  onCheckedChange={() => handlePermissionToggle(perm.key)}
                                />
                                <label htmlFor={perm.key} className="text-sm cursor-pointer">
                                  {language === 'ar' ? perm.name_ar : perm.name_en}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* الإدارة */}
                      {permissions.management && permissions.management.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2 text-purple-600">
                            {language === 'ar' ? '⚙️ الإدارة' : '⚙️ Management'}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                            {permissions.management.map(perm => (
                              <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                                <Checkbox
                                  id={perm.key}
                                  checked={formData.permissions.includes(perm.key)}
                                  onCheckedChange={() => handlePermissionToggle(perm.key)}
                                />
                                <label htmlFor={perm.key} className="text-sm cursor-pointer">
                                  {language === 'ar' ? perm.name_ar : perm.name_en}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* العملاء */}
                      {permissions.customers && permissions.customers.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2 text-orange-600">
                            {language === 'ar' ? '👥 العملاء' : '👥 Customers'}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                            {permissions.customers.map(perm => (
                              <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                                <Checkbox
                                  id={perm.key}
                                  checked={formData.permissions.includes(perm.key)}
                                  onCheckedChange={() => handlePermissionToggle(perm.key)}
                                />
                                <label htmlFor={perm.key} className="text-sm cursor-pointer">
                                  {language === 'ar' ? perm.name_ar : perm.name_en}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* التقارير */}
                      {permissions.reports && permissions.reports.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2 text-red-600">
                            {language === 'ar' ? '📈 التقارير' : '📈 Reports'}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                            {permissions.reports.map(perm => (
                              <div key={perm.key} className="flex items-center space-x-2 space-x-reverse">
                                <Checkbox
                                  id={perm.key}
                                  checked={formData.permissions.includes(perm.key)}
                                  onCheckedChange={() => handlePermissionToggle(perm.key)}
                                />
                                <label htmlFor={perm.key} className="text-sm cursor-pointer">
                                  {language === 'ar' ? perm.name_ar : perm.name_en}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowDialog(false);
                      resetForm();
                    }}
                  >
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </Button>
                  <Button type="submit" className="bg-blue-600">
                    {editingUser
                      ? (language === 'ar' ? 'تحديث' : 'Update')
                      : (language === 'ar' ? 'إضافة' : 'Add')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Users;
