import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import axios from 'axios';
import { Plus, Edit, Trash2, Building2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Companies = () => {
  const { t, language } = useLanguage();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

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
        <Button className="bg-[#1e5a8e] hover:bg-[#16486f] gap-2 w-full sm:w-auto">
          <Plus size={20} />
          <span className="hidden sm:inline">{language === 'ar' ? 'إضافة منشأة' : 'Add Company'}</span>
        </Button>
      </div>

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
                <div>
                  <p className="text-xs text-gray-500">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</p>
                  <p className="font-medium">{company.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{language === 'ar' ? 'الهاتف' : 'Phone'}</p>
                  <p className="font-medium">{company.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{language === 'ar' ? 'العنوان' : 'Address'}</p>
                  <p className="font-medium">{company.address}, {company.city}, {company.country}</p>
                </div>
                <div className="flex gap-2 pt-3 border-t">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit size={16} className="mr-1" />
                    {language === 'ar' ? 'تعديل' : 'Edit'}
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Companies;
