import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { Plus, Building2, Mail, Phone, MapPin, Edit, Trash2 } from 'lucide-react';
import AddCompanyDialog from '../components/dialogs/AddCompanyDialog';
import EditCompanyDialog from '../components/dialogs/EditCompanyDialog';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Companies = () => {
  const { t, language } = useLanguage();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/companies`);
      setCompanies(response.data.companies);
    } catch (error) {
      console.error('Error loading companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (companyId) => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه المنشأة؟' : 'Are you sure you want to delete this company?')) {
      return;
    }

    try {
      await axios.delete(`${BACKEND_URL}/api/companies/${companyId}`);
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حذف المنشأة بنجاح' : 'Company deleted successfully'
      });
      loadCompanies();
    } catch (error) {
      console.error('Error deleting company:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل حذف المنشأة' : 'Failed to delete company',
        variant: 'destructive'
      });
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Building2 className="text-[#1e5a8e]" size={32} />
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            {language === 'ar' ? 'إدارة المنشآت' : 'Companies Management'}
          </h1>
        </div>
        <Button 
          onClick={() => setDialogOpen(true)}
          className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          <span className="hidden sm:inline">{language === 'ar' ? 'إضافة منشأة' : 'Add Company'}</span>
          <span className="sm:hidden">{language === 'ar' ? 'إضافة' : 'Add'}</span>
        </Button>
      </div>

      <AddCompanyDialog 
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={loadCompanies}
      />

      <EditCompanyDialog 
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        company={selectedCompany}
        onSuccess={loadCompanies}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {companies.map((company) => (
          <Card key={company.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="bg-gradient-to-r from-[#1e5a8e] to-[#2870b5] text-white">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl">{language === 'ar' ? company.name : company.nameEn}</CardTitle>
                  <p className="text-sm text-white/80 mt-1">{language === 'ar' ? company.nameEn : company.name}</p>
                </div>
                <Badge variant={company.status === 'active' ? 'default' : 'secondary'} className="bg-white text-[#1e5a8e]">
                  {company.status === 'active' ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'غير نشط' : 'Inactive')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">{language === 'ar' ? 'السجل التجاري' : 'CR Number'}</p>
                    <p className="font-semibold">{company.commercialRegister}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{language === 'ar' ? 'الرقم الضريبي' : 'Tax Number'}</p>
                    <p className="font-semibold">{company.taxNumber || '-'}</p>
                  </div>
                </div>
                
                <div className="border-t pt-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="text-[#1e5a8e]" size={16} />
                    <span>{company.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="text-[#1e5a8e]" size={16} />
                    <span>{company.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="text-[#1e5a8e]" size={16} />
                    <span>{company.city}, {company.country}</span>
                  </div>
                </div>

                <div className="border-t pt-3 flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 hover:bg-blue-50 hover:text-blue-600"
                    onClick={() => {
                      setSelectedCompany(company);
                      setEditDialogOpen(true);
                    }}
                  >
                    <Edit size={16} className="mr-1" />
                    {language === 'ar' ? 'تعديل' : 'Edit'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="hover:bg-red-50 hover:text-red-600"
                    onClick={() => handleDelete(company.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {companies.length === 0 && (
        <Card className="p-12 text-center">
          <Building2 className="mx-auto text-gray-400 mb-4" size={64} />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            {language === 'ar' ? 'لا توجد منشآت' : 'No Companies'}
          </h3>
          <p className="text-gray-500 mb-4">
            {language === 'ar' ? 'ابدأ بإضافة منشأة جديدة' : 'Start by adding a new company'}
          </p>
          <Button onClick={() => setDialogOpen(true)} className="bg-[#1e5a8e] hover:bg-[#16486f]">
            <Plus size={20} className="mr-2" />
            {language === 'ar' ? 'إضافة منشأة' : 'Add Company'}
          </Button>
        </Card>
      )}
    </div>
  );
};

export default Companies;