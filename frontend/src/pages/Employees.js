import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { getEmployees } from '../services/api';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import AddEmployeeDialog from '../components/dialogs/AddEmployeeDialog';
import EditEmployeeDialog from '../components/dialogs/EditEmployeeDialog';

const Employees = () => {
  const { t, language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await getEmployees();
      setEmployees(data);
    } catch (error) {
      console.error('Error loading employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(employee =>
    employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{t('employees')}</h1>
        <Button onClick={() => setDialogOpen(true)} className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2 w-full sm:w-auto">
          <Plus size={20} />
          <span className="hidden sm:inline">{t('addEmployee')}</span>
          <span className="sm:hidden">{language === 'ar' ? 'إضافة' : 'Add'}</span>
        </Button>
      </div>

      <AddEmployeeDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
        onSuccess={loadEmployees}
      />

      <EditEmployeeDialog 
        open={editDialogOpen} 
        onOpenChange={setEditDialogOpen}
        employee={selectedEmployee}
        onSuccess={loadEmployees}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className={`absolute ${language === 'ar' ? 'right-3' : 'left-3'} top-1/2 transform -translate-y-1/2 text-gray-400`} size={20} />
              <Input
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={language === 'ar' ? 'pr-10' : 'pl-10'}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('employeeName')}</TableHead>
                <TableHead>{language === 'ar' ? 'اسم المستخدم' : 'Username'}</TableHead>
                <TableHead>{t('email')}</TableHead>
                <TableHead>{t('position')}</TableHead>
                <TableHead>{language === 'ar' ? 'الدور' : 'Role'}</TableHead>
                <TableHead>{language === 'ar' ? 'المنشأة' : 'Company'}</TableHead>
                <TableHead>{t('salary')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead className="text-center">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((employee) => (
                <TableRow key={employee.id} className="hover:bg-gray-50">
                  <TableCell className="font-medium">{employee.name}</TableCell>
                  <TableCell className="text-gray-600">{employee.username || '-'}</TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>{employee.position}</TableCell>
                  <TableCell>{employee.roleName || '-'}</TableCell>
                  <TableCell>{employee.companyName || '-'}</TableCell>
                  <TableCell className="font-semibold text-green-600">
                    {employee.salary.toLocaleString()} {language === 'ar' ? 'ريال' : 'SAR'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
                      {t(employee.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="hover:bg-blue-50 hover:text-blue-600"
                        onClick={() => {
                          setSelectedEmployee(employee);
                          setEditDialogOpen(true);
                        }}
                      >
                        <Edit size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-600">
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
    </div>
  );
};

export default Employees;
