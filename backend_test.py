import requests
import sys
import json
from datetime import datetime

class SolarQuoteAPITester:
    def __init__(self, base_url="https://solar-quote-template.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_submission_id = "e1534635-7a29-48e3-912f-f6301e6accaa"  # Seeded test data from test_supabase.py

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            print(f"   Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test(
            "API Root",
            "GET",
            "",
            200
        )

    def test_create_submission(self):
        """Test creating a new submission"""
        test_data = {
            "name": "Test User",
            "email": "test@example.com",
            "address": "123 Test Street, Test City, TC 12345",
            "phone": "555-123-4567",
            "monthly_bill": 150.50,
            "roof_size": 2000,
            "property_type": "residential"
        }
        
        success, response = self.run_test(
            "Create Submission",
            "POST",
            "submissions",
            200,
            data=test_data
        )
        
        if success and 'submission_id' in response:
            self.new_submission_id = response['submission_id']
            print(f"   Created submission ID: {self.new_submission_id}")
            return True, response
        return False, {}

    def test_get_submission(self, submission_id=None):
        """Test getting a submission by ID"""
        test_id = submission_id or self.test_submission_id
        return self.run_test(
            f"Get Submission ({test_id[:8]}...)",
            "GET",
            f"submissions/{test_id}",
            200
        )

    def test_check_quote_status(self, submission_id=None):
        """Test checking quote status"""
        test_id = submission_id or self.test_submission_id
        return self.run_test(
            f"Check Quote Status ({test_id[:8]}...)",
            "GET",
            f"quotes/check/{test_id}",
            200
        )

    def test_get_quote(self, submission_id=None):
        """Test getting a quote by submission ID"""
        test_id = submission_id or self.test_submission_id
        return self.run_test(
            f"Get Quote ({test_id[:8]}...)",
            "GET",
            f"quotes/{test_id}",
            200
        )

    def test_invalid_endpoints(self):
        """Test error handling for invalid endpoints"""
        print("\n🔍 Testing Error Handling...")
        
        # Test non-existent submission
        self.run_test(
            "Non-existent Submission",
            "GET",
            "submissions/invalid-id",
            404
        )
        
        # Test non-existent quote
        self.run_test(
            "Non-existent Quote",
            "GET",
            "quotes/invalid-id",
            404
        )
        
        # Test invalid submission data
        invalid_data = {
            "name": "",  # Empty required field
            "email": "invalid-email",  # Invalid email
            "monthly_bill": -100  # Invalid negative value
        }
        
        self.run_test(
            "Invalid Submission Data",
            "POST",
            "submissions",
            422  # Validation error
        )

def test_minimal_submission_flow():
    """Test the new minimal submission flow as specified in review request"""
    print("🚀 Testing New Minimal Submission Flow")
    print("=" * 60)
    
    tester = SolarQuoteAPITester()
    
    # Step 1: POST /api/submissions with minimal data (as per review request)
    print("\n1️⃣ Testing Minimal Submission Creation...")
    test_data = {
        "name": "Form Check",
        "address": "1600 Amphitheatre Parkway, Mountain View, CA",
        "property_type": "residential",
        "prospect_slug": "solar-partner"
    }
    
    success, response = tester.run_test(
        "Create Minimal Submission",
        "POST",
        "submissions",
        200,
        data=test_data
    )
    
    if not success or 'submission_id' not in response:
        print("❌ Minimal submission creation failed. Stopping tests.")
        return 1
    
    submission_id = response['submission_id']
    print(f"   ✅ Created submission ID: {submission_id}")
    
    # Step 2: GET /api/quotes/check/{submission_id} should return quote_exists: true
    print("\n2️⃣ Testing Quote Status Check...")
    success, response = tester.run_test(
        f"Check Quote Status ({submission_id[:8]}...)",
        "GET",
        f"quotes/check/{submission_id}",
        200
    )
    
    if not success:
        print("❌ Quote status check failed. Stopping tests.")
        return 1
    
    if response.get('quote_exists') != True:
        print(f"❌ Expected quote_exists: true, got: {response.get('quote_exists')}")
        return 1
    print("   ✅ Quote exists confirmed: true")
    
    # Step 3: GET /api/quotes/{submission_id} should return quote with specific fields
    print("\n3️⃣ Testing Quote Retrieval with Required Fields...")
    success, response = tester.run_test(
        f"Get Quote ({submission_id[:8]}...)",
        "GET",
        f"quotes/{submission_id}",
        200
    )
    
    if not success:
        print("❌ Quote retrieval failed. Stopping tests.")
        return 1
    
    print(f"   ✅ Quote Response: {json.dumps(response, indent=2)}")
    
    # Verify specific required fields and values
    validation_errors = []
    
    # Check satellite_view_url contains 'maps.googleapis.com'
    if 'satellite_view_url' not in response:
        validation_errors.append("Missing satellite_view_url")
    elif 'maps.googleapis.com' not in response['satellite_view_url']:
        validation_errors.append(f"satellite_view_url doesn't contain 'maps.googleapis.com': {response['satellite_view_url']}")
    
    # Check street_view_url contains 'maps.googleapis.com'
    if 'street_view_url' not in response:
        validation_errors.append("Missing street_view_url")
    elif 'maps.googleapis.com' not in response['street_view_url']:
        validation_errors.append(f"street_view_url doesn't contain 'maps.googleapis.com': {response['street_view_url']}")
    
    # Check current_monthly_bill = 130
    if response.get('current_monthly_bill') != 130:
        validation_errors.append(f"Expected current_monthly_bill=130, got: {response.get('current_monthly_bill')}")
    
    # Check estimated_monthly_bill = 32.5
    if response.get('estimated_monthly_bill') != 32.5:
        validation_errors.append(f"Expected estimated_monthly_bill=32.5, got: {response.get('estimated_monthly_bill')}")
    
    # Check monthly_savings ≈ 97.5
    monthly_savings = response.get('monthly_savings')
    if monthly_savings is None or abs(monthly_savings - 97.5) > 0.1:
        validation_errors.append(f"Expected monthly_savings≈97.5, got: {monthly_savings}")
    
    # Check annual_savings = 1170
    if response.get('annual_savings') != 1170:
        validation_errors.append(f"Expected annual_savings=1170, got: {response.get('annual_savings')}")
    
    if validation_errors:
        print("❌ Quote validation failed:")
        for error in validation_errors:
            print(f"   - {error}")
        return 1
    
    print("   ✅ All required quote fields validated successfully:")
    print(f"      - satellite_view_url: {response['satellite_view_url'][:50]}...")
    print(f"      - street_view_url: {response['street_view_url'][:50]}...")
    print(f"      - current_monthly_bill: {response['current_monthly_bill']}")
    print(f"      - estimated_monthly_bill: {response['estimated_monthly_bill']}")
    print(f"      - monthly_savings: {response['monthly_savings']}")
    print(f"      - annual_savings: {response['annual_savings']}")
    
    # Step 4: GET /api/submissions/{submission_id} should return minimal fields
    print("\n4️⃣ Testing Submission Retrieval with Minimal Fields...")
    success, response = tester.run_test(
        f"Get Submission ({submission_id[:8]}...)",
        "GET",
        f"submissions/{submission_id}",
        200
    )
    
    if not success:
        print("❌ Submission retrieval failed. Stopping tests.")
        return 1
    
    # Verify minimal fields are present
    expected_fields = ['name', 'address', 'property_type']
    missing_fields = []
    for field in expected_fields:
        if field not in response:
            missing_fields.append(field)
    
    if missing_fields:
        print(f"❌ Missing required submission fields: {missing_fields}")
        return 1
    
    print("   ✅ All required submission fields present:")
    print(f"      - name: {response['name']}")
    print(f"      - address: {response['address']}")
    print(f"      - property_type: {response['property_type']}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 New Minimal Submission Flow Test PASSED!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

def test_end_to_end_flow():
    """Test the specific end-to-end flow with seeded test data"""
    print("🚀 Testing End-to-End Flow with Seeded Test Data")
    print("=" * 60)
    
    tester = SolarQuoteAPITester()
    seeded_id = "e1534635-7a29-48e3-912f-f6301e6accaa"
    
    print(f"\n🔍 Testing with seeded submission ID: {seeded_id}")
    
    # Step 1: GET /api should return 200
    print("\n1️⃣ Testing API Root Endpoint...")
    success, response = tester.test_api_root()
    if not success:
        print("❌ API root endpoint failed. Stopping tests.")
        return 1
    print(f"   ✅ API Root Response: {json.dumps(response, indent=2)}")
    
    # Step 2: GET /api/submissions/{id} should return 200 with submission fields
    print("\n2️⃣ Testing Submission Retrieval...")
    success, response = tester.test_get_submission(seeded_id)
    if not success:
        print("❌ Submission retrieval failed. Stopping tests.")
        return 1
    print(f"   ✅ Submission Response: {json.dumps(response, indent=2)}")
    
    # Step 3: GET /api/quotes/check/{id} should return 200 with quote_exists: true
    print("\n3️⃣ Testing Quote Status Check...")
    success, response = tester.test_check_quote_status(seeded_id)
    if not success:
        print("❌ Quote status check failed. Stopping tests.")
        return 1
    print(f"   ✅ Quote Status Response: {json.dumps(response, indent=2)}")
    
    # Verify quote_exists is true
    if response.get('quote_exists') != True:
        print(f"❌ Expected quote_exists: true, got: {response.get('quote_exists')}")
        return 1
    print("   ✅ Quote exists confirmed: true")
    
    # Step 4: GET /api/quotes/{id} should return 200 with enriched fields
    print("\n4️⃣ Testing Quote Retrieval with Enriched Fields...")
    success, response = tester.test_get_quote(seeded_id)
    if not success:
        print("❌ Quote retrieval failed. Stopping tests.")
        return 1
    print(f"   ✅ Quote Response: {json.dumps(response, indent=2)}")
    
    # Verify required enriched fields are present
    required_fields = ['name', 'current_monthly_bill', 'estimated_monthly_bill', 
                      'monthly_savings', 'annual_savings', 'savings_percentage']
    missing_fields = []
    for field in required_fields:
        if field not in response:
            missing_fields.append(field)
    
    if missing_fields:
        print(f"❌ Missing required enriched fields: {missing_fields}")
        return 1
    
    print("   ✅ All required enriched fields present:")
    for field in required_fields:
        print(f"      - {field}: {response[field]}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 End-to-End Flow Test PASSED!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

def main():
    """Run the minimal submission flow test as specified in review request"""
    return test_minimal_submission_flow()

if __name__ == "__main__":
    sys.exit(main())