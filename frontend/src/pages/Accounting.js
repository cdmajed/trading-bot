import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { getAccounts, getJournalEntries, getTrialBalance, getIncomeStatement, getBalanceSheet } from '../services/api';
import { Plus, BookOpen, FileText, Scale } from 'lucide-react';
import AddAccountDialog from '../components/dialogs/AddAccountDialog';
import AddJournalEntryDialog from '../components/dialogs/AddJournalEntryDialog';

const Accounting = () => {
  const { t, language } = useLanguage();
  const [accounts, setAccounts] = useState([]);
  const [entries, setEntries] = useState([]);
  const [trialBalance, setTrialBalance] = useState(null);
  const [incomeStatement, setIncomeStatement] = useState(null);
  const [balanceSheet, setBalanceSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);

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
                <Button onClick={() => setAccountDialogOpen(true)} className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2">
                  <Plus size={16} />
                  {t('addAccount')}
                </Button>
              </div>
            </CardHeader>
            
            <AddAccountDialog 
              open={accountDialogOpen} 
              onOpenChange={setAccountDialogOpen}
              onSuccess={loadData}
            />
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
                <Button onClick={() => setEntryDialogOpen(true)} className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2">
                  <Plus size={16} />
                  {t('addEntry')}
                </Button>
              </div>
            </CardHeader>
            
            <AddJournalEntryDialog 
              open={entryDialogOpen} 
              onOpenChange={setEntryDialogOpen}
              onSuccess={loadData}
            />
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

        <TabsContent value="income">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'قائمة الدخل' : 'Income Statement'}</CardTitle>
            </CardHeader>
            <CardContent>
              {incomeStatement && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-3">{language === 'ar' ? 'الإيرادات' : 'Revenues'}</h3>
                    <div className="space-y-2">
                      {incomeStatement.revenues.map((rev, index) => (
                        <div key={index} className="flex justify-between py-2 border-b">
                          <span>{rev.name} ({rev.code})</span>
                          <span className="font-semibold text-green-600">{rev.amount.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                        </div>
                      ))}
                      <div className="flex justify-between py-2 font-bold bg-green-50">
                        <span>{language === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'}</span>
                        <span className="text-green-600">{incomeStatement.totalRevenue.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg mb-3">{language === 'ar' ? 'المصروفات' : 'Expenses'}</h3>
                    <div className="space-y-2">
                      {incomeStatement.expenses.map((exp, index) => (
                        <div key={index} className="flex justify-between py-2 border-b">
                          <span>{exp.name} ({exp.code})</span>
                          <span className="font-semibold text-red-600">{exp.amount.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                        </div>
                      ))}
                      <div className="flex justify-between py-2 font-bold bg-red-50">
                        <span>{language === 'ar' ? 'إجمالي المصروفات' : 'Total Expenses'}</span>
                        <span className="text-red-600">{incomeStatement.totalExpenses.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t-2 border-gray-300 pt-4">
                    <div className="flex justify-between py-3 font-bold text-xl bg-blue-50 px-4 rounded">
                      <span>{language === 'ar' ? 'صافي الدخل' : 'Net Income'}</span>
                      <span className={incomeStatement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {incomeStatement.netIncome.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balance">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'الميزانية العمومية' : 'Balance Sheet'}</CardTitle>
            </CardHeader>
            <CardContent>
              {balanceSheet && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-3 text-blue-600">{language === 'ar' ? 'الأصول' : 'Assets'}</h3>
                    <div className="space-y-2">
                      {balanceSheet.assets.map((asset, index) => (
                        <div key={index} className="flex justify-between py-2 border-b">
                          <span>{asset.name} ({asset.code})</span>
                          <span className="font-semibold">{asset.amount.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                        </div>
                      ))}
                      <div className="flex justify-between py-2 font-bold bg-blue-50">
                        <span>{language === 'ar' ? 'إجمالي الأصول' : 'Total Assets'}</span>
                        <span className="text-blue-600">{balanceSheet.totalAssets.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-6">
                      <h3 className="font-semibold text-lg mb-3 text-red-600">{language === 'ar' ? 'الخصوم' : 'Liabilities'}</h3>
                      <div className="space-y-2">
                        {balanceSheet.liabilities.length > 0 ? (
                          <>
                            {balanceSheet.liabilities.map((liability, index) => (
                              <div key={index} className="flex justify-between py-2 border-b">
                                <span>{liability.name} ({liability.code})</span>
                                <span className="font-semibold">{liability.amount.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                              </div>
                            ))}
                          </>
                        ) : (
                          <div className="text-gray-500 py-2">{language === 'ar' ? 'لا توجد خصوم' : 'No liabilities'}</div>
                        )}
                        <div className="flex justify-between py-2 font-bold bg-red-50">
                          <span>{language === 'ar' ? 'إجمالي الخصوم' : 'Total Liabilities'}</span>
                          <span className="text-red-600">{balanceSheet.totalLiabilities.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-lg mb-3 text-green-600">{language === 'ar' ? 'حقوق الملكية' : 'Equity'}</h3>
                      <div className="space-y-2">
                        {balanceSheet.equity.length > 0 ? (
                          <>
                            {balanceSheet.equity.map((eq, index) => (
                              <div key={index} className="flex justify-between py-2 border-b">
                                <span>{eq.name} ({eq.code})</span>
                                <span className="font-semibold">{eq.amount.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                              </div>
                            ))}
                          </>
                        ) : (
                          <div className="text-gray-500 py-2">{language === 'ar' ? 'لا توجد حقوق ملكية' : 'No equity'}</div>
                        )}
                        <div className="flex justify-between py-2 font-bold bg-green-50">
                          <span>{language === 'ar' ? 'إجمالي حقوق الملكية' : 'Total Equity'}</span>
                          <span className="text-green-600">{balanceSheet.totalEquity.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 border-t-2 border-gray-300 pt-4">
                      <div className="flex justify-between py-3 font-bold text-xl bg-gray-100 px-4 rounded">
                        <span>{language === 'ar' ? 'إجمالي الخصوم وحقوق الملكية' : 'Total Liabilities & Equity'}</span>
                        <span>{(balanceSheet.totalLiabilities + balanceSheet.totalEquity).toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Accounting;
