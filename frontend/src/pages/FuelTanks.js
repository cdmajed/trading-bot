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
import { Plus, Edit, Droplet, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import EditTankDialog from '../components/dialogs/EditTankDialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FuelTanks = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [tanks, setTanks] = useState([]);
  const [fuelTypes, setFuelTypes] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingTank, setEditingTank] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    fuelTypeId: '',
    capacity: 0,
    currentLevel: 0,
    minLevel: 0,
    status: 'active'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tanksRes, fuelTypesRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/fuel/tanks`),
        axios.get(`${BACKEND_URL}/api/fuel/types`)
      ]);
      setTanks(tanksRes.data.tanks);
      setFuelTypes(fuelTypesRes.data.fuelTypes);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${BACKEND_URL}/api/fuel/tanks`, {
        ...formData,
        capacity: parseFloat(formData.capacity),
        currentLevel: parseFloat(formData.currentLevel),
        minLevel: parseFloat(formData.minLevel)
      });
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إضافة الخزان بنجاح' : 'Tank added successfully'
      });
      setShowDialog(false);
      setFormData({ name: '', fuelTypeId: '', capacity: 0, currentLevel: 0, minLevel: 0, status: 'active' });
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إضافة الخزان' : 'Failed to add tank',
        variant: 'destructive'
      });
    }
  };

  const handleUpdate = async (updatedData) => {
    try {
      await axios.put(`${BACKEND_URL}/api/fuel/tanks/${editingTank.id}`, {
        ...updatedData,
        capacity: parseFloat(updatedData.capacity),
        currentLevel: parseFloat(updatedData.currentLevel),
        minLevel: parseFloat(updatedData.minLevel)
      });
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم تحديث الخزان بنجاح' : 'Tank updated successfully'
      });
      setEditingTank(null);
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحديث الخزان' : 'Failed to update tank',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (tankId) => {
    const isAdmin = user?.role === 'admin';
    
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا الخزان؟' : 'Are you sure you want to delete this tank?')) {
      return;
    }
    
    try {
      // إضافة force=true للمدير لتجاوز أي قيود
      const url = isAdmin 
        ? `${BACKEND_URL}/api/fuel/tanks/${tankId}?force=true`
        : `${BACKEND_URL}/api/fuel/tanks/${tankId}`;
      
      await axios.delete(url);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حذف الخزان بنجاح' : 'Tank deleted successfully'
      });
      loadData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || (language === 'ar' ? 'فشل حذف الخزان' : 'Failed to delete tank'),
        variant: 'destructive'
      });
    }
  };

  const getTankStatus = (tank) => {
    const percentage = (tank.currentLevel / tank.capacity) * 100;
    if (percentage < 20) return { color: 'text-red-600', variant: 'destructive', label: language === 'ar' ? 'منخفض' : 'Low' };
    if (percentage < 50) return { color: 'text-yellow-600', variant: 'secondary', label: language === 'ar' ? 'متوسط' : 'Medium' };
    return { color: 'text-green-600', variant: 'default', label: language === 'ar' ? 'جيد' : 'Good' };
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Droplet className="text-blue-600" size={32} />
          <h1 className="text-2xl lg:text-3xl font-bold">
            {language === 'ar' ? 'إدارة الخزانات' : 'Tanks Management'}
          </h1>
        </div>
        <Button onClick={() => setShowDialog(true)} className="bg-blue-600">
          <Plus size={20} className="mr-2" />
          {language === 'ar' ? 'إضافة خزان' : 'Add Tank'}
        </Button>
      </div>

      {showDialog && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ar' ? 'إضافة خزان جديد' : 'Add New Tank'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'اسم الخزان' : 'Tank Name'}</Label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder={language === 'ar' ? 'خزان 1' : 'Tank 1'}
                    required
                  />
                </div>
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
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'السعة الكلية (لتر)' : 'Total Capacity (L)'}</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    value={formData.capacity}
                    onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                    placeholder="10000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'المستوى الحالي (لتر)' : 'Current Level (L)'}</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    value={formData.currentLevel}
                    onChange={(e) => setFormData({...formData, currentLevel: e.target.value})}
                    placeholder="5000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'الحد الأدنى (لتر)' : 'Min Level (L)'}</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    value={formData.minLevel}
                    onChange={(e) => setFormData({...formData, minLevel: e.target.value})}
                    placeholder="1000"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-blue-600">{language === 'ar' ? 'حفظ' : 'Save'}</Button>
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
                <TableHead>{language === 'ar' ? 'اسم الخزان' : 'Tank Name'}</TableHead>
                <TableHead>{language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}</TableHead>
                <TableHead>{language === 'ar' ? 'السعة' : 'Capacity'}</TableHead>
                <TableHead>{language === 'ar' ? 'المستوى الحالي' : 'Current Level'}</TableHead>
                <TableHead>{language === 'ar' ? 'النسبة المئوية' : 'Percentage'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحد الأدنى' : 'Min Level'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                <TableHead className="text-center">{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tanks.map(tank => {
                const status = getTankStatus(tank);
                const percentage = ((tank.currentLevel / tank.capacity) * 100).toFixed(1);
                const isLow = tank.currentLevel <= tank.minLevel;

                return (
                  <TableRow key={tank.id}>
                    <TableCell className="font-bold">{tank.name}</TableCell>
                    <TableCell>{tank.fuelTypeName}</TableCell>
                    <TableCell>{tank.capacity.toFixed(0)} {language === 'ar' ? 'لتر' : 'L'}</TableCell>
                    <TableCell className={`font-mono ${status.color}`}>
                      {tank.currentLevel.toFixed(0)} {language === 'ar' ? 'لتر' : 'L'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${status.color.replace('text', 'bg')}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className={`text-sm font-bold ${status.color}`}>{percentage}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {tank.minLevel.toFixed(0)} {language === 'ar' ? 'لتر' : 'L'}
                      {isLow && (
                        <AlertTriangle className="inline-block ml-2 text-red-600" size={16} />
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-center">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="hover:bg-blue-50 hover:text-blue-600"
                          onClick={() => setEditingTank(tank)}
                        >
                          <Edit size={16} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="hover:bg-red-50 hover:text-red-600"
                          onClick={() => handleDelete(tank.id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {editingTank && (
        <EditTankDialog
          tank={editingTank}
          fuelTypes={fuelTypes}
          onClose={() => setEditingTank(null)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
};

export default FuelTanks;
