import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useLanguage } from '../../contexts/LanguageContext';
import { createAccount } from '../../services/api';
import { toast } from '../../hooks/use-toast';

const AddAccountDialog = ({ open, onOpenChange, onSuccess }) => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    nameEn: '',
    type: 'asset',
    balance: 0
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await createAccount(formData);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إضافة الحساب بنجاح' : 'Account added successfully'
      });
      setFormData({ code: '', name: '', nameEn: '', type: 'asset', balance: 0 });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error adding account:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إضافة الحساب' : 'Failed to add account',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t('addAccount')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="code">{t('accountCode')}</Label>
              <Input id="code" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="name">{t('accountName')} ({language === 'ar' ? 'عربي' : 'Arabic'})</Label>
              <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="nameEn">{t('accountName')} ({language === 'ar' ? 'إنجليزي' : 'English'})</Label>
              <Input id="nameEn" value={formData.nameEn} onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="type">{t('accountType')}</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asset">{language === 'ar' ? 'أصول' : 'Asset'}</SelectItem>
                  <SelectItem value="liability">{language === 'ar' ? 'خصوم' : 'Liability'}</SelectItem>
                  <SelectItem value="equity">{language === 'ar' ? 'حقوق ملكية' : 'Equity'}</SelectItem>
                  <SelectItem value="revenue">{language === 'ar' ? 'إيرادات' : 'Revenue'}</SelectItem>
                  <SelectItem value="expense">{language === 'ar' ? 'مصروفات' : 'Expense'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="balance">{t('balance')}</Label>
              <Input id="balance" type="number" step="0.01" value={formData.balance} onChange={(e) => setFormData({ ...formData, balance: parseFloat(e.target.value) })} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t('cancel')}</Button>
            <Button type="submit" disabled={loading} className="bg-[#1e5a8e] hover:bg-[#16486f]">
              {loading ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...') : t('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddAccountDialog;