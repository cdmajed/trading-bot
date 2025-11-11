import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { getAccounts, getJournalEntries, getTrialBalance, getIncomeStatement, getBalanceSheet } from '../services/api';
import { Plus, BookOpen, FileText, Scale } from 'lucide-react';

const Accounting = () => {
  const { t, language } = useLanguage();
  const [accounts, setAccounts] = useState([]);
  const [entries, setEntries] = useState([]);
  const [trialBalance, setTrialBalance] = useState(null);
  const [incomeStatement, setIncomeStatement] = useState(null);
  const [balanceSheet, setBalanceSheet] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [accountsData, entriesData, trialBalanceData, incomeData, balanceSheetData] = await Promise.all([
        getAccounts(),
        getJournalEntries(),
        getTrialBalance(),
        getIncomeStatement(),
        getBalanceSheet()
      ]);
      setAccounts(accountsData);
      setEntries(entriesData);
      setTrialBalance(trialBalanceData);
      setIncomeStatement(incomeData);
      setBalanceSheet(balanceSheetData);
    } catch (error) {
      console.error('Error loading accounting data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{t('accounting')}</h1>
      </div>

      <Tabs defaultValue="accounts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="accounts" className="gap-2">
            <BookOpen size={16} />
            {t('chartOfAccounts')}
          </TabsTrigger>
          <TabsTrigger value="entries" className="gap-2">
            <FileText size={16} />
            {t('journalEntries')}
          </TabsTrigger>
          <TabsTrigger value="trial" className="gap-2">
            <Scale size={16} />
            {t('trialBalance')}
          </TabsTrigger>
          <TabsTrigger value="income" className="gap-2">
            <FileText size={16} />
            {language === 'ar' ? 'قائمة الدخل' : 'Income Statement'}
          </TabsTrigger>
          <TabsTrigger value="balance" className="gap-2">
            <BookOpen size={16} />
            {language === 'ar' ? 'الميزانية' : 'Balance Sheet'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="accounts">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t('chartOfAccounts')}</CardTitle>
                <Button className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2">
                  <Plus size={16} />
                  {t('addAccount')}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('accountCode')}</TableHead>
                    <TableHead>{t('accountName')}</TableHead>
                    <TableHead>{language === 'ar' ? 'الاسم بالإنجليزية' : 'English Name'}</TableHead>
                    <TableHead>{t('accountType')}</TableHead>
                    <TableHead>{t('balance')}</TableHead>
                    <TableHead>{t('status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.map((account) => (
                    <TableRow key={account.id} className="hover:bg-gray-50">
                      <TableCell className="font-mono font-semibold">{account.code}</TableCell>
                      <TableCell className="font-medium">{account.name}</TableCell>
                      <TableCell>{account.nameEn}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{account.type}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {account.balance.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={account.status === 'active' ? 'default' : 'secondary'}>
                          {t(account.status)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="entries">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t('journalEntries')}</CardTitle>
                <Button className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2">
                  <Plus size={16} />
                  {t('addEntry')}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('entryNumber')}</TableHead>
                    <TableHead>{t('date')}</TableHead>
                    <TableHead>{t('description')}</TableHead>
                    <TableHead>{t('debit')}</TableHead>
                    <TableHead>{t('credit')}</TableHead>
                    <TableHead>{t('status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                        {language === 'ar' ? 'لا توجد قيود محاسبية' : 'No journal entries'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    entries.map((entry) => {
                      const totalDebit = entry.lines.reduce((sum, line) => sum + line.debit, 0);
                      const totalCredit = entry.lines.reduce((sum, line) => sum + line.credit, 0);
                      return (
                        <TableRow key={entry.id} className="hover:bg-gray-50">
                          <TableCell className="font-mono font-semibold">{entry.entryNumber}</TableCell>
                          <TableCell>{entry.date}</TableCell>
                          <TableCell>{entry.description}</TableCell>
                          <TableCell className="font-semibold text-green-600">
                            {totalDebit.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                          </TableCell>
                          <TableCell className="font-semibold text-blue-600">
                            {totalCredit.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                          </TableCell>
                          <TableCell>
                            <Badge variant={entry.status === 'posted' ? 'default' : 'secondary'}>
                              {entry.status === 'posted' ? (language === 'ar' ? 'مرحل' : 'Posted') : (language === 'ar' ? 'معلق' : 'Pending')}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trial">
          <Card>
            <CardHeader>
              <CardTitle>{t('trialBalance')}</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {trialBalance && (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('accountCode')}</TableHead>
                        <TableHead>{t('accountName')}</TableHead>
                        <TableHead className="text-right">{t('debit')}</TableHead>
                        <TableHead className="text-right">{t('credit')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trialBalance.trialBalance.map((account, index) => (
                        <TableRow key={index} className="hover:bg-gray-50">
                          <TableCell className="font-mono">{account.accountCode}</TableCell>
                          <TableCell>{account.accountName}</TableCell>
                          <TableCell className="text-right font-semibold">
                            {account.debit > 0 ? account.debit.toLocaleString() : '-'}
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            {account.credit > 0 ? account.credit.toLocaleString() : '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-gray-100 font-bold">
                        <TableCell colSpan={2}>{language === 'ar' ? 'الإجمالي' : 'Total'}</TableCell>
                        <TableCell className="text-right text-green-600">
                          {trialBalance.totalDebit.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                        </TableCell>
                        <TableCell className="text-right text-blue-600">
                          {trialBalance.totalCredit.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                  {Math.abs(trialBalance.totalDebit - trialBalance.totalCredit) < 0.01 ? (
                    <div className="mt-4 p-4 bg-green-50 text-green-800 rounded-lg text-center">
                      {language === 'ar' ? 'الميزان متوازن ✓' : 'Trial Balance is Balanced ✓'}
                    </div>
                  ) : (
                    <div className="mt-4 p-4 bg-red-50 text-red-800 rounded-lg text-center">
                      {language === 'ar' ? 'الميزان غير متوازن!' : 'Trial Balance is Not Balanced!'}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Accounting;
