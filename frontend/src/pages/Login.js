import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Globe } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const { login } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate('/dashboard');
    } else {
      alert(language === 'ar' ? 'فشل تسجيل الدخول' : 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1e5a8e] via-[#2870b5] to-[#1e5a8e] flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={toggleLanguage}
          className="gap-2"
        >
          <Globe size={16} />
          {language === 'ar' ? 'English' : 'عربي'}
        </Button>
      </div>
      
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto w-16 h-16 bg-[#1e5a8e] rounded-2xl flex items-center justify-center mb-4">
            <span className="text-white font-bold text-3xl">D</span>
          </div>
          <CardTitle className="text-3xl font-bold">{t('welcomeBack')}</CardTitle>
          <CardDescription>{t('loginSubtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">{language === 'ar' ? 'اسم المستخدم' : 'Username'}</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={language === 'ar' ? 'اسم المستخدم' : 'Username'}
                required
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('password')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('password')}
                required
                autoComplete="current-password"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="remember" />
              <label
                htmlFor="remember"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {t('rememberMe')}
              </label>
            </div>
            <Button type="submit" className="w-full bg-[#1e5a8e] hover:bg-[#16486f]">
              {t('login')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;