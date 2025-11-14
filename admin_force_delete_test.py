#!/usr/bin/env python3
"""
اختبار صلاحيات المدير (admin) في حذف الخزانات والمضخات مع تجاوز القيود
Test admin force delete functionality for tanks and pumps with constraint bypass
"""

import requests
import json
import uuid
from datetime import datetime

# Configuration
BASE_URL = "https://petrol-admin-1.preview.emergentagent.com/api"
FUEL_API_BASE = f"{BASE_URL}/fuel"

# Test credentials
TEST_USERNAME = "admin"
TEST_PASSWORD = "admin123"

class AdminForceDeleteTester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.test_results = []
        self.created_data = {}
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        result = {
            'test': test_name,
            'success': success,
            'message': message,
            'details': details or {}
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        print(f"   {message}")
        if details:
            print(f"   التفاصيل: {details}")
        print()
    
    def authenticate(self):
        """Authenticate with the API"""
        try:
            auth_data = {
                "username": TEST_USERNAME,
                "password": TEST_PASSWORD
            }
            response = self.session.post(f"{BASE_URL}/auth/login", json=auth_data)
            
            if response.status_code == 200:
                data = response.json()
                self.auth_token = data.get('token')
                self.session.headers.update({'Authorization': f'Bearer {self.auth_token}'})
                self.log_result("المصادقة", True, f"تم تسجيل الدخول بنجاح كـ {TEST_USERNAME}")
                return True
            else:
                self.log_result("المصادقة", False, f"فشل في تسجيل الدخول: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("المصادقة", False, f"خطأ في المصادقة: {str(e)}")
            return False
    
    def create_test_data(self):
        """إنشاء بيانات اختبار"""
        try:
            # 1. إنشاء نوع وقود جديد
            fuel_type_data = {
                "name": f"وقود اختبار - {datetime.now().strftime('%H:%M:%S')}",
                "nameEn": f"Test Fuel - {datetime.now().strftime('%H:%M:%S')}",
                "code": f"TEST{datetime.now().strftime('%H%M%S')}",
                "purchasePrice": 2.0,
                "sellingPrice": 2.5,
                "taxRate": 15.0,
                "color": "#FF5722"
            }
            
            fuel_response = self.session.post(f"{FUEL_API_BASE}/types", json=fuel_type_data)
            if fuel_response.status_code != 200:
                self.log_result("إنشاء نوع الوقود", False, f"فشل في إنشاء نوع الوقود: {fuel_response.status_code}")
                return False
            
            fuel_type = fuel_response.json()['fuelType']
            self.created_data['fuel_type_id'] = fuel_type['id']
            self.log_result("إنشاء نوع الوقود", True, f"تم إنشاء نوع الوقود: {fuel_type['name']}")
            
            # 2. إنشاء خزان وربطه بنوع الوقود
            tank_data = {
                "name": f"خزان اختبار - {datetime.now().strftime('%H:%M:%S')}",
                "fuelTypeId": self.created_data['fuel_type_id'],
                "capacity": 10000,
                "currentLevel": 5000,
                "minLevel": 1000,
                "status": "active"
            }
            
            tank_response = self.session.post(f"{FUEL_API_BASE}/tanks", json=tank_data)
            if tank_response.status_code != 200:
                self.log_result("إنشاء الخزان", False, f"فشل في إنشاء الخزان: {tank_response.status_code}")
                return False
            
            tank = tank_response.json()['tank']
            self.created_data['tank_id'] = tank['id']
            self.log_result("إنشاء الخزان", True, f"تم إنشاء الخزان: {tank['name']}")
            
            # 3. إنشاء مضخة وربطها بالخزان
            pump_data = {
                "name": f"مضخة اختبار - {datetime.now().strftime('%H:%M:%S')}",
                "pumpNumber": 999,
                "fuelTypeId": self.created_data['fuel_type_id'],
                "tankId": self.created_data['tank_id'],
                "status": "active",
                "currentReading": 1000.0
            }
            
            pump_response = self.session.post(f"{FUEL_API_BASE}/pumps", json=pump_data)
            if pump_response.status_code != 200:
                self.log_result("إنشاء المضخة", False, f"فشل في إنشاء المضخة: {pump_response.status_code}")
                return False
            
            pump = pump_response.json()['pump']
            self.created_data['pump_id'] = pump['id']
            self.log_result("إنشاء المضخة", True, f"تم إنشاء المضخة: {pump['name']}")
            
            # 4. إنشاء وردية أولاً (مطلوبة للمبيعات)
            shift_data = {
                "employeeId": "admin-test",
                "startDate": datetime.now().strftime('%Y-%m-%d'),
                "startTime": datetime.now().strftime('%H:%M:%S'),
                "openingReadings": [{"pumpId": self.created_data['pump_id'], "reading": 1000}],
                "openingCash": 100.0
            }
            
            shift_response = self.session.post(f"{FUEL_API_BASE}/shifts/open", json=shift_data)
            if shift_response.status_code == 200:
                shift = shift_response.json()['shift']
                self.created_data['shift_id'] = shift['id']
                self.log_result("إنشاء الوردية", True, f"تم إنشاء الوردية: {shift['shiftNumber']}")
            else:
                # إذا كانت هناك وردية مفتوحة، استخدمها
                current_shift_response = self.session.get(f"{FUEL_API_BASE}/shifts/current")
                if current_shift_response.status_code == 200:
                    current_shift = current_shift_response.json().get('shift')
                    if current_shift:
                        self.created_data['shift_id'] = current_shift['id']
                        self.log_result("استخدام الوردية الحالية", True, f"استخدام الوردية المفتوحة: {current_shift['shiftNumber']}")
                    else:
                        self.log_result("إنشاء الوردية", False, "لا توجد وردية مفتوحة ولا يمكن إنشاء وردية جديدة")
                        return False
                else:
                    self.log_result("إنشاء الوردية", False, f"فشل في إنشاء الوردية: {shift_response.status_code}")
                    return False
            
            # 5. إنشاء مبيعة مرتبطة بالمضخة
            sale_data = {
                "shiftId": self.created_data['shift_id'],
                "pumpId": self.created_data['pump_id'],
                "fuelTypeId": self.created_data['fuel_type_id'],
                "quantity": 50.0,
                "pricePerLiter": 2.5,
                "paymentMethod": "cash",
                "meterReading": 1050.0
            }
            
            sale_response = self.session.post(f"{FUEL_API_BASE}/sales", json=sale_data)
            if sale_response.status_code != 200:
                self.log_result("إنشاء المبيعة", False, f"فشل في إنشاء المبيعة: {sale_response.status_code} - {sale_response.text}")
                return False
            
            sale = sale_response.json()['sale']
            self.created_data['sale_id'] = sale['id']
            self.log_result("إنشاء المبيعة", True, f"تم إنشاء المبيعة: {sale['saleNumber']} - كمية: {sale['quantity']} لتر")
            
            return True
            
        except Exception as e:
            self.log_result("إنشاء بيانات الاختبار", False, f"خطأ في إنشاء البيانات: {str(e)}")
            return False
    
    def test_tank_delete_without_force(self):
        """اختبار حذف الخزان بدون force (يجب أن يفشل)"""
        try:
            tank_id = self.created_data['tank_id']
            response = self.session.delete(f"{FUEL_API_BASE}/tanks/{tank_id}")
            
            if response.status_code == 400:
                response_data = response.json()
                error_message = response_data.get('detail', '')
                if "مضخات" in error_message:
                    self.log_result(
                        "حذف الخزان بدون force", 
                        True, 
                        "تم منع حذف الخزان بنجاح لأنه مرتبط بمضخات",
                        {"status_code": response.status_code, "error": error_message}
                    )
                else:
                    self.log_result(
                        "حذف الخزان بدون force", 
                        False, 
                        f"رسالة خطأ غير متوقعة: {error_message}",
                        {"status_code": response.status_code}
                    )
            else:
                self.log_result(
                    "حذف الخزان بدون force", 
                    False, 
                    f"متوقع رمز خطأ 400، لكن حصلت على: {response.status_code}",
                    {"response_text": response.text}
                )
                
        except Exception as e:
            self.log_result("حذف الخزان بدون force", False, f"خطأ في الاختبار: {str(e)}")
    
    def test_pump_delete_without_force(self):
        """اختبار حذف المضخة بدون force (يجب أن يفشل)"""
        try:
            pump_id = self.created_data['pump_id']
            response = self.session.delete(f"{FUEL_API_BASE}/pumps/{pump_id}")
            
            if response.status_code == 400:
                response_data = response.json()
                error_message = response_data.get('detail', '')
                if "مبيعات" in error_message:
                    self.log_result(
                        "حذف المضخة بدون force", 
                        True, 
                        "تم منع حذف المضخة بنجاح لأن لديها مبيعات مسجلة",
                        {"status_code": response.status_code, "error": error_message}
                    )
                else:
                    self.log_result(
                        "حذف المضخة بدون force", 
                        False, 
                        f"رسالة خطأ غير متوقعة: {error_message}",
                        {"status_code": response.status_code}
                    )
            else:
                self.log_result(
                    "حذف المضخة بدون force", 
                    False, 
                    f"متوقع رمز خطأ 400، لكن حصلت على: {response.status_code}",
                    {"response_text": response.text}
                )
                
        except Exception as e:
            self.log_result("حذف المضخة بدون force", False, f"خطأ في الاختبار: {str(e)}")
    
    def test_tank_delete_with_force(self):
        """اختبار حذف الخزان مع force=true (يجب أن ينجح)"""
        try:
            tank_id = self.created_data['tank_id']
            response = self.session.delete(f"{FUEL_API_BASE}/tanks/{tank_id}?force=true")
            
            if response.status_code == 200:
                response_data = response.json()
                self.log_result(
                    "حذف الخزان مع force=true", 
                    True, 
                    "تم حذف الخزان بنجاح رغم ارتباطه بمضخات (تجاوز القيود)",
                    {"status_code": response.status_code, "message": response_data.get('message')}
                )
                
                # التحقق من أن الخزان تم حذفه فعلاً
                verify_response = self.session.get(f"{FUEL_API_BASE}/tanks")
                if verify_response.status_code == 200:
                    tanks = verify_response.json().get('tanks', [])
                    deleted_tank = next((t for t in tanks if t['id'] == tank_id), None)
                    if not deleted_tank:
                        self.log_result(
                            "التحقق من حذف الخزان", 
                            True, 
                            "تأكيد: الخزان لم يعد موجوداً في قائمة الخزانات"
                        )
                    else:
                        self.log_result(
                            "التحقق من حذف الخزان", 
                            False, 
                            "الخزان ما زال موجوداً في قائمة الخزانات"
                        )
            else:
                self.log_result(
                    "حذف الخزان مع force=true", 
                    False, 
                    f"فشل في حذف الخزان: {response.status_code}",
                    {"response_text": response.text}
                )
                
        except Exception as e:
            self.log_result("حذف الخزان مع force=true", False, f"خطأ في الاختبار: {str(e)}")
    
    def recreate_data_for_pump_test(self):
        """إعادة إنشاء البيانات لاختبار حذف المضخة"""
        try:
            # إنشاء خزان جديد
            tank_data = {
                "name": f"خزان اختبار 2 - {datetime.now().strftime('%H:%M:%S')}",
                "fuelTypeId": self.created_data['fuel_type_id'],
                "capacity": 10000,
                "currentLevel": 5000,
                "minLevel": 1000,
                "status": "active"
            }
            
            tank_response = self.session.post(f"{FUEL_API_BASE}/tanks", json=tank_data)
            if tank_response.status_code != 200:
                self.log_result("إعادة إنشاء الخزان", False, f"فشل في إنشاء خزان جديد: {tank_response.status_code}")
                return False
            
            tank = tank_response.json()['tank']
            self.created_data['tank_id_2'] = tank['id']
            
            # إنشاء مضخة جديدة
            pump_data = {
                "name": f"مضخة اختبار 2 - {datetime.now().strftime('%H:%M:%S')}",
                "pumpNumber": 998,
                "fuelTypeId": self.created_data['fuel_type_id'],
                "tankId": self.created_data['tank_id_2'],
                "status": "active",
                "currentReading": 2000.0
            }
            
            pump_response = self.session.post(f"{FUEL_API_BASE}/pumps", json=pump_data)
            if pump_response.status_code != 200:
                self.log_result("إعادة إنشاء المضخة", False, f"فشل في إنشاء مضخة جديدة: {pump_response.status_code}")
                return False
            
            pump = pump_response.json()['pump']
            self.created_data['pump_id_2'] = pump['id']
            
            # إنشاء مبيعة جديدة
            sale_data = {
                "shiftId": self.created_data['shift_id'],
                "pumpId": self.created_data['pump_id_2'],
                "fuelTypeId": self.created_data['fuel_type_id'],
                "quantity": 30.0,
                "pricePerLiter": 2.5,
                "paymentMethod": "cash",
                "meterReading": 2030.0
            }
            
            sale_response = self.session.post(f"{FUEL_API_BASE}/sales", json=sale_data)
            if sale_response.status_code != 200:
                self.log_result("إعادة إنشاء المبيعة", False, f"فشل في إنشاء مبيعة جديدة: {sale_response.status_code}")
                return False
            
            sale = sale_response.json()['sale']
            self.created_data['sale_id_2'] = sale['id']
            
            self.log_result("إعادة إنشاء البيانات", True, "تم إنشاء خزان ومضخة ومبيعة جديدة لاختبار حذف المضخة")
            return True
            
        except Exception as e:
            self.log_result("إعادة إنشاء البيانات", False, f"خطأ في إعادة إنشاء البيانات: {str(e)}")
            return False
    
    def test_pump_delete_with_force(self):
        """اختبار حذف المضخة مع force=true (يجب أن ينجح)"""
        try:
            pump_id = self.created_data['pump_id_2']
            response = self.session.delete(f"{FUEL_API_BASE}/pumps/{pump_id}?force=true")
            
            if response.status_code == 200:
                response_data = response.json()
                self.log_result(
                    "حذف المضخة مع force=true", 
                    True, 
                    "تم حذف المضخة بنجاح رغم وجود مبيعات مسجلة (تجاوز القيود)",
                    {"status_code": response.status_code, "message": response_data.get('message')}
                )
                
                # التحقق من أن المضخة تم حذفها فعلاً
                verify_response = self.session.get(f"{FUEL_API_BASE}/pumps")
                if verify_response.status_code == 200:
                    pumps = verify_response.json().get('pumps', [])
                    deleted_pump = next((p for p in pumps if p['id'] == pump_id), None)
                    if not deleted_pump:
                        self.log_result(
                            "التحقق من حذف المضخة", 
                            True, 
                            "تأكيد: المضخة لم تعد موجودة في قائمة المضخات"
                        )
                    else:
                        self.log_result(
                            "التحقق من حذف المضخة", 
                            False, 
                            "المضخة ما زالت موجودة في قائمة المضخات"
                        )
            else:
                self.log_result(
                    "حذف المضخة مع force=true", 
                    False, 
                    f"فشل في حذف المضخة: {response.status_code}",
                    {"response_text": response.text}
                )
                
        except Exception as e:
            self.log_result("حذف المضخة مع force=true", False, f"خطأ في الاختبار: {str(e)}")
    
    def cleanup_remaining_data(self):
        """تنظيف البيانات المتبقية"""
        try:
            # حذف نوع الوقود (إذا كان موجوداً)
            if 'fuel_type_id' in self.created_data:
                fuel_response = self.session.delete(f"{FUEL_API_BASE}/types/{self.created_data['fuel_type_id']}")
                if fuel_response.status_code == 200:
                    self.log_result("تنظيف البيانات", True, "تم حذف نوع الوقود المؤقت")
                
            # حذف الخزان الثاني (إذا كان موجوداً)
            if 'tank_id_2' in self.created_data:
                tank_response = self.session.delete(f"{FUEL_API_BASE}/tanks/{self.created_data['tank_id_2']}?force=true")
                if tank_response.status_code == 200:
                    self.log_result("تنظيف البيانات", True, "تم حذف الخزان الثاني")
                    
        except Exception as e:
            self.log_result("تنظيف البيانات", False, f"خطأ في تنظيف البيانات: {str(e)}")
    
    def run_all_tests(self):
        """تشغيل جميع اختبارات صلاحيات المدير"""
        print("🚀 بدء اختبار صلاحيات المدير في حذف الخزانات والمضخات")
        print("=" * 80)
        
        # المصادقة أولاً
        if not self.authenticate():
            print("❌ فشل في المصادقة. لا يمكن المتابعة.")
            return
        
        # إنشاء بيانات الاختبار
        print("📝 إنشاء بيانات الاختبار...")
        if not self.create_test_data():
            print("❌ فشل في إنشاء بيانات الاختبار. لا يمكن المتابعة.")
            return
        
        # اختبار حذف بدون force (يجب أن يفشل)
        print("🚫 اختبار حذف بدون force (يجب أن يفشل)...")
        self.test_tank_delete_without_force()
        self.test_pump_delete_without_force()
        
        # اختبار حذف مع force=true (يجب أن ينجح)
        print("💪 اختبار حذف مع force=true (يجب أن ينجح)...")
        self.test_tank_delete_with_force()
        
        # إعادة إنشاء البيانات لاختبار المضخة
        print("🔄 إعادة إنشاء البيانات لاختبار حذف المضخة...")
        if self.recreate_data_for_pump_test():
            self.test_pump_delete_with_force()
        
        # تنظيف البيانات
        print("🧹 تنظيف البيانات المتبقية...")
        self.cleanup_remaining_data()
        
        # ملخص النتائج
        print("\n" + "=" * 80)
        print("📊 ملخص نتائج الاختبار")
        print("=" * 80)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"إجمالي الاختبارات: {total}")
        print(f"نجح: {passed}")
        print(f"فشل: {total - passed}")
        print(f"معدل النجاح: {(passed/total)*100:.1f}%")
        
        print("\n📋 النتائج التفصيلية:")
        for result in self.test_results:
            status = "✅" if result['success'] else "❌"
            print(f"{status} {result['test']}: {result['message']}")
        
        # نقاط التحقق المطلوبة
        print("\n🎯 نقاط التحقق المطلوبة:")
        tank_without_force = next((r for r in self.test_results if r['test'] == "حذف الخزان بدون force"), None)
        tank_with_force = next((r for r in self.test_results if r['test'] == "حذف الخزان مع force=true"), None)
        pump_without_force = next((r for r in self.test_results if r['test'] == "حذف المضخة بدون force"), None)
        pump_with_force = next((r for r in self.test_results if r['test'] == "حذف المضخة مع force=true"), None)
        
        print(f"✓ حذف الخزان بدون force مع وجود مضخات = {'✅ فشل كما متوقع (400)' if tank_without_force and tank_without_force['success'] else '❌ لم يفشل كما متوقع'}")
        print(f"✓ حذف الخزان مع force=true = {'✅ نجح (200)' if tank_with_force and tank_with_force['success'] else '❌ لم ينجح'}")
        print(f"✓ حذف المضخة بدون force مع وجود مبيعات = {'✅ فشل كما متوقع (400)' if pump_without_force and pump_without_force['success'] else '❌ لم يفشل كما متوقع'}")
        print(f"✓ حذف المضخة مع force=true = {'✅ نجح (200)' if pump_with_force and pump_with_force['success'] else '❌ لم ينجح'}")
        
        return self.test_results

if __name__ == "__main__":
    tester = AdminForceDeleteTester()
    results = tester.run_all_tests()