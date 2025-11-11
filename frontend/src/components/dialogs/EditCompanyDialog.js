import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useLanguage } from '../../contexts/LanguageContext';
import { toast } from '../../hooks/use-toast';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const EditCompanyDialog = ({ open, onOpenChange, company, onSuccess }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    commercialRegister: '',
    taxNumber: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    logo: '',
    status: 'active'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && company) {
      setFormData({
        name: company.name || '',
        nameEn: company.nameEn || '',
        commercialRegister: company.commercialRegister || '',
        taxNumber: company.taxNumber || '',
        email: company.email || '',
        phone: company.phone || '',
        address: company.address || '',
        city: company.city || '',
        country: company.country || '',
        logo: company.logo || '',
        status: company.status || 'active'
      });
    }
  }, [open, company]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.put(`${BACKEND_URL}/api/companies/${company.id}`, formData);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم تحديث بيانات المنشأة بنجاح' : 'Company updated successfully'
      });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error updating company:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحديث بيانات المنشأة' : 'Failed to update company',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{language === 'ar' ? 'تعديل بيانات المنشأة' : 'Edit Company'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">{language === 'ar' ? 'اسم المنشأة (عربي)' : 'Company Name (Arabic)'}</Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="nameEn">{language === 'ar' ? 'اسم المنشأة (إنجليزي)' : 'Company Name (English)'}</Label>
                <Input 
                  id="nameEn" 
                  value={formData.nameEn} 
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="logo">{language === 'ar' ? 'رابط الشعار (Logo URL)' : 'Logo URL'}</Label>
              <Input 
                id="logo" 
                value={formData.logo} 
                onChange={(e) => setFormData({ ...formData, logo: e.target.value })} 
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="commercialRegister">{language === 'ar' ? 'السجل التجاري' : 'Commercial Register'}</Label>
                <Input 
                  id="commercialRegister" 
                  value={formData.commercialRegister} 
                  onChange={(e) => setFormData({ ...formData, commercialRegister: e.target.value })} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="taxNumber">{language === 'ar' ? 'الرقم الضريبي' : 'Tax Number'}</Label>
                <Input 
                  id="taxNumber" 
                  value={formData.taxNumber} 
                  onChange={(e) => setFormData({ ...formData, taxNumber: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={formData.email} 
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">{language === 'ar' ? 'الهاتف' : 'Phone'}</Label>
                <Input 
                  id="phone" 
                  value={formData.phone} 
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="address">{language === 'ar' ? 'العنوان' : 'Address'}</Label>
              <Input 
                id="address" 
                value={formData.address} 
                onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
                required 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="city">{language === 'ar' ? 'المدينة' : 'City'}</Label>
                <Input 
                  id="city" 
                  value={formData.city} 
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })} 
                  required 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="country">{language === 'ar' ? 'الدولة' : 'Country'}</Label>
                <Input 
                  id="country" 
                  value={formData.country} 
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })} 
                  required 
                />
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

export default EditCompanyDialog;