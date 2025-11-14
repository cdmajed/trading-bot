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
import axios from 'axios';
import { Plus, Edit, Gauge, Trash2 } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import EditPumpDialog from '../components/dialogs/EditPumpDialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelPumps = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [pumps, setPumps] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [tanks, setTanks] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingPump, setEditingPump] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    pumpNumber: '',
    fuelTypeId: '',
    tankId: '',
    openingReading: 0,
    status: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [pumpsRes, fuelTypesRes, tanksRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/pumps`),
        axios.get(`${BACKEND_URL}/api/fuel/types`),
        axios.get(`${BACKEND_URL}/api/fuel/tanks`)
      ]);
      setPumps(pumpsRes.data.pumps);
      setFuelTypes(fuelTypesRes.data.fuelTypes);
      setTanks(tanksRes.data.tanks);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${BACKEND_URL}/api/fuel/pumps`, {
        ...formData,
        pumpNumber: parseInt(formData.pumpNumber),
        currentReading: parseFloat(formData.openingReading)
      });
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إضافة المضخة بنجاح' : 'Pump added successfully'
      });
      setShowDialog(false);
      setFormData({ name: '', pumpNumber: '', fuelTypeId: '', tankId: '', openingReading: 0, status: 'active' });
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إضافة المضخة' : 'Failed to add pump',
        variant: 'destructive'
      });
    }
  };

  const handleUpdate = async (updatedData) => {
    try {
      await axios.put(`${BACKEND_URL}/api/fuel/pumps/${editingPump.id}`, {
        ...updatedData,
        pumpNumber: parseInt(updatedData.pumpNumber),
        currentReading: parseFloat(updatedData.currentReading)
      });
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم تحديث المضخة بنجاح' : 'Pump updated successfully'
      });
      setEditingPump(null);
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحديث المضخة' : 'Failed to update pump',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (pumpId) => {
    const isAdmin = user?.role === 'admin';
    
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه المضخة؟' : 'Are you sure you want to delete this pump?')) {
      return;
    }
    
    try {
      // إضافة force=true للمدير لتجاوز أي قيود
      const url = isAdmin 
        ? `${BACKEND_URL}/api/fuel/pumps/${pumpId}?force=true`
        : `${BACKEND_URL}/api/fuel/pumps/${pumpId}`;
      
      await axios.delete(url);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حذف المضخة بنجاح' : 'Pump deleted successfully'
      });
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل حذف المضخة' : 'Failed to delete pump'),
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gauge className="text-[#1e5a8e]" size={32} />
          <h1 className="text-2xl lg:text-3xl font-bold">
            {language === 'ar' ? 'إدارة المضخات' : 'Pumps Management'}
          </h1>
        </div>
        <Button onClick={() => setShowDialog(true)} className="bg-[#1e5a8e]">
          <Plus size={20} className="mr-2" />
          {language === 'ar' ? 'إضافة مضخة' : 'Add Pump'}
        </Button>
      </div>

      {showDialog && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'إضافة مضخة جديدة' : 'Add New Pump'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'اسم المضخة' : 'Pump Name'}</Label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder={language === 'ar' ? 'مضخة 1' : 'Pump 1'}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'رقم المضخة' : 'Pump Number'}</Label>
                  <Input 
                    type="number"
                    value={formData.pumpNumber}
                    onChange={(e) => setFormData({...formData, pumpNumber: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</Label>
                  <Select value={formData.fuelTypeId} onValueChange={(value) => setFormData({...formData, fuelTypeId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder={language === 'ar' ? 'اختر نوع الوقود' : 'Select fuel type'} />
                    </SelectTrigger>
                    <SelectContent>
                      {fuelTypes.map(ft => (
                        <SelectItem key={ft.id} value={ft.id}>{ft.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'الخزان' : 'Tank'}</Label>
                  <Select value={formData.tankId} onValueChange={(value) => setFormData({...formData, tankId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder={language === 'ar' ? 'اختر الخزان' : 'Select tank'} />
                    </SelectTrigger>
                    <SelectContent>
                      {tanks.map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.name} - {t.fuelTypeName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'رقم عداد الافتتاح (ثابت)' : 'Opening Meter Reading (Fixed)'}</Label>
                <Input 
                  type="number"
                  step="0.01"
                  value={formData.openingReading}
                  onChange={(e) => setFormData({...formData, openingReading: e.target.value})}
                  placeholder="0.00"
                  required
                />
                <p className="text-xs text-gray-500">
                  {language === 'ar' ? '⚠️ هذا الرقم ثابت ولا يتغير. سيتم استخدامه لحساب المبيعات.' : '⚠️ This number is fixed. It will be used to calculate sales.'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-[#1e5a8e]">{language === 'ar' ? 'حفظ' : 'Save'}</Button>
                <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>{language === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'رقم المضخة' : 'Pump #'}</TableHead>
                <TableHead>{language === 'ar' ? 'الاسم' : 'Name'}</TableHead>
                <TableHead>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</TableHead>
                <TableHead>{language === 'ar' ? 'الخزان' : 'Tank'}</TableHead>
                <TableHead>{language === 'ar' ? 'عداد الافتتاح' : 'Opening Reading'}</TableHead>
                <TableHead>{language === 'ar' ? 'القراءة الحالية' : 'Current Reading'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                <TableHead className="text-center">{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pumps.map(pump => (
                <TableRow key={pump.id}>
                  <TableCell className="font-bold">{pump.pumpNumber}</TableCell>
                  <TableCell>{pump.name}</TableCell>
                  <TableCell>{pump.fuelTypeName}</TableCell>
                  <TableCell>{pump.tankName}</TableCell>
                  <TableCell className="text-blue-600 font-mono">{pump.currentReading.toFixed(3)}</TableCell>
                  <TableCell className="text-green-600 font-mono">{pump.currentReading.toFixed(3)}</TableCell>
                  <TableCell>
                    <Badge variant={pump.status === 'active' ? 'default' : 'secondary'}>
                      {pump.status === 'active' ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'معطل' : 'Inactive')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2 justify-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => setEditingPump(pump)}
                      >
                        <Edit size={16} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="hover:bg-red-50 hover:text-red-600"
                        onClick={() => handleDelete(pump.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {editingPump && (
        <EditPumpDialog
          pump={editingPump}
          fuelTypes={fuelTypes}
          tanks={tanks}
          onClose={() => setEditingPump(null)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
};

export default FuelPumps;