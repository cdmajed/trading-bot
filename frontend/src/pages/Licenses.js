import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import { useToast } from '../hooks/use-toast';
import { usePermissions } from '../contexts/PermissionsContext';
import {
  FileCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  Calendar,
  Clock
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const Licenses = () => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const { hasPermission } = usePermissions();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [licenses, setLicenses] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [renewDialogOpen, setRenewDialogOpen] = useState(false);
  const [editingLicense, setEditingLicense] = useState(null);
  const [selectedLicense, setSelectedLicense] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'license',
    documentNumber: '',
    issuingAuthority: '',
    issueDate: '',
    expiryDate: '',
    cost: 0,
    alertDays: 60,
    notes: '',
    responsiblePerson: ''
  });

  const [renewData, setRenewData] = useState({
    newExpiryDate: '',
    renewalCost: 0,
    renewalDate: new Date().toISOString().split('T')[0],
    notes: '',
    renewedBy: 'admin'
  });

  const licenseTypes = [
    { value: 'commercial_register', label: language === 'ar' ? 'سجل تجاري' : 'Commercial Register' },
    { value: 'license', label: language === 'ar' ? 'رخصة' : 'License' },
    { value: 'permit', label: language === 'ar' ? 'تصريح' : 'Permit' },
    { value: 'certificate', label: language === 'ar' ? 'شهادة' : 'Certificate' },
    { value: 'contract', label: language === 'ar' ? 'عقد' : 'Contract' },
    { value: 'insurance', label: language === 'ar' ? 'تأمين' : 'Insurance' },
    { value: 'other', label: language === 'ar' ? 'أخرى' : 'Other' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [overviewRes, licensesRes, alertsRes] = await Promise.all([
        axios.get(`${apiUrl}/api/licenses/overview`),
        axios.get(`${apiUrl}/api/licenses`),
        axios.get(`${apiUrl}/api/licenses/alerts`)
      ]);
      
      setOverview(overviewRes.data);
      setLicenses(licensesRes.data);
      setAlerts(alertsRes.data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load data'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLicense) {
        await axios.put(`${apiUrl}/api/licenses/${editingLicense.id}`, formData);
        toast({
          title: language === 'ar' ? 'تم التحديث' : 'Updated',
          description: language === 'ar' ? 'تم تحديث الرخصة بنجاح' : 'License updated successfully'
        });
      } else {
        await axios.post(`${apiUrl}/api/licenses`, {
          ...formData,
          createdBy: 'admin'
        });
        toast({
          title: language === 'ar' ? 'تم الإنشاء' : 'Created',
          description: language === 'ar' ? 'تم إنشاء الرخصة بنجاح' : 'License created successfully'
        });
      }
      setDialogOpen(false);
      resetForm();
      loadData();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Operation failed'
      });
    }
  };

  const handleRenew = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiUrl}/api/licenses/${selectedLicense.id}/renew`, {
        ...renewData,
        licenseId: selectedLicense.id
      });
      
      toast({
        title: language === 'ar' ? 'تم التجديد' : 'Renewed',
        description: language === 'ar' ? 'تم تجديد الرخصة بنجاح' : 'License renewed successfully'
      });
      
      setRenewDialogOpen(false);
      setSelectedLicense(null);
      resetRenewData();
      loadData();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Renewal failed'
      });
    }
  };

  const handleDelete = async (licenseId) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) {
      return;
    }
    try {
      await axios.delete(`${apiUrl}/api/licenses/${licenseId}`);
      toast({
        title: language === 'ar' ? 'تم الحذف' : 'Deleted',
        description: language === 'ar' ? 'تم حذف الرخصة بنجاح' : 'License deleted successfully'
      });
      loadData();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Delete failed'
      });
    }
  };

  const handleEdit = (license) => {
    setEditingLicense(license);
    setFormData({
      name: license.name,
      type: license.type,
      documentNumber: license.documentNumber,
      issuingAuthority: license.issuingAuthority,
      issueDate: license.issueDate,
      expiryDate: license.expiryDate,
      cost: license.cost || 0,
      alertDays: license.alertDays || 60,
      notes: license.notes || '',
      responsiblePerson: license.responsiblePerson || ''
    });
    setDialogOpen(true);
  };

  const openRenewDialog = (license) => {
    setSelectedLicense(license);
    setRenewDialogOpen(true);
  };

  const resetForm = () => {
    setEditingLicense(null);
    setFormData({
      name: '',
      type: 'license',
      documentNumber: '',
      issuingAuthority: '',
      issueDate: '',
      expiryDate: '',
      cost: 0,
      alertDays: 60,
      notes: '',
      responsiblePerson: ''
    });
  };

  const resetRenewData = () => {
    setRenewData({
      newExpiryDate: '',
      renewalCost: 0,
      renewalDate: new Date().toISOString().split('T')[0],
      notes: '',
      renewedBy: 'admin'
    });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('ar-SA');
    } catch {
      return dateStr;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR'
    }).format(amount || 0);
  };

  const getStatusBadge = (license) => {
    const daysUntilExpiry = license.daysUntilExpiry || 0;
    
    if (license.isExpired || daysUntilExpiry < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
          <XCircle className="h-3 w-3" />
          {language === 'ar' ? 'منتهية' : 'Expired'}
        </span>
      );
    }
    
    if (daysUntilExpiry <= 30) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-800">
          <AlertTriangle className="h-3 w-3" />
          {language === 'ar' ? `تنتهي خلال ${daysUntilExpiry} يوم` : `Expires in ${daysUntilExpiry} days`}
        </span>
      );
    }
    
    if (daysUntilExpiry <= 60) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
          <Clock className="h-3 w-3" />
          {language === 'ar' ? `${daysUntilExpiry} يوم` : `${daysUntilExpiry} days`}
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
        <CheckCircle className="h-3 w-3" />
        {language === 'ar' ? 'نشطة' : 'Active'}
      </span>
    );
  };

  const getAlertIcon = (severity) => {
    if (severity === 'critical') {
      return <XCircle className="h-5 w-5 text-red-600" />;
    }
    if (severity === 'high') {
      return <AlertTriangle className="h-5 w-5 text-orange-600" />;
    }
    return <Clock className="h-5 w-5 text-yellow-600" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // فحص الصلاحية
  if (!hasPermission('manage_licenses')) {
    return (
      <div className="flex items-center justify-center min-h-screen" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center gap-2">
              <XCircle className="h-6 w-6" />
              {language === 'ar' ? 'غير مصرح' : 'Unauthorized'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>{language === 'ar' ? 'عذراً، ليس لديك صلاحية للوصول إلى هذه الصفحة. هذا القسم مخصص للمديرين فقط.' : 'Sorry, you do not have permission to access this page. This section is for managers only.'}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          {language === 'ar' ? '📋 إدارة الرخص والسجلات' : '📋 Licenses Management'}
        </h1>
        {hasPermission('manage_licenses') && (
          <Button onClick={() => { resetForm(); setDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            {language === 'ar' ? 'إضافة رخصة' : 'Add License'}
          </Button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'إجمالي الرخص' : 'Total Licenses'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold">{overview?.summary?.total || 0}</p>
              <FileCheck className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'نشطة' : 'Active'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-green-600">{overview?.summary?.active || 0}</p>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'قريبة من الانتهاء' : 'Expiring Soon'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-orange-600">{overview?.summary?.expiringSoon || 0}</p>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {language === 'ar' ? 'منتهية' : 'Expired'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-red-600">{overview?.summary?.expired || 0}</p>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">
            {language === 'ar' ? 'جميع الرخص' : 'All Licenses'}
          </TabsTrigger>
          <TabsTrigger value="alerts">
            {language === 'ar' ? 'التنبيهات' : 'Alerts'}
            {alerts.length > 0 && (
              <span className="ml-2 bg-red-500 text-white rounded-full px-2 py-0.5 text-xs">
                {alerts.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="expired">
            {language === 'ar' ? 'المنتهية' : 'Expired'}
          </TabsTrigger>
        </TabsList>

        {/* All Licenses Tab */}
        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'جميع الرخص والسجلات' : 'All Licenses'}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'ar' ? 'الاسم' : 'Name'}</TableHead>
                    <TableHead>{language === 'ar' ? 'النوع' : 'Type'}</TableHead>
                    <TableHead>{language === 'ar' ? 'رقم المستند' : 'Document #'}</TableHead>
                    <TableHead>{language === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {licenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className=\"text-center py-8 text-gray-500\">\n                        {language === 'ar' ? 'لا توجد رخص مسجلة' : 'No licenses found'}\n                      </TableCell>
                    </TableRow>
                  ) : (
                    licenses.map((license) => (
                      <TableRow key={license.id}>
                        <TableCell className=\"font-medium\">{license.name}</TableCell>
                        <TableCell>\n                          {licenseTypes.find(t => t.value === license.type)?.label || license.type}\n                        </TableCell>
                        <TableCell>{license.documentNumber}</TableCell>
                        <TableCell>{formatDate(license.expiryDate)}</TableCell>
                        <TableCell>{getStatusBadge(license)}</TableCell>
                        <TableCell>
                          <div className=\"flex gap-2\">\n                            <Button\n                              variant=\"ghost\"\n                              size=\"sm\"\n                              onClick={() => openRenewDialog(license)}\n                              title={language === 'ar' ? 'تجديد' : 'Renew'}\n                            >\n                              <RefreshCw className=\"h-4 w-4\" />\n                            </Button>\n                            <Button\n                              variant=\"ghost\"\n                              size=\"sm\"\n                              onClick={() => handleEdit(license)}\n                              title={language === 'ar' ? 'تعديل' : 'Edit'}\n                            >\n                              <Edit className=\"h-4 w-4\" />\n                            </Button>\n                            <Button\n                              variant=\"ghost\"\n                              size=\"sm\"\n                              onClick={() => handleDelete(license.id)}\n                              title={language === 'ar' ? 'حذف' : 'Delete'}\n                            >\n                              <Trash2 className=\"h-4 w-4 text-red-600\" />\n                            </Button>\n                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value=\"alerts\">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'التنبيهات' : 'Alerts'}</CardTitle>
            </CardHeader>
            <CardContent>
              {alerts.length === 0 ? (
                <div className=\"text-center py-8\">\n                  <CheckCircle className=\"h-12 w-12 mx-auto mb-3 text-green-500\" />\n                  <p className=\"text-gray-500\">{language === 'ar' ? 'لا توجد تنبيهات! جميع الرخص صالحة 🎉' : 'No alerts! All licenses are valid 🎉'}</p>\n                </div>
              ) : (
                <div className=\"space-y-3\">\n                  {alerts.map((alert) => (\n                    <div\n                      key={alert.id}\n                      className={`p-4 rounded-lg border-l-4 ${\n                        alert.severity === 'critical'\n                          ? 'bg-red-50 border-red-500'\n                          : alert.severity === 'high'\n                          ? 'bg-orange-50 border-orange-500'\n                          : 'bg-yellow-50 border-yellow-500'\n                      }`}\n                    >\n                      <div className=\"flex items-start gap-3\">\n                        {getAlertIcon(alert.severity)}\n                        <div className=\"flex-1\">\n                          <p className=\"font-semibold\">{alert.message}</p>\n                          <div className=\"flex gap-4 mt-2 text-sm text-gray-600\">\n                            <span>{language === 'ar' ? 'تاريخ الانتهاء:' : 'Expiry:'} {formatDate(alert.expiryDate)}</span>\n                            <span>{language === 'ar' ? 'المستند:' : 'Document:'} {alert.license?.documentNumber}</span>\n                          </div>\n                        </div>\n                        <Button\n                          size=\"sm\"\n                          onClick={() => openRenewDialog(alert.license)}\n                          className=\"bg-blue-600 hover:bg-blue-700\"\n                        >\n                          {language === 'ar' ? 'تجديد الآن' : 'Renew Now'}\n                        </Button>\n                      </div>\n                    </div>\n                  ))}\n                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expired Tab */}
        <TabsContent value=\"expired\">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'الرخص المنتهية' : 'Expired Licenses'}</CardTitle>
            </CardHeader>
            <CardContent>
              {licenses.filter(l => l.isExpired).length === 0 ? (
                <div className=\"text-center py-8 text-gray-500\">\n                  {language === 'ar' ? 'لا توجد رخص منتهية' : 'No expired licenses'}\n                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === 'ar' ? 'الاسم' : 'Name'}</TableHead>
                      <TableHead>{language === 'ar' ? 'رقم المستند' : 'Document #'}</TableHead>
                      <TableHead>{language === 'ar' ? 'انتهت منذ' : 'Expired Since'}</TableHead>
                      <TableHead>{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>\n                    {licenses.filter(l => l.isExpired).map((license) => (\n                      <TableRow key={license.id} className=\"bg-red-50\">\n                        <TableCell className=\"font-medium\">{license.name}</TableCell>\n                        <TableCell>{license.documentNumber}</TableCell>\n                        <TableCell className=\"text-red-600 font-semibold\">\n                          {Math.abs(license.daysUntilExpiry)} {language === 'ar' ? 'يوم' : 'days'}\n                        </TableCell>\n                        <TableCell>\n                          <Button\n                            size=\"sm\"\n                            onClick={() => openRenewDialog(license)}\n                            className=\"bg-red-600 hover:bg-red-700\"\n                          >\n                            {language === 'ar' ? 'تجديد عاجل' : 'Renew Urgently'}\n                          </Button>\n                        </TableCell>\n                      </TableRow>\n                    ))}\n                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Dialog */}
      {dialogOpen && (
        <div className=\"fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto\">\n          <div className=\"bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 my-8\">\n            <h2 className=\"text-xl font-bold mb-4\">\n              {editingLicense\n                ? (language === 'ar' ? 'تعديل رخصة' : 'Edit License')\n                : (language === 'ar' ? 'إضافة رخصة جديدة' : 'Add New License')}\n            </h2>\n            \n            <form onSubmit={handleSubmit} className=\"space-y-4\">\n              <div className=\"grid grid-cols-2 gap-4\">\n                <div className=\"col-span-2\">\n                  <Label>{language === 'ar' ? 'اسم الرخصة' : 'License Name'}</Label>\n                  <Input\n                    value={formData.name}\n                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}\n                    required\n                  />\n                </div>\n\n                <div>\n                  <Label>{language === 'ar' ? 'النوع' : 'Type'}</Label>\n                  <select\n                    value={formData.type}\n                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}\n                    className=\"w-full border rounded-md px-3 py-2\"\n                  >\n                    {licenseTypes.map(type => (\n                      <option key={type.value} value={type.value}>{type.label}</option>\n                    ))}\n                  </select>\n                </div>\n\n                <div>\n                  <Label>{language === 'ar' ? 'رقم المستند' : 'Document Number'}</Label>\n                  <Input\n                    value={formData.documentNumber}\n                    onChange={(e) => setFormData({ ...formData, documentNumber: e.target.value })}\n                    required\n                  />\n                </div>\n\n                <div className=\"col-span-2\">\n                  <Label>{language === 'ar' ? 'الجهة المصدرة' : 'Issuing Authority'}</Label>\n                  <Input\n                    value={formData.issuingAuthority}\n                    onChange={(e) => setFormData({ ...formData, issuingAuthority: e.target.value })}\n                    required\n                  />\n                </div>\n\n                <div>\n                  <Label>{language === 'ar' ? 'تاريخ الإصدار' : 'Issue Date'}</Label>\n                  <Input\n                    type=\"date\"\n                    value={formData.issueDate}\n                    onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}\n                    required\n                  />\n                </div>\n\n                <div>\n                  <Label>{language === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date'}</Label>\n                  <Input\n                    type=\"date\"\n                    value={formData.expiryDate}\n                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}\n                    required\n                  />\n                </div>\n\n                <div>\n                  <Label>{language === 'ar' ? 'التكلفة (ريال)' : 'Cost (SAR)'}</Label>\n                  <Input\n                    type=\"number\"\n                    step=\"0.01\"\n                    value={formData.cost}\n                    onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) })}\n                  />\n                </div>\n\n                <div>\n                  <Label>{language === 'ar' ? 'التنبيه قبل (يوم)' : 'Alert Days Before'}</Label>\n                  <Input\n                    type=\"number\"\n                    value={formData.alertDays}\n                    onChange={(e) => setFormData({ ...formData, alertDays: parseInt(e.target.value) })}\n                  />\n                </div>\n\n                <div className=\"col-span-2\">\n                  <Label>{language === 'ar' ? 'المسؤول' : 'Responsible Person'}</Label>\n                  <Input\n                    value={formData.responsiblePerson}\n                    onChange={(e) => setFormData({ ...formData, responsiblePerson: e.target.value })}\n                  />\n                </div>\n\n                <div className=\"col-span-2\">\n                  <Label>{language === 'ar' ? 'ملاحظات' : 'Notes'}</Label>\n                  <textarea\n                    value={formData.notes}\n                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}\n                    className=\"w-full border rounded-md px-3 py-2 min-h-[80px]\"\n                  />\n                </div>\n              </div>\n\n              <div className=\"flex gap-2 pt-4\">\n                <Button type=\"button\" variant=\"outline\" onClick={() => { setDialogOpen(false); resetForm(); }} className=\"flex-1\">\n                  {language === 'ar' ? 'إلغاء' : 'Cancel'}\n                </Button>\n                <Button type=\"submit\" className=\"flex-1 bg-blue-600 hover:bg-blue-700\">\n                  {editingLicense\n                    ? (language === 'ar' ? 'تحديث' : 'Update')\n                    : (language === 'ar' ? 'إضافة' : 'Add')}\n                </Button>\n              </div>\n            </form>\n          </div>\n        </div>
      )}

      {/* Renew Dialog */}
      {renewDialogOpen && selectedLicense && (
        <div className=\"fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4\">\n          <div className=\"bg-white rounded-lg shadow-xl max-w-md w-full p-6\">\n            <h2 className=\"text-xl font-bold mb-4 flex items-center gap-2\">\n              <RefreshCw className=\"h-5 w-5\" />\n              {language === 'ar' ? 'تجديد رخصة' : 'Renew License'}\n            </h2>\n            \n            <div className=\"mb-4 p-3 bg-blue-50 rounded-lg\">\n              <p className=\"font-semibold\">{selectedLicense.name}</p>\n              <p className=\"text-sm text-gray-600\">{language === 'ar' ? 'رقم المستند:' : 'Document #:'} {selectedLicense.documentNumber}</p>\n              <p className=\"text-sm text-gray-600\">{language === 'ar' ? 'تاريخ الانتهاء الحالي:' : 'Current Expiry:'} {formatDate(selectedLicense.expiryDate)}</p>\n            </div>\n            \n            <form onSubmit={handleRenew} className=\"space-y-4\">\n              <div>\n                <Label>{language === 'ar' ? 'تاريخ الانتهاء الجديد' : 'New Expiry Date'}</Label>\n                <Input\n                  type=\"date\"\n                  value={renewData.newExpiryDate}\n                  onChange={(e) => setRenewData({ ...renewData, newExpiryDate: e.target.value })}\n                  required\n                />\n              </div>\n\n              <div>\n                <Label>{language === 'ar' ? 'تكلفة التجديد' : 'Renewal Cost'}</Label>\n                <Input\n                  type=\"number\"\n                  step=\"0.01\"\n                  value={renewData.renewalCost}\n                  onChange={(e) => setRenewData({ ...renewData, renewalCost: parseFloat(e.target.value) })}\n                  required\n                />\n              </div>\n\n              <div>\n                <Label>{language === 'ar' ? 'ملاحظات' : 'Notes'}</Label>\n                <textarea\n                  value={renewData.notes}\n                  onChange={(e) => setRenewData({ ...renewData, notes: e.target.value })}\n                  className=\"w-full border rounded-md px-3 py-2 min-h-[60px]\"\n                />\n              </div>\n\n              <div className=\"flex gap-2 pt-4\">\n                <Button type=\"button\" variant=\"outline\" onClick={() => { setRenewDialogOpen(false); setSelectedLicense(null); resetRenewData(); }} className=\"flex-1\">\n                  {language === 'ar' ? 'إلغاء' : 'Cancel'}\n                </Button>\n                <Button type=\"submit\" className=\"flex-1 bg-green-600 hover:bg-green-700\">\n                  {language === 'ar' ? 'تجديد' : 'Renew'}\n                </Button>\n              </div>\n            </form>\n          </div>\n        </div>
      )}
    </div>
  );
};

export default Licenses;