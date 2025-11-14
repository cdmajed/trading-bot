import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import axios from 'axios';
import { Download, Upload, Database, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const BackupManagement = () => {
  const { language } = useLanguage();
  const [backups, setBackups] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBackups();
    loadStatus();
  }, []);

  const loadBackups = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/backup/list`);
      setBackups(response.data);
    } catch (error) {
      console.error('Error loading backups:', error);
    }
  };

  const loadStatus = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/backup/status`);
      setStatus(response.data);
    } catch (error) {
      console.error('Error loading status:', error);
    }
  };

  const handleCreateBackup = async () => {
    if (!window.confirm(language === 'ar' ? 'هل تريد إنشاء نسخة احتياطية الآن؟' : 'Create backup now?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/backup/create`);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إنشاء النسخة الاحتياطية بنجاح' : 'Backup created successfully'
      });
      loadBackups();
      loadStatus();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إنشاء النسخة الاحتياطية' : 'Failed to create backup',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (backupName) => {
    if (!window.confirm(
      language === 'ar' 
        ? '⚠️ تحذير: سيتم استبدال جميع البيانات الحالية! هل أنت متأكد؟'
        : '⚠️ Warning: This will replace all current data! Are you sure?'
    )) {
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${BACKEND_URL}/api/backup/restore/${backupName}`);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم استرجاع النسخة الاحتياطية بنجاح' : 'Backup restored successfully'
      });
      window.location.reload(); // إعادة تحميل الصفحة لتحديث البيانات
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل استرجاع النسخة الاحتياطية' : 'Failed to restore backup',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (isoDate) => {
    const date = new Date(isoDate);
    return date.toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Database className="text-blue-600" size={32} />
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">
              {language === 'ar' ? 'إدارة النسخ الاحتياطي' : 'Backup Management'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'ar' ? 'حماية بياناتك بنسخ احتياطية تلقائية' : 'Protect your data with automatic backups'}
            </p>
          </div>
        </div>
        <Button 
          onClick={handleCreateBackup} 
          disabled={loading}
          className="bg-blue-600"
        >
          <Download size={20} className="mr-2" />
          {language === 'ar' ? 'إنشاء نسخة احتياطية' : 'Create Backup'}
        </Button>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {language === 'ar' ? 'عدد النسخ الاحتياطية' : 'Total Backups'}
                </p>
                <p className="text-3xl font-bold text-blue-600">
                  {status?.total_backups || 0}
                </p>
              </div>
              <Shield className="text-blue-600" size={40} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {language === 'ar' ? 'حجم النسخ الاحتياطية' : 'Total Size'}
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {status?.total_size_mb || 0} MB
                </p>
              </div>
              <Database className="text-green-600" size={40} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">
                  {language === 'ar' ? 'النسخ التلقائي' : 'Auto Backup'}
                </p>
                <p className="text-sm font-semibold text-purple-600 mt-2">
                  {language === 'ar' ? 'كل 6 ساعات' : 'Every 6 hours'}
                </p>
              </div>
              <CheckCircle className="text-purple-600" size={40} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warning */}
      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-orange-600 mt-1" size={24} />
            <div>
              <h3 className="font-bold text-orange-800">
                {language === 'ar' ? '⚠️ معلومات مهمة' : '⚠️ Important Information'}
              </h3>
              <ul className="text-sm text-orange-700 mt-2 space-y-1 list-disc list-inside">
                <li>{language === 'ar' ? 'يتم إنشاء نسخة احتياطية تلقائياً كل 6 ساعات' : 'Automatic backup every 6 hours'}</li>
                <li>{language === 'ar' ? 'يتم الاحتفاظ بآخر 30 نسخة احتياطية' : 'Last 30 backups are kept'}</li>
                <li>{language === 'ar' ? 'استرجاع النسخة الاحتياطية سيستبدل جميع البيانات الحالية' : 'Restoring will replace all current data'}</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Backups Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'ar' ? 'النسخ الاحتياطية المتاحة' : 'Available Backups'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'رقم' : '#'}</TableHead>
                <TableHead>{language === 'ar' ? 'التاريخ والوقت' : 'Date & Time'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحجم' : 'Size'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                <TableHead className="text-center">{language === 'ar' ? 'إجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {backups.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                    {language === 'ar' ? 'لا توجد نسخ احتياطية' : 'No backups found'}
                  </TableCell>
                </TableRow>
              ) : (
                backups.map((backup, index) => (
                  <TableRow key={backup.name}>
                    <TableCell className="font-semibold">{index + 1}</TableCell>
                    <TableCell>{formatDate(backup.created)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{backup.size_mb} MB</Badge>
                    </TableCell>
                    <TableCell>
                      {index === 0 ? (
                        <Badge className="bg-green-500">
                          {language === 'ar' ? 'الأحدث' : 'Latest'}
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          {language === 'ar' ? 'قديمة' : 'Old'}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestore(backup.name)}
                          disabled={loading}
                          className="hover:bg-orange-50 hover:text-orange-600"
                        >
                          <Upload size={16} className="mr-1" />
                          {language === 'ar' ? 'استرجاع' : 'Restore'}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default BackupManagement;
