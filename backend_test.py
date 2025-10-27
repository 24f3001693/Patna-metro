#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Patna Metro Application
Tests all backend endpoints with real data scenarios
"""

import requests
import json
import sys
from typing import Dict, List, Any

# Backend URL from environment
BACKEND_URL = "https://metromate-patna.preview.emergentagent.com/api"

class PatnaMetroAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.test_results = []
        self.failed_tests = []
        
    def log_test(self, test_name: str, success: bool, details: str = ""):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "details": details
        }
        self.test_results.append(result)
        if not success:
            self.failed_tests.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"    Details: {details}")
    
    def make_request(self, method: str, endpoint: str, data: Dict = None) -> tuple:
        """Make HTTP request and return response and success status"""
        try:
            url = f"{self.base_url}{endpoint}"
            if method.upper() == "GET":
                response = requests.get(url, timeout=10)
            elif method.upper() == "POST":
                response = requests.post(url, json=data, timeout=10)
            else:
                return None, False, f"Unsupported method: {method}"
            
            return response, True, ""
        except requests.exceptions.RequestException as e:
            return None, False, str(e)
    
    def test_stations_api(self):
        """Test all station-related endpoints"""
        print("\n=== TESTING STATION APIs ===")
        
        # Test 1: Get all stations
        response, success, error = self.make_request("GET", "/stations")
        if not success:
            self.log_test("GET /api/stations", False, f"Request failed: {error}")
            return
        
        if response.status_code != 200:
            self.log_test("GET /api/stations", False, f"HTTP {response.status_code}: {response.text}")
            return
        
        try:
            stations = response.json()
            if len(stations) == 26:
                blue_stations = [s for s in stations if s.get('line') == 'blue']
                red_stations = [s for s in stations if s.get('line') == 'red']
                self.log_test("GET /api/stations", True, f"Found {len(stations)} stations (Blue: {len(blue_stations)}, Red: {len(red_stations)})")
            else:
                self.log_test("GET /api/stations", False, f"Expected 26 stations, got {len(stations)}")
        except Exception as e:
            self.log_test("GET /api/stations", False, f"JSON parsing error: {str(e)}")
            return
        
        # Test 2: Get specific stations
        test_stations = ["BL01", "BL03", "RL01", "RL14"]
        for station_id in test_stations:
            response, success, error = self.make_request("GET", f"/stations/{station_id}")
            if success and response.status_code == 200:
                try:
                    station = response.json()
                    self.log_test(f"GET /api/stations/{station_id}", True, f"Station: {station.get('name', 'Unknown')}")
                except:
                    self.log_test(f"GET /api/stations/{station_id}", False, "Invalid JSON response")
            else:
                self.log_test(f"GET /api/stations/{station_id}", False, f"HTTP {response.status_code if response else 'No response'}")
        
        # Test 3: Get Blue Line stations
        response, success, error = self.make_request("GET", "/stations/line/blue")
        if success and response.status_code == 200:
            try:
                blue_stations = response.json()
                self.log_test("GET /api/stations/line/blue", True, f"Found {len(blue_stations)} Blue Line stations")
            except:
                self.log_test("GET /api/stations/line/blue", False, "Invalid JSON response")
        else:
            self.log_test("GET /api/stations/line/blue", False, f"HTTP {response.status_code if response else 'No response'}")
        
        # Test 4: Get Red Line stations
        response, success, error = self.make_request("GET", "/stations/line/red")
        if success and response.status_code == 200:
            try:
                red_stations = response.json()
                self.log_test("GET /api/stations/line/red", True, f"Found {len(red_stations)} Red Line stations")
            except:
                self.log_test("GET /api/stations/line/red", False, "Invalid JSON response")
        else:
            self.log_test("GET /api/stations/line/red", False, f"HTTP {response.status_code if response else 'No response'}")
    
    def test_route_calculation(self):
        """Test route calculation API"""
        print("\n=== TESTING ROUTE CALCULATION API ===")
        
        # Test 1: Same-line route (BL01 to BL03)
        route_data = {"source_id": "BL01", "destination_id": "BL03"}
        response, success, error = self.make_request("POST", "/route", route_data)
        if success and response.status_code == 200:
            try:
                route = response.json()
                stations_count = len(route.get('stations', []))
                interchanges = route.get('interchanges', [])
                self.log_test("POST /api/route (same-line BL01→BL03)", True, 
                            f"{stations_count} stations, {len(interchanges)} interchanges, ₹{route.get('fare', 0)}")
            except Exception as e:
                self.log_test("POST /api/route (same-line BL01→BL03)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/route (same-line BL01→BL03)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 2: Different-line route (BL01 to RL14)
        route_data = {"source_id": "BL01", "destination_id": "RL14"}
        response, success, error = self.make_request("POST", "/route", route_data)
        if success and response.status_code == 200:
            try:
                route = response.json()
                stations_count = len(route.get('stations', []))
                interchanges = route.get('interchanges', [])
                interchange_info = f"via {interchanges[0]['station']}" if interchanges else "no interchange"
                self.log_test("POST /api/route (inter-line BL01→RL14)", True, 
                            f"{stations_count} stations, {interchange_info}, ₹{route.get('fare', 0)}")
            except Exception as e:
                self.log_test("POST /api/route (inter-line BL01→RL14)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/route (inter-line BL01→RL14)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 3: Long route (BL01 to BL12)
        route_data = {"source_id": "BL01", "destination_id": "BL12"}
        response, success, error = self.make_request("POST", "/route", route_data)
        if success and response.status_code == 200:
            try:
                route = response.json()
                distance = route.get('distance_km', 0)
                fare = route.get('fare', 0)
                self.log_test("POST /api/route (long BL01→BL12)", True, 
                            f"{distance}km, ₹{fare}, {route.get('travel_time_minutes', 0)} min")
            except Exception as e:
                self.log_test("POST /api/route (long BL01→BL12)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/route (long BL01→BL12)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 4: Error case - same source and destination
        route_data = {"source_id": "BL01", "destination_id": "BL01"}
        response, success, error = self.make_request("POST", "/route", route_data)
        if success and response.status_code == 400:
            self.log_test("POST /api/route (same source/dest error)", True, "Correctly returned 400 error")
        else:
            self.log_test("POST /api/route (same source/dest error)", False, 
                         f"Expected 400 error, got {response.status_code if response else 'No response'}")
    
    def test_fare_calculation(self):
        """Test fare calculation API"""
        print("\n=== TESTING FARE CALCULATION API ===")
        
        # Test 1: Normal user short distance (BL01 to BL03)
        fare_data = {"source_id": "BL01", "destination_id": "BL03", "user_type": "normal"}
        response, success, error = self.make_request("POST", "/fare", fare_data)
        if success and response.status_code == 200:
            try:
                fare = response.json()
                self.log_test("POST /api/fare (normal BL01→BL03)", True, 
                            f"₹{fare.get('total', 0)} (base: ₹{fare.get('base_fare', 0)}, tax: ₹{fare.get('tax', 0)})")
            except Exception as e:
                self.log_test("POST /api/fare (normal BL01→BL03)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/fare (normal BL01→BL03)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 2: Normal user long distance (BL01 to BL12)
        fare_data = {"source_id": "BL01", "destination_id": "BL12", "user_type": "normal"}
        response, success, error = self.make_request("POST", "/fare", fare_data)
        if success and response.status_code == 200:
            try:
                fare = response.json()
                self.log_test("POST /api/fare (normal BL01→BL12)", True, 
                            f"₹{fare.get('total', 0)} (distance: {fare.get('distance_km', 0)}km)")
            except Exception as e:
                self.log_test("POST /api/fare (normal BL01→BL12)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/fare (normal BL01→BL12)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 3: Student discount (BL01 to BL12)
        fare_data = {"source_id": "BL01", "destination_id": "BL12", "user_type": "student"}
        response, success, error = self.make_request("POST", "/fare", fare_data)
        if success and response.status_code == 200:
            try:
                fare = response.json()
                self.log_test("POST /api/fare (student BL01→BL12)", True, 
                            f"₹{fare.get('total', 0)} with 20% student discount")
            except Exception as e:
                self.log_test("POST /api/fare (student BL01→BL12)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/fare (student BL01→BL12)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 4: Smart card discount (BL01 to BL12)
        fare_data = {"source_id": "BL01", "destination_id": "BL12", "user_type": "smart_card"}
        response, success, error = self.make_request("POST", "/fare", fare_data)
        if success and response.status_code == 200:
            try:
                fare = response.json()
                self.log_test("POST /api/fare (smart_card BL01→BL12)", True, 
                            f"₹{fare.get('total', 0)} with 10% smart card discount")
            except Exception as e:
                self.log_test("POST /api/fare (smart_card BL01→BL12)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/fare (smart_card BL01→BL12)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
    
    def test_nearby_stations(self):
        """Test nearby stations API"""
        print("\n=== TESTING NEARBY STATIONS API ===")
        
        # Test 1: Near ISBT coordinates
        nearby_data = {"latitude": 25.5941, "longitude": 85.1376, "limit": 5}
        response, success, error = self.make_request("POST", "/nearby", nearby_data)
        if success and response.status_code == 200:
            try:
                stations = response.json()
                if stations:
                    nearest = stations[0]
                    self.log_test("POST /api/nearby (ISBT area)", True, 
                                f"Nearest: {nearest.get('name', 'Unknown')} ({nearest.get('distance_km', 0)}km)")
                else:
                    self.log_test("POST /api/nearby (ISBT area)", False, "No stations returned")
            except Exception as e:
                self.log_test("POST /api/nearby (ISBT area)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/nearby (ISBT area)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 2: Near Patna Junction coordinates
        nearby_data = {"latitude": 25.6093, "longitude": 85.1376, "limit": 3}
        response, success, error = self.make_request("POST", "/nearby", nearby_data)
        if success and response.status_code == 200:
            try:
                stations = response.json()
                if stations:
                    nearest = stations[0]
                    self.log_test("POST /api/nearby (Patna Junction area)", True, 
                                f"Nearest: {nearest.get('name', 'Unknown')} ({nearest.get('distance_km', 0)}km)")
                    
                    # Verify sorting by distance
                    distances = [s.get('distance_km', float('inf')) for s in stations]
                    is_sorted = all(distances[i] <= distances[i+1] for i in range(len(distances)-1))
                    self.log_test("Nearby stations distance sorting", is_sorted, 
                                f"Distances: {distances}")
                else:
                    self.log_test("POST /api/nearby (Patna Junction area)", False, "No stations returned")
            except Exception as e:
                self.log_test("POST /api/nearby (Patna Junction area)", False, f"JSON error: {str(e)}")
        else:
            self.log_test("POST /api/nearby (Patna Junction area)", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
    
    def test_timings_and_emergency(self):
        """Test timings and emergency endpoints"""
        print("\n=== TESTING TIMINGS & EMERGENCY APIs ===")
        
        # Test 1: Get operating timings
        response, success, error = self.make_request("GET", "/timings")
        if success and response.status_code == 200:
            try:
                timings = response.json()
                operating_hours = timings.get('operating_hours', {})
                start_time = operating_hours.get('start', '')
                end_time = operating_hours.get('end', '')
                frequency = timings.get('frequency', '')
                self.log_test("GET /api/timings", True, 
                            f"{start_time} to {end_time}, {frequency}")
            except Exception as e:
                self.log_test("GET /api/timings", False, f"JSON error: {str(e)}")
        else:
            self.log_test("GET /api/timings", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
        
        # Test 2: Get emergency contacts
        response, success, error = self.make_request("GET", "/emergency")
        if success and response.status_code == 200:
            try:
                emergency = response.json()
                contacts = list(emergency.keys())
                self.log_test("GET /api/emergency", True, 
                            f"Available contacts: {', '.join(contacts)}")
            except Exception as e:
                self.log_test("GET /api/emergency", False, f"JSON error: {str(e)}")
        else:
            self.log_test("GET /api/emergency", False, 
                         f"HTTP {response.status_code if response else 'No response'}: {error}")
    
    def run_all_tests(self):
        """Run all API tests"""
        print(f"🚇 Starting Patna Metro Backend API Tests")
        print(f"🌐 Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Test all API endpoints
        self.test_stations_api()
        self.test_route_calculation()
        self.test_fare_calculation()
        self.test_nearby_stations()
        self.test_timings_and_emergency()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = total_tests - len(self.failed_tests)
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests}")
        print(f"Failed: {len(self.failed_tests)}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in self.failed_tests:
                print(f"  • {test['test']}: {test['details']}")
        
        return len(self.failed_tests) == 0

if __name__ == "__main__":
    tester = PatnaMetroAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)