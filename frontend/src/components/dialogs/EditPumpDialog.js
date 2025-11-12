import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useLanguage } from '../../contexts/LanguageContext';

const EditPumpDialog = ({ pump, fuelTypes, tanks, onClose, onUpdate }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: pump.name || '',
    pumpNumber: pump.pumpNumber || '',
    fuelTypeId: pump.fuelTypeId || '',
    tankId: pump.tankId || '',
    currentReading: pump.currentReading || 0,
    status: pump.status || 'active'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(formData);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {language === 'ar' ? 'تعديل المضخة' : 'Edit Pump'}
          </DialogTitle>
        </DialogHeader>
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'القراءة الحالية' : 'Current Reading'}</Label>
              <Input 
                type="number"
                step="0.01"
                value={formData.currentReading}
                onChange={(e) => setFormData({...formData, currentReading: e.target.value})}
                placeholder="0.00"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'الحالة' : 'Status'}</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{language === 'ar' ? 'نشط' : 'Active'}</SelectItem>
                  <SelectItem value="maintenance">{language === 'ar' ? 'صيانة' : 'Maintenance'}</SelectItem>
                  <SelectItem value="offline">{language === 'ar' ? 'معطل' : 'Offline'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="bg-[#1e5a8e]">
              {language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditPumpDialog;
