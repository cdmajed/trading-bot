import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import axios from 'axios';
import { Settings, Link, MessageSquare, Smartphone, CreditCard, FileText, Check, X } from 'lucide-react';
import { toast } from '../hooks/use-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Integrations = () => {
  const { language } = useLanguage();
  const [settings, setSettings] = useState({
    zatca: {
      enabled: false,
      environment: 'sandbox',
      apiKey: '',
      certificate: '',
      companyId: ''
    },
    sms: {
      enabled: false,
      provider: 'unifonic',
      apiKey: '',
      senderName: ''
    },
    whatsapp: {
      enabled: false,
      accessToken: '',
      phoneNumberId: '',
      businessAccountId: ''
    },
    payment: {
      enabled: false,
      provider: 'moyasar',
      apiKey: '',
      secretKey: '',
      merchantId: ''
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/settings/integrations`);
      if (response.data.settings) {
        setSettings(response.data.settings);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSave = async (integrationType) => {
    setLoading(true);
    try {
      await axios.post(`${BACKEND_URL}/api/settings/integrations`, {
        type: integrationType,
        settings: settings[integrationType]
      });
      toast({
        title: language === 'ar' ? 'نجح' : 'Success',
        description: language === 'ar' ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully'
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل حفظ الإعدادات' : 'Failed to save settings',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async (integrationType) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/settings/integrations/test`, {
        type: integrationType,
        settings: settings[integrationType]
      });
      
      if (response.data.success) {
        toast({
          title: language === 'ar' ? 'نجح' : 'Success',
          description: language === 'ar' ? 'الاتصال ناجح' : 'Connection successful'
        });
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.response?.data?.message || (language === 'ar' ? 'فشل الاتصال' : 'Connection failed'),
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="text-[#1e5a8e]" size={32} />
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            {language === 'ar' ? 'التكاملات والربط' : 'Integrations & Connections'}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'ar' ? 'ربط النظام مع الخدمات الخارجية' : 'Connect your system with external services'}
          </p>
        </div>
      </div>

      {/* ZATCA Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="text-blue-600" size={24} />
              </div>
              <div>
                <CardTitle>{language === 'ar' ? 'الربط مع فاتورة (ZATCA)' : 'ZATCA E-Invoicing'}</CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'ربط مع منصة فاتورة الإلكترونية' : 'Connect with ZATCA E-Invoicing platform'}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch 
                checked={settings.zatca.enabled}
                onCheckedChange={(checked) => setSettings({...settings, zatca: {...settings.zatca, enabled: checked}})}
              />
              <Badge variant={settings.zatca.enabled ? 'default' : 'secondary'}>
                {settings.zatca.enabled ? (language === 'ar' ? 'مفعل' : 'Enabled') : (language === 'ar' ? 'معطل' : 'Disabled')}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'البيئة' : 'Environment'}</Label>
              <Select value={settings.zatca.environment} onValueChange={(value) => setSettings({...settings, zatca: {...settings.zatca, environment: value}})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">{language === 'ar' ? 'اختبار (Sandbox)' : 'Sandbox'}</SelectItem>
                  <SelectItem value="production">{language === 'ar' ? 'إنتاج (Production)' : 'Production'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'معرف المنشأة' : 'Company ID'}</Label>
              <Input 
                value={settings.zatca.companyId}
                onChange={(e) => setSettings({...settings, zatca: {...settings.zatca, companyId: e.target.value}})}
                placeholder="1234567890"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'API Key' : 'API Key'}</Label>
            <Input 
              type="password"
              value={settings.zatca.apiKey}
              onChange={(e) => setSettings({...settings, zatca: {...settings.zatca, apiKey: e.target.value}})}
              placeholder="TUxJCRYhS2V5..."
            />
          </div>
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'الشهادة (Certificate)' : 'Certificate'}</Label>
            <Input 
              value={settings.zatca.certificate}
              onChange={(e) => setSettings({...settings, zatca: {...settings.zatca, certificate: e.target.value}})}
              placeholder="-----BEGIN CERTIFICATE-----"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleSave('zatca')} disabled={loading} className="bg-[#1e5a8e]">
              {language === 'ar' ? 'حفظ' : 'Save'}
            </Button>
            <Button onClick={() => handleTest('zatca')} variant="outline">
              {language === 'ar' ? 'اختبار الاتصال' : 'Test Connection'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* SMS Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <MessageSquare className="text-green-600" size={24} />
              </div>
              <div>
                <CardTitle>{language === 'ar' ? 'الرسائل القصيرة (SMS)' : 'SMS Messages'}</CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'إرسال رسائل قصيرة للعملاء' : 'Send SMS to customers'}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch 
                checked={settings.sms.enabled}
                onCheckedChange={(checked) => setSettings({...settings, sms: {...settings.sms, enabled: checked}})}
              />
              <Badge variant={settings.sms.enabled ? 'default' : 'secondary'}>
                {settings.sms.enabled ? (language === 'ar' ? 'مفعل' : 'Enabled') : (language === 'ar' ? 'معطل' : 'Disabled')}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'مزود الخدمة' : 'Provider'}</Label>
              <Select value={settings.sms.provider} onValueChange={(value) => setSettings({...settings, sms: {...settings.sms, provider: value}})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unifonic">Unifonic {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="msegat">Msegat {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="mobily">Mobily SMS {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="stc">STC SMS {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="zain">Zain SMS {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="4jawaly">4Jawaly {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="oursms">OurSMS {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="taqnyat">Taqnyat {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="hisms">HiSMS {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                  <SelectItem value="twilio">Twilio {language === 'ar' ? '(دولي)' : '(International)'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'اسم المرسل' : 'Sender Name'}</Label>
              <Input 
                value={settings.sms.senderName}
                onChange={(e) => setSettings({...settings, sms: {...settings.sms, senderName: e.target.value}})}
                placeholder="YourCompany"
                maxLength={11}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>API Key</Label>
            <Input 
              type="password"
              value={settings.sms.apiKey}
              onChange={(e) => setSettings({...settings, sms: {...settings.sms, apiKey: e.target.value}})}
              placeholder="sk_live_..."
            />
            <p className="text-xs text-gray-500">
              {language === 'ar' ? '💡 احصل على API Key من لوحة تحكم مزود الخدمة' : '💡 Get your API Key from provider dashboard'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleSave('sms')} disabled={loading} className="bg-[#1e5a8e]">
              {language === 'ar' ? 'حفظ' : 'Save'}
            </Button>
            <Button onClick={() => handleTest('sms')} variant="outline">
              {language === 'ar' ? 'إرسال رسالة تجريبية' : 'Send Test Message'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Smartphone className="text-emerald-600" size={24} />
              </div>
              <div>
                <CardTitle>{language === 'ar' ? 'واتساب بيزنس' : 'WhatsApp Business'}</CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'إرسال رسائل عبر واتساب' : 'Send messages via WhatsApp'}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch 
                checked={settings.whatsapp.enabled}
                onCheckedChange={(checked) => setSettings({...settings, whatsapp: {...settings.whatsapp, enabled: checked}})}
              />
              <Badge variant={settings.whatsapp.enabled ? 'default' : 'secondary'}>
                {settings.whatsapp.enabled ? (language === 'ar' ? 'مفعل' : 'Enabled') : (language === 'ar' ? 'معطل' : 'Disabled')}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Access Token</Label>
            <Input 
              type="password"
              value={settings.whatsapp.accessToken}
              onChange={(e) => setSettings({...settings, whatsapp: {...settings.whatsapp, accessToken: e.target.value}})}
              placeholder="EAAxxxx..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone Number ID</Label>
              <Input 
                value={settings.whatsapp.phoneNumberId}
                onChange={(e) => setSettings({...settings, whatsapp: {...settings.whatsapp, phoneNumberId: e.target.value}})}
                placeholder="123456789"
              />
            </div>
            <div className="space-y-2">
              <Label>Business Account ID</Label>
              <Input 
                value={settings.whatsapp.businessAccountId}
                onChange={(e) => setSettings({...settings, whatsapp: {...settings.whatsapp, businessAccountId: e.target.value}})}
                placeholder="987654321"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleSave('whatsapp')} disabled={loading} className="bg-[#1e5a8e]">
              {language === 'ar' ? 'حفظ' : 'Save'}
            </Button>
            <Button onClick={() => handleTest('whatsapp')} variant="outline">
              {language === 'ar' ? 'إرسال رسالة تجريبية' : 'Send Test Message'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payment Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CreditCard className="text-purple-600" size={24} />
              </div>
              <div>
                <CardTitle>{language === 'ar' ? 'الدفع الإلكتروني' : 'Electronic Payment'}</CardTitle>
                <CardDescription>
                  {language === 'ar' ? 'قبول المدفوعات عبر الإنترنت' : 'Accept online payments'}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch 
                checked={settings.payment.enabled}
                onCheckedChange={(checked) => setSettings({...settings, payment: {...settings.payment, enabled: checked}})}
              />
              <Badge variant={settings.payment.enabled ? 'default' : 'secondary'}>
                {settings.payment.enabled ? (language === 'ar' ? 'مفعل' : 'Enabled') : (language === 'ar' ? 'معطل' : 'Disabled')}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'مزود الخدمة' : 'Provider'}</Label>
            <Select value={settings.payment.provider} onValueChange={(value) => setSettings({...settings, payment: {...settings.payment, provider: value}})}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="moyasar">Moyasar {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                <SelectItem value="tap">Tap Payments {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                <SelectItem value="hyperpay">HyperPay {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                <SelectItem value="mada">مدى (Mada) {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                <SelectItem value="sadad">سداد (SADAD) {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                <SelectItem value="urway">UrWay {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
                <SelectItem value="payfort">Payfort {language === 'ar' ? '(الإمارات)' : '(UAE)'}</SelectItem>
                <SelectItem value="checkout">Checkout.com {language === 'ar' ? '(دولي)' : '(International)'}</SelectItem>
                <SelectItem value="stripe">Stripe {language === 'ar' ? '(دولي)' : '(International)'}</SelectItem>
                <SelectItem value="paytabs">PayTabs {language === 'ar' ? '(السعودية)' : '(Saudi)'}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>API Key</Label>
              <Input 
                type="password"
                value={settings.payment.apiKey}
                onChange={(e) => setSettings({...settings, payment: {...settings.payment, apiKey: e.target.value}})}
                placeholder="pk_live_..."
              />
            </div>
            <div className="space-y-2">
              <Label>Secret Key</Label>
              <Input 
                type="password"
                value={settings.payment.secretKey}
                onChange={(e) => setSettings({...settings, payment: {...settings.payment, secretKey: e.target.value}})}
                placeholder="sk_live_..."
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'معرف التاجر' : 'Merchant ID'}</Label>
            <Input 
              value={settings.payment.merchantId}
              onChange={(e) => setSettings({...settings, payment: {...settings.payment, merchantId: e.target.value}})}
              placeholder="1234567"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleSave('payment')} disabled={loading} className="bg-[#1e5a8e]">
              {language === 'ar' ? 'حفظ' : 'Save'}
            </Button>
            <Button onClick={() => handleTest('payment')} variant="outline">
              {language === 'ar' ? 'اختبار الاتصال' : 'Test Connection'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Integrations;