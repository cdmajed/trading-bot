import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Building, User, Bell, Lock } from 'lucide-react';

const Settings = () => {
  const { t, language } = useLanguage();

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{t('settings')}</h1>
      </div>

      <Tabs defaultValue="company" className="space-y-4">
        <TabsList>
          <TabsTrigger value="company" className="gap-2">
            <Building size={16} />
            {language === 'ar' ? 'معلومات الشركة' : 'Company Info'}
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-2">
            <User size={16} />
            {language === 'ar' ? 'الملف الشخصي' : 'Profile'}
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell size={16} />
            {language === 'ar' ? 'الإشعارات' : 'Notifications'}
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Lock size={16} />
            {language === 'ar' ? 'الأمان' : 'Security'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'معلومات الشركة' : 'Company Information'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'اسم الشركة' : 'Company Name'}</Label>
                  <Input placeholder={language === 'ar' ? 'اسم الشركة' : 'Company Name'} />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'رقم السجل التجاري' : 'Commercial Registration'}</Label>
                  <Input placeholder={language === 'ar' ? 'رقم السجل' : 'CR Number'} />
                </div>
                <div className="space-y-2">
                  <Label>{t('email')}</Label>
                  <Input type="email" placeholder={t('email')} />
                </div>
                <div className="space-y-2">
                  <Label>{t('phone')}</Label>
                  <Input placeholder={t('phone')} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'العنوان' : 'Address'}</Label>
                <Input placeholder={language === 'ar' ? 'العنوان' : 'Address'} />
              </div>
              <Button className="bg-[#1e5a8e] hover:bg-[#16486f]">{t('save')}</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'معلومات الملف الشخصي' : 'Profile Information'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'الاسم' : 'Name'}</Label>
                  <Input placeholder={language === 'ar' ? 'الاسم' : 'Name'} />
                </div>
                <div className="space-y-2">
                  <Label>{t('email')}</Label>
                  <Input type="email" placeholder={t('email')} />
                </div>
                <div className="space-y-2">
                  <Label>{t('phone')}</Label>
                  <Input placeholder={t('phone')} />
                </div>
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'المسمى الوظيفي' : 'Job Title'}</Label>
                  <Input placeholder={language === 'ar' ? 'المسمى الوظيفي' : 'Job Title'} />
                </div>
              </div>
              <Button className="bg-[#1e5a8e] hover:bg-[#16486f]">{t('save')}</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'إعدادات الإشعارات' : 'Notification Settings'}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                {language === 'ar' 
                  ? 'سيتم إضافة إعدادات الإشعارات قريباً'
                  : 'Notification settings will be added soon'
                }
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'تغيير كلمة المرور' : 'Change Password'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'كلمة المرور الحالية' : 'Current Password'}</Label>
                <Input type="password" placeholder="********" />
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}</Label>
                <Input type="password" placeholder="********" />
              </div>
              <div className="space-y-2">
                <Label>{language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}</Label>
                <Input type="password" placeholder="********" />
              </div>
              <Button className="bg-[#1e5a8e] hover:bg-[#16486f]">{t('save')}</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;