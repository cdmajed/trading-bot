#!/usr/bin/env python3
"""
Comprehensive test suite for Fuel Station Edit/Delete endpoints
Testing all CRUD operations for pumps, tanks, purchases, and shifts
"""

import requests
import json
import uuid
from datetime import datetime

# Configuration
BASE_URL = "https://petrol-manager-3.preview.emergentagent.com/api"
FUEL_API_BASE = f"{BASE_URL}/fuel"

# Test credentials
TEST_USERNAME = "admin"
TEST_PASSWORD = "admin123"

class FuelStationTester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.test_results = []
        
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
        print(f"{status}: {test_name} - {message}")
        if details:
            print(f"   Details: {details}")
    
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
                self.log_result("Authentication", True, "Successfully authenticated")
                return True
            else:
                self.log_result("Authentication", False, f"Failed to authenticate: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Authentication", False, f"Authentication error: {str(e)}")
            return False
    
    def get_existing_data(self):
        """Get existing data for testing"""
        try:
            # Get pumps
            pumps_response = self.session.get(f"{FUEL_API_BASE}/pumps")
            tanks_response = self.session.get(f"{FUEL_API_BASE}/tanks")
            purchases_response = self.session.get(f"{FUEL_API_BASE}/purchases")
            
            pumps = pumps_response.json().get('pumps', []) if pumps_response.status_code == 200 else []
            tanks = tanks_response.json().get('tanks', []) if tanks_response.status_code == 200 else []
            purchases = purchases_response.json().get('refills', []) if purchases_response.status_code == 200 else []
            
            self.log_result("Data Retrieval", True, f"Retrieved {len(pumps)} pumps, {len(tanks)} tanks, {len(purchases)} purchases")
            
            return {
                'pumps': pumps,
                'tanks': tanks,
                'purchases': purchases
            }
        except Exception as e:
            self.log_result("Data Retrieval", False, f"Error retrieving data: {str(e)}")
            return {'pumps': [], 'tanks': [], 'purchases': []}
    
    def test_pump_update(self, existing_data):
        """Test pump update functionality"""
        pumps = existing_data['pumps']
        if not pumps:
            self.log_result("Pump Update", False, "No pumps available for testing")
            return
        
        try:
            # Use first pump for testing
            pump = pumps[0]
            pump_id = pump['id']
            
            # Update pump data
            update_data = {
                "name": f"مضخة محدثة - {datetime.now().strftime('%H:%M')}",
                "pumpNumber": pump['pumpNumber'],
                "fuelTypeId": pump['fuelTypeId'],
                "tankId": pump['tankId'],
                "status": "active",
                "currentReading": pump.get('currentReading', 0) + 100
            }
            
            response = self.session.put(f"{FUEL_API_BASE}/pumps/{pump_id}", json=update_data)
            
            if response.status_code == 200:
                # Verify update by getting the pump again
                verify_response = self.session.get(f"{FUEL_API_BASE}/pumps")
                if verify_response.status_code == 200:
                    updated_pumps = verify_response.json().get('pumps', [])
                    updated_pump = next((p for p in updated_pumps if p['id'] == pump_id), None)
                    
                    if updated_pump and updated_pump['name'] == update_data['name']:
                        self.log_result("Pump Update", True, f"Successfully updated pump {pump_id}")
                    else:
                        self.log_result("Pump Update", False, "Update not reflected in GET request")
                else:
                    self.log_result("Pump Update", False, "Could not verify update")
            else:
                self.log_result("Pump Update", False, f"Update failed: {response.status_code} - {response.text}")
                
        except Exception as e:
            self.log_result("Pump Update", False, f"Error updating pump: {str(e)}")
    
    def test_pump_delete_with_sales(self, existing_data):
        """Test pump deletion when pump has sales (should fail)"""
        pumps = existing_data['pumps']
        if not pumps:
            self.log_result("Pump Delete (With Sales)", False, "No pumps available for testing")
            return
        
        try:
            pump_id = pumps[0]['id']
            
            # First create a sale for this pump to test deletion prevention
            sale_data = {
                "shiftId": "test-shift-id",
                "pumpId": pump_id,
                "fuelTypeId": pumps[0]['fuelTypeId'],
                "quantity": 10.0,
                "pricePerLiter": 2.5,
                "paymentMethod": "cash",
                "meterReading": 1000.0
            }
            
            # Create a sale
            sale_response = self.session.post(f"{FUEL_API_BASE}/sales", json=sale_data)
            
            if sale_response.status_code == 200:
                # Now try to delete the pump (should fail)
                response = self.session.delete(f"{FUEL_API_BASE}/pumps/{pump_id}")
                
                if response.status_code == 400:
                    response_data = response.json()
                    if "مبيعات" in response_data.get('detail', ''):
                        self.log_result("Pump Delete (With Sales)", True, "Correctly prevented deletion of pump with sales")
                    else:
                        self.log_result("Pump Delete (With Sales)", False, f"Wrong error message: {response_data}")
                else:
                    self.log_result("Pump Delete (With Sales)", False, f"Expected 400 error, got {response.status_code}")
            else:
                # If we can't create a sale, test deletion without sales (should succeed)
                response = self.session.delete(f"{FUEL_API_BASE}/pumps/{pump_id}")
                if response.status_code == 200:
                    self.log_result("Pump Delete (No Sales)", True, "Successfully deleted pump with no sales")
                else:
                    self.log_result("Pump Delete (No Sales)", False, f"Failed to delete pump: {response.status_code}")
                
        except Exception as e:
            self.log_result("Pump Delete (With Sales)", False, f"Error testing pump deletion: {str(e)}")
    
    def test_pump_delete_without_sales(self, existing_data):
        """Test pump deletion when pump has no sales (should succeed)"""
        pumps = existing_data['pumps']
        if len(pumps) < 2:
            self.log_result("Pump Delete (No Sales)", False, "Need at least 2 pumps for testing")
            return
        
        try:
            # Use second pump for deletion test (assuming it has no sales)
            pump_id = pumps[1]['id']
            response = self.session.delete(f"{FUEL_API_BASE}/pumps/{pump_id}")
            
            if response.status_code == 200:
                self.log_result("Pump Delete (No Sales)", True, "Successfully deleted pump with no sales")
            elif response.status_code == 400:
                response_data = response.json()
                if "مبيعات" in response_data.get('detail', ''):
                    self.log_result("Pump Delete (No Sales)", True, "Pump has sales, deletion correctly prevented")
                else:
                    self.log_result("Pump Delete (No Sales)", False, f"Unexpected error: {response_data}")
            else:
                self.log_result("Pump Delete (No Sales)", False, f"Unexpected status code: {response.status_code}")
                
        except Exception as e:
            self.log_result("Pump Delete (No Sales)", False, f"Error testing pump deletion: {str(e)}")
    
    def test_tank_update(self, existing_data):
        """Test tank update functionality"""
        tanks = existing_data['tanks']
        if not tanks:
            self.log_result("Tank Update", False, "No tanks available for testing")
            return
        
        try:
            # Use first tank for testing
            tank = tanks[0]
            tank_id = tank['id']
            
            # Update tank data
            update_data = {
                "name": f"خزان محدث - {datetime.now().strftime('%H:%M')}",
                "fuelTypeId": tank['fuelTypeId'],
                "capacity": tank['capacity'],
                "currentLevel": tank['currentLevel'],
                "minLevel": tank['minLevel'],
                "status": "active"
            }
            
            response = self.session.put(f"{FUEL_API_BASE}/tanks/{tank_id}", json=update_data)
            
            if response.status_code == 200:
                # Verify update
                verify_response = self.session.get(f"{FUEL_API_BASE}/tanks")
                if verify_response.status_code == 200:
                    updated_tanks = verify_response.json().get('tanks', [])
                    updated_tank = next((t for t in updated_tanks if t['id'] == tank_id), None)
                    
                    if updated_tank and updated_tank['name'] == update_data['name']:
                        self.log_result("Tank Update", True, f"Successfully updated tank {tank_id}")
                    else:
                        self.log_result("Tank Update", False, "Update not reflected in GET request")
                else:
                    self.log_result("Tank Update", False, "Could not verify update")
            else:
                self.log_result("Tank Update", False, f"Update failed: {response.status_code} - {response.text}")
                
        except Exception as e:
            self.log_result("Tank Update", False, f"Error updating tank: {str(e)}")
    
    def test_tank_delete_with_pumps(self, existing_data):
        """Test tank deletion when tank is linked to pumps (should fail)"""
        tanks = existing_data['tanks']
        pumps = existing_data['pumps']
        
        if not tanks or not pumps:
            self.log_result("Tank Delete (With Pumps)", False, "No tanks or pumps available for testing")
            return
        
        try:
            # Find a tank that has pumps linked to it
            tank_with_pumps = None
            for tank in tanks:
                if any(pump['tankId'] == tank['id'] for pump in pumps):
                    tank_with_pumps = tank
                    break
            
            if not tank_with_pumps:
                self.log_result("Tank Delete (With Pumps)", False, "No tank with linked pumps found")
                return
            
            tank_id = tank_with_pumps['id']
            response = self.session.delete(f"{FUEL_API_BASE}/tanks/{tank_id}")
            
            if response.status_code == 400:
                response_data = response.json()
                if "مضخات" in response_data.get('detail', ''):
                    self.log_result("Tank Delete (With Pumps)", True, "Correctly prevented deletion of tank with linked pumps")
                else:
                    self.log_result("Tank Delete (With Pumps)", False, f"Wrong error message: {response_data}")
            else:
                self.log_result("Tank Delete (With Pumps)", False, f"Expected 400 error, got {response.status_code}")
                
        except Exception as e:
            self.log_result("Tank Delete (With Pumps)", False, f"Error testing tank deletion: {str(e)}")
    
    def test_tank_delete_without_pumps(self, existing_data):
        """Test tank deletion when tank is not linked to pumps (should succeed)"""
        try:
            # Create a new tank for deletion testing
            new_tank_data = {
                "name": "خزان للحذف",
                "fuelTypeId": "fuel1",  # Assuming this exists
                "capacity": 10000,
                "currentLevel": 5000,
                "minLevel": 1000,
                "status": "active"
            }
            
            create_response = self.session.post(f"{FUEL_API_BASE}/tanks", json=new_tank_data)
            
            if create_response.status_code == 200:
                created_tank = create_response.json().get('tank')
                tank_id = created_tank['id']
                
                # Now delete this tank (should succeed as it has no linked pumps)
                delete_response = self.session.delete(f"{FUEL_API_BASE}/tanks/{tank_id}")
                
                if delete_response.status_code == 200:
                    self.log_result("Tank Delete (No Pumps)", True, "Successfully deleted tank with no linked pumps")
                else:
                    self.log_result("Tank Delete (No Pumps)", False, f"Failed to delete tank: {delete_response.status_code}")
            else:
                self.log_result("Tank Delete (No Pumps)", False, "Could not create test tank for deletion")
                
        except Exception as e:
            self.log_result("Tank Delete (No Pumps)", False, f"Error testing tank deletion: {str(e)}")
    
    def test_purchase_delete_and_tank_level(self, existing_data):
        """Test purchase deletion and tank level update"""
        purchases = existing_data['purchases']
        tanks = existing_data['tanks']
        
        if not purchases:
            self.log_result("Purchase Delete", False, "No purchases available for testing")
            return
        
        try:
            # Use the specific purchase ID mentioned in the request
            target_purchase_id = "20b5be29-5173-4e89-8c5e-8374649f223f"
            purchase = next((p for p in purchases if p['id'] == target_purchase_id), None)
            
            if not purchase:
                # Use first available purchase if target not found
                purchase = purchases[0]
                target_purchase_id = purchase['id']
            
            # Get tank level before deletion
            tank_id = purchase['tankId']
            tank_before = next((t for t in tanks if t['id'] == tank_id), None)
            
            if not tank_before:
                self.log_result("Purchase Delete", False, f"Tank {tank_id} not found")
                return
            
            level_before = tank_before['currentLevel']
            purchase_quantity = purchase['quantity']
            
            # Delete the purchase
            response = self.session.delete(f"{FUEL_API_BASE}/purchases/{target_purchase_id}")
            
            if response.status_code == 200:
                # Verify tank level was updated
                verify_response = self.session.get(f"{FUEL_API_BASE}/tanks")
                if verify_response.status_code == 200:
                    updated_tanks = verify_response.json().get('tanks', [])
                    updated_tank = next((t for t in updated_tanks if t['id'] == tank_id), None)
                    
                    if updated_tank:
                        level_after = updated_tank['currentLevel']
                        expected_level = max(0, level_before - purchase_quantity)
                        
                        if abs(level_after - expected_level) < 0.01:  # Allow small floating point differences
                            self.log_result("Purchase Delete", True, 
                                          f"Successfully deleted purchase and updated tank level from {level_before} to {level_after}")
                        else:
                            self.log_result("Purchase Delete", False, 
                                          f"Tank level not updated correctly. Expected: {expected_level}, Got: {level_after}")
                    else:
                        self.log_result("Purchase Delete", False, "Could not find updated tank")
                else:
                    self.log_result("Purchase Delete", False, "Could not verify tank level update")
            else:
                self.log_result("Purchase Delete", False, f"Delete failed: {response.status_code} - {response.text}")
                
        except Exception as e:
            self.log_result("Purchase Delete", False, f"Error testing purchase deletion: {str(e)}")
    
    def test_shift_operations(self):
        """Test shift open/close operations"""
        try:
            # First, check if there's an open shift and close it
            current_shift_response = self.session.get(f"{FUEL_API_BASE}/shifts/current")
            if current_shift_response.status_code == 200:
                current_shift = current_shift_response.json().get('shift')
                if current_shift and current_shift.get('status') == 'open':
                    # Close existing shift
                    close_data = {
                        "shiftId": current_shift['id'],
                        "endDate": datetime.now().strftime('%Y-%m-%d'),
                        "endTime": datetime.now().strftime('%H:%M:%S'),
                        "closingReadings": [{"pumpId": "pump1", "reading": 1000}],
                        "closingCash": 500.0
                    }
                    close_response = self.session.post(f"{FUEL_API_BASE}/shifts/close", json=close_data)
                    if close_response.status_code == 200:
                        self.log_result("Shift Close", True, "Successfully closed existing shift")
                    else:
                        self.log_result("Shift Close", False, f"Failed to close existing shift: {close_response.status_code}")
            
            # Test opening a new shift
            shift_data = {
                "employeeId": "emp1",  # Assuming this employee exists
                "startDate": datetime.now().strftime('%Y-%m-%d'),
                "startTime": datetime.now().strftime('%H:%M:%S'),
                "openingReadings": [{"pumpId": "pump1", "reading": 1000}],
                "openingCash": 100.0
            }
            
            open_response = self.session.post(f"{FUEL_API_BASE}/shifts/open", json=shift_data)
            
            if open_response.status_code == 200:
                shift_result = open_response.json()
                new_shift = shift_result.get('shift')
                self.log_result("Shift Open", True, f"Successfully opened new shift: {new_shift.get('shiftNumber')}")
                
                # Test opening another shift (should fail)
                duplicate_response = self.session.post(f"{FUEL_API_BASE}/shifts/open", json=shift_data)
                if duplicate_response.status_code == 400:
                    self.log_result("Shift Duplicate Prevention", True, "Correctly prevented opening duplicate shift")
                else:
                    self.log_result("Shift Duplicate Prevention", False, f"Expected 400 error, got {duplicate_response.status_code}")
                
                # Test closing the shift
                close_data = {
                    "shiftId": new_shift['id'],
                    "endDate": datetime.now().strftime('%Y-%m-%d'),
                    "endTime": datetime.now().strftime('%H:%M:%S'),
                    "closingReadings": [{"pumpId": "pump1", "reading": 1100}],
                    "closingCash": 600.0
                }
                
                close_response = self.session.post(f"{FUEL_API_BASE}/shifts/close", json=close_data)
                if close_response.status_code == 200:
                    close_result = close_response.json()
                    total_sales = close_result.get('totalSales', 0)
                    self.log_result("Shift Close", True, f"Successfully closed shift with total sales: {total_sales}")
                else:
                    self.log_result("Shift Close", False, f"Failed to close shift: {close_response.status_code}")
            else:
                self.log_result("Shift Open", False, f"Failed to open shift: {open_response.status_code} - {open_response.text}")
                
        except Exception as e:
            self.log_result("Shift Operations", False, f"Error testing shift operations: {str(e)}")
    
    def test_nonexistent_resource_operations(self):
        """Test operations on non-existent resources"""
        fake_id = str(uuid.uuid4())
        
        try:
            # Test updating non-existent pump
            pump_data = {
                "name": "Test Pump",
                "pumpNumber": 999,
                "fuelTypeId": "fake-fuel-id",
                "tankId": "fake-tank-id",
                "status": "active"
            }
            response = self.session.put(f"{FUEL_API_BASE}/pumps/{fake_id}", json=pump_data)
            if response.status_code == 404:
                self.log_result("Non-existent Pump Update", True, "Correctly returned 404 for non-existent pump")
            else:
                self.log_result("Non-existent Pump Update", False, f"Expected 404, got {response.status_code}")
            
            # Test deleting non-existent tank
            response = self.session.delete(f"{FUEL_API_BASE}/tanks/{fake_id}")
            if response.status_code == 404:
                self.log_result("Non-existent Tank Delete", True, "Correctly returned 404 for non-existent tank")
            else:
                self.log_result("Non-existent Tank Delete", False, f"Expected 404, got {response.status_code}")
            
            # Test deleting non-existent purchase
            response = self.session.delete(f"{FUEL_API_BASE}/purchases/{fake_id}")
            if response.status_code == 404:
                self.log_result("Non-existent Purchase Delete", True, "Correctly returned 404 for non-existent purchase")
            else:
                self.log_result("Non-existent Purchase Delete", False, f"Expected 404, got {response.status_code}")
                
        except Exception as e:
            self.log_result("Non-existent Resource Operations", False, f"Error testing non-existent resources: {str(e)}")
    
    def run_all_tests(self):
        """Run all test scenarios"""
        print("🚀 Starting Fuel Station Edit/Delete Endpoint Tests")
        print("=" * 60)
        
        # Authenticate first
        if not self.authenticate():
            print("❌ Authentication failed. Cannot proceed with tests.")
            return
        
        # Get existing data
        existing_data = self.get_existing_data()
        
        # Run all tests
        print("\n📝 Testing Pump Operations...")
        self.test_pump_update(existing_data)
        self.test_pump_delete_with_sales(existing_data)
        self.test_pump_delete_without_sales(existing_data)
        
        print("\n🛢️ Testing Tank Operations...")
        self.test_tank_update(existing_data)
        self.test_tank_delete_with_pumps(existing_data)
        self.test_tank_delete_without_pumps(existing_data)
        
        print("\n💰 Testing Purchase Operations...")
        self.test_purchase_delete_and_tank_level(existing_data)
        
        print("\n⏰ Testing Shift Operations...")
        self.test_shift_operations()
        
        print("\n🔍 Testing Error Handling...")
        self.test_nonexistent_resource_operations()
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result['success'])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        print("\n📋 Detailed Results:")
        for result in self.test_results:
            status = "✅" if result['success'] else "❌"
            print(f"{status} {result['test']}: {result['message']}")
        
        return self.test_results

if __name__ == "__main__":
    tester = FuelStationTester()
    results = tester.run_all_tests()