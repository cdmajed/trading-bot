import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import { useToast } from '../components/ui/use-toast';
import { useAuth } from '../contexts/AuthContext';
import {
  Building2,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  ArrowDownToLine,
  TrendingUp
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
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

const BankAccounts = () => {
  const { language } = useLanguage();
  const { toast } = useToast();
  const { user } = useAuth();
  const apiUrl = process.env.REACT_APP_BACKEND_URL;

  const [accounts, setAccounts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    company: user?.company || '',
    bankName: '',
    accountNumber: '',
    accountName: '',
    iban: '',
    branch: '',
    initialBalance: 0,
    currency: 'SAR',
    accountType: 'checking',
    notes: ''
  });

  const [transferData, setTransferData] = useState({
    bankAccountId: '',
    transferDate: new Date().toISOString().split('T')[0],
    amount: 0,
    salesPeriodStart: '',
    salesPeriodEnd: '',
    referenceNumber: '',
    bankFees: 0,
    notes: '',
    createdBy: user?.username || ''
  });

  const accountTypes = [
    { value: 'checking', label: language === 'ar' ? 'حساب جاري' : 'Checking' },
    { value: 'savings', label: language === 'ar' ? 'حساب توفير' : 'Savings' },
    { value: 'business', label: language === 'ar' ? 'حساب تجاري' : 'Business' }
  ];

  useEffect(() => {
    fetchAccounts();
    fetchSummary();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${apiUrl}/api/banking/accounts`, {
        params: { company: user?.company }
      });
      setAccounts(response.data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Failed to fetch accounts'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await axios.get(`${apiUrl}/api/banking/summary`, {
        params: { company: user?.company }
      });
      setSummary(response.data);
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAccount) {
        await axios.put(
          `${apiUrl}/api/banking/accounts/${editingAccount.id}`,
          formData
        );
        toast({
          title: language === 'ar' ? 'تم التحديث' : 'Updated',
          description: language === 'ar' ? 'تم تحديث الحساب بنجاح' : 'Account updated successfully'
        });
      } else {
        await axios.post(`${apiUrl}/api/banking/accounts`, {
          ...formData,
          company: user?.company
        });
        toast({
          title: language === 'ar' ? 'تم الإنشاء' : 'Created',
          description: language === 'ar' ? 'تم إنشاء الحساب بنجاح' : 'Account created successfully'
        });
      }
      setDialogOpen(false);
      resetForm();
      fetchAccounts();
      fetchSummary();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Operation failed'
      });
    }
  };

  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${apiUrl}/api/banking/transfers`, {
        ...transferData,
        company: user?.company,
        createdBy: user?.username || 'admin'
      });
      toast({
        title: language === 'ar' ? 'تم الترحيل' : 'Transferred',
        description: language === 'ar' ? 'تم ترحيل المبيعات بنجاح' : 'Sales transferred successfully'
      });
      setTransferDialogOpen(false);
      resetTransferForm();
      fetchAccounts();
      fetchSummary();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Transfer failed'
      });
    }
  };

  const handleDelete = async (accountId) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) {
      return;
    }
    try {
      await axios.delete(`${apiUrl}/api/banking/accounts/${accountId}`);
      toast({
        title: language === 'ar' ? 'تم الحذف' : 'Deleted',
        description: language === 'ar' ? 'تم حذف الحساب بنجاح' : 'Account deleted successfully'
      });
      fetchAccounts();
      fetchSummary();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.detail || 'Delete failed'
      });
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setFormData({
      company: account.company,
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      accountName: account.accountName,
      iban: account.iban || '',
      branch: account.branch || '',
      initialBalance: account.initialBalance,
      currency: account.currency,
      accountType: account.accountType,
      notes: account.notes || ''
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingAccount(null);
    setFormData({
      company: user?.company || '',
      bankName: '',
      accountNumber: '',
      accountName: '',
      iban: '',
      branch: '',
      initialBalance: 0,
      currency: 'SAR',
      accountType: 'checking',
      notes: ''
    });
  };

  const resetTransferForm = () => {
    setTransferData({
      bankAccountId: '',
      transferDate: new Date().toISOString().split('T')[0],
      amount: 0,
      salesPeriodStart: '',
      salesPeriodEnd: '',
      referenceNumber: '',
      bankFees: 0,
      notes: '',
      createdBy: user?.username || ''
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'إجمالي الأرصدة' : 'Total Balance'}
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(summary?.totalBalance || 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'الحسابات النشطة' : 'Active Accounts'}
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.activeAccounts || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'ar' ? 'الترحيلات المعلقة' : 'Pending Transfers'}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.pendingTransfers || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Header with Actions */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          {language === 'ar' ? 'الحسابات البنكية' : 'Bank Accounts'}
        </h1>
        <div className="flex gap-2">
          <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <ArrowDownToLine className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'ترحيل مبيعات الشبكة' : 'Transfer Card Sales'}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {language === 'ar' ? 'ترحيل مبيعات الشبكة' : 'Transfer Card Sales'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleTransferSubmit} className="space-y-4">
                <div>
                  <Label>{language === 'ar' ? 'الحساب البنكي' : 'Bank Account'}</Label>
                  <Select
                    value={transferData.bankAccountId}
                    onValueChange={(value) =>
                      setTransferData({ ...transferData, bankAccountId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={language === 'ar' ? 'اختر حساب' : 'Select account'} />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.filter(acc => acc.status === 'active').map((acc) => (
                        <SelectItem key={acc.id} value={acc.id}>
                          {acc.accountName} - {acc.bankName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{language === 'ar' ? 'بداية الفترة' : 'Period Start'}</Label>
                    <Input
                      type="date"
                      value={transferData.salesPeriodStart}
                      onChange={(e) =>
                        setTransferData({ ...transferData, salesPeriodStart: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'نهاية الفترة' : 'Period End'}</Label>
                    <Input
                      type="date"
                      value={transferData.salesPeriodEnd}
                      onChange={(e) =>
                        setTransferData({ ...transferData, salesPeriodEnd: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>{language === 'ar' ? 'المبلغ المرحل' : 'Transfer Amount'}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={transferData.amount}
                    onChange={(e) =>
                      setTransferData({ ...transferData, amount: parseFloat(e.target.value) })
                    }
                    required
                  />
                </div>

                <div>
                  <Label>{language === 'ar' ? 'عمولة البنك' : 'Bank Fees'}</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={transferData.bankFees}
                    onChange={(e) =>
                      setTransferData({ ...transferData, bankFees: parseFloat(e.target.value) })
                    }
                  />
                </div>

                <div>
                  <Label>{language === 'ar' ? 'الرقم المرجعي' : 'Reference Number'}</Label>
                  <Input
                    value={transferData.referenceNumber}
                    onChange={(e) =>
                      setTransferData({ ...transferData, referenceNumber: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label>{language === 'ar' ? 'ملاحظات' : 'Notes'}</Label>
                  <Input
                    value={transferData.notes}
                    onChange={(e) =>
                      setTransferData({ ...transferData, notes: e.target.value })
                    }
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setTransferDialogOpen(false)}>
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </Button>
                  <Button type="submit">
                    {language === 'ar' ? 'ترحيل' : 'Transfer'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'ar' ? 'إضافة حساب' : 'Add Account'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingAccount
                    ? language === 'ar'
                      ? 'تعديل حساب بنكي'
                      : 'Edit Bank Account'
                    : language === 'ar'
                    ? 'إضافة حساب بنكي جديد'
                    : 'Add New Bank Account'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{language === 'ar' ? 'اسم البنك' : 'Bank Name'}</Label>
                    <Input
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'اسم الحساب' : 'Account Name'}</Label>
                    <Input
                      value={formData.accountName}
                      onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{language === 'ar' ? 'رقم الحساب' : 'Account Number'}</Label>
                    <Input
                      value={formData.accountNumber}
                      onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'رقم الآيبان' : 'IBAN'}</Label>
                    <Input
                      value={formData.iban}
                      onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{language === 'ar' ? 'الفرع' : 'Branch'}</Label>
                    <Input
                      value={formData.branch}
                      onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>{language === 'ar' ? 'نوع الحساب' : 'Account Type'}</Label>
                    <Select
                      value={formData.accountType}
                      onValueChange={(value) => setFormData({ ...formData, accountType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {accountTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {!editingAccount && (
                  <div>
                    <Label>{language === 'ar' ? 'الرصيد الافتتاحي' : 'Initial Balance'}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.initialBalance}
                      onChange={(e) =>
                        setFormData({ ...formData, initialBalance: parseFloat(e.target.value) })
                      }
                    />
                  </div>
                )}

                <div>
                  <Label>{language === 'ar' ? 'ملاحظات' : 'Notes'}</Label>
                  <Input
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </Button>
                  <Button type="submit">
                    {editingAccount
                      ? language === 'ar'
                        ? 'تحديث'
                        : 'Update'
                      : language === 'ar'
                      ? 'إضافة'
                      : 'Add'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Accounts Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'اسم البنك' : 'Bank Name'}</TableHead>
                <TableHead>{language === 'ar' ? 'اسم الحساب' : 'Account Name'}</TableHead>
                <TableHead>{language === 'ar' ? 'رقم الحساب' : 'Account Number'}</TableHead>
                <TableHead>{language === 'ar' ? 'الرصيد الحالي' : 'Current Balance'}</TableHead>
                <TableHead>{language === 'ar' ? 'نوع الحساب' : 'Account Type'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                <TableHead>{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    {language === 'ar' ? 'لا توجد حسابات بنكية' : 'No bank accounts found'}
                  </TableCell>
                </TableRow>
              ) : (
                accounts.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell className="font-medium">{account.bankName}</TableCell>
                    <TableCell>{account.accountName}</TableCell>
                    <TableCell>{account.accountNumber}</TableCell>
                    <TableCell className="font-bold text-green-600">
                      {formatCurrency(account.currentBalance)}
                    </TableCell>
                    <TableCell>
                      {accountTypes.find((t) => t.value === account.accountType)?.label}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          account.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {account.status === 'active'
                          ? language === 'ar'
                            ? 'نشط'
                            : 'Active'
                          : language === 'ar'
                          ? 'غير نشط'
                          : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(account)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(account.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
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

export default BankAccounts;
