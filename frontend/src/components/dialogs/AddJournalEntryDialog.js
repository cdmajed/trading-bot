import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useLanguage } from '../../contexts/LanguageContext';
import { createJournalEntry, getAccounts } from '../../services/api';
import { toast } from '../../hooks/use-toast';
import { Plus, Trash2 } from 'lucide-react';

const AddJournalEntryDialog = ({ open, onOpenChange, onSuccess }) => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    lines: [
      { accountId: '', accountName: '', debit: 0, credit: 0 },
      { accountId: '', accountName: '', debit: 0, credit: 0 }
    ]
  });
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadAccounts();
    }
  }, [open]);

  const loadAccounts = async () => {
    try {
      const data = await getAccounts();
      setAccounts(data);
    } catch (error) {
      console.error('Error loading accounts:', error);
    }
  };

  const handleAddLine = () => {
    setFormData({
      ...formData,
      lines: [...formData.lines, { accountId: '', accountName: '', debit: 0, credit: 0 }]
    });
  };

  const handleRemoveLine = (index) => {
    const newLines = formData.lines.filter((_, i) => i !== index);
    setFormData({ ...formData, lines: newLines });
  };

  const handleLineChange = (index, field, value) => {
    const newLines = [...formData.lines];
    newLines[index][field] = value;
    
    if (field === 'accountId') {
      const account = accounts.find(acc => acc.id === value);
      if (account) {
        newLines[index].accountName = account.name;
      }
    }
    
    setFormData({ ...formData, lines: newLines });
  };

  const calculateTotals = () => {
    const totalDebit = formData.lines.reduce((sum, line) => sum + parseFloat(line.debit || 0), 0);
    const totalCredit = formData.lines.reduce((sum, line) => sum + parseFloat(line.credit || 0), 0);
    return { totalDebit, totalCredit, difference: Math.abs(totalDebit - totalCredit) };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { totalDebit, totalCredit, difference } = calculateTotals();
    
    if (difference > 0.01) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'المدين يجب أن يساوي الدائن' : 'Debits must equal credits',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      await createJournalEntry(formData);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم إضافة القيد بنجاح' : 'Journal entry added successfully'
      });
      setFormData({
        date: new Date().toISOString().split('T')[0],
        description: '',
        lines: [
          { accountId: '', accountName: '', debit: 0, credit: 0 },
          { accountId: '', accountName: '', debit: 0, credit: 0 }
        ]
      });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('Error adding journal entry:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إضافة القيد' : 'Failed to add journal entry',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const { totalDebit, totalCredit, difference } = calculateTotals();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{t('addEntry')}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">{t('date')}</Label>
                <Input id="date" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">{t('description')}</Label>
              <Input id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{language === 'ar' ? 'بنود القيد' : 'Entry Lines'}</Label>
                <Button type="button" size="sm" onClick={handleAddLine}>
                  <Plus size={16} />
                </Button>
              </div>
              
              {formData.lines.map((line, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <Select value={line.accountId} onValueChange={(value) => handleLineChange(index, 'accountId', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder={language === 'ar' ? 'الحساب' : 'Account'} />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            {account.code} - {account.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-3">
                    <Input type="number" step="0.01" placeholder={t('debit')} value={line.debit} onChange={(e) => handleLineChange(index, 'debit', parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="col-span-3">
                    <Input type="number" step="0.01" placeholder={t('credit')} value={line.credit} onChange={(e) => handleLineChange(index, 'credit', parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="col-span-1">
                    {formData.lines.length > 2 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveLine(index)}>
                        <Trash2 size={16} className="text-red-600" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <div className="space-y-1">
                <div className="flex gap-4">
                  <span className="font-semibold">{t('debit')}: {totalDebit.toFixed(2)}</span>
                  <span className="font-semibold">{t('credit')}: {totalCredit.toFixed(2)}</span>
                </div>
                {difference > 0.01 && (
                  <p className="text-red-600 text-sm">{language === 'ar' ? 'الفرق' : 'Difference'}: {difference.toFixed(2)}</p>
                )}
              </div>
              {difference < 0.01 && (
                <span className="text-green-600">✓ {language === 'ar' ? 'متوازن' : 'Balanced'}</span>
              )}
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

export default AddJournalEntryDialog;