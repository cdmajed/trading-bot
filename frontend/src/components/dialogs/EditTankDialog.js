import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useLanguage } from '../../contexts/LanguageContext';

const EditTankDialog = ({ tank, fuelTypes, onClose, onUpdate }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: tank.name || '',
    fuelTypeId: tank.fuelTypeId || '',
    capacity: tank.capacity || 0,
    currentLevel: tank.currentLevel || 0,
    minLevel: tank.minLevel || 0,
    status: tank.status || 'active'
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
            {language === 'ar' ? 'تعديل الخزان' : 'Edit Tank'}
          </DialogTitle>
        </DialogHeader>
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
                required
              />
            </div>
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
                <SelectItem value="empty">{language === 'ar' ? 'فارغ' : 'Empty'}</SelectItem>
              </SelectContent>
            </Select>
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

export default EditTankDialog;
