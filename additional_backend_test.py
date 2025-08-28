import requests
import json

def test_additional_scenarios():
    """Test additional scenarios for the minimal submission flow"""
    base_url = "https://solar-quote-template.preview.emergentagent.com"
    api_url = f"{base_url}/api"
    
    print("🚀 Testing Additional Scenarios for Minimal Submission Flow")
    print("=" * 60)
    
    # Test 1: Different address
    print("\n1️⃣ Testing with different address...")
    test_data = {
        "name": "John Smith",
        "address": "10 Downing Street, London SW1A 2AA",
        "property_type": "residential",
        "prospect_slug": "solar-partner"
    }
    
    response = requests.post(f"{api_url}/submissions", json=test_data, timeout=30)
    print(f"   Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        submission_id = data['submission_id']
        print(f"   ✅ Created submission: {submission_id}")
        
        # Test quote generation
        quote_response = requests.get(f"{api_url}/quotes/{submission_id}", timeout=30)
        if quote_response.status_code == 200:
            quote_data = quote_response.json()
            print(f"   ✅ Quote generated successfully")
            print(f"      - Satellite URL contains maps.googleapis.com: {'maps.googleapis.com' in quote_data.get('satellite_view_url', '')}")
            print(f"      - Street URL contains maps.googleapis.com: {'maps.googleapis.com' in quote_data.get('street_view_url', '')}")
            print(f"      - Current monthly bill: {quote_data.get('current_monthly_bill')}")
            print(f"      - Monthly savings: {quote_data.get('monthly_savings')}")
        else:
            print(f"   ❌ Quote generation failed: {quote_response.status_code}")
    else:
        print(f"   ❌ Submission creation failed: {response.status_code}")
    
    # Test 2: Missing optional fields
    print("\n2️⃣ Testing with minimal required fields only...")
    test_data = {
        "name": "Jane Doe",
        "address": "123 Main Street, Anytown, AT 12345"
        # No property_type or prospect_slug - should use defaults
    }
    
    response = requests.post(f"{api_url}/submissions", json=test_data, timeout=30)
    print(f"   Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        submission_id = data['submission_id']
        print(f"   ✅ Created submission with defaults: {submission_id}")
        
        # Check submission details
        sub_response = requests.get(f"{api_url}/submissions/{submission_id}", timeout=30)
        if sub_response.status_code == 200:
            sub_data = sub_response.json()
            print(f"   ✅ Submission details:")
            print(f"      - Property type: {sub_data.get('property_type')} (should be 'residential')")
            print(f"      - Prospect slug: {sub_data.get('prospect_slug')} (should be 'solar-partner')")
        else:
            print(f"   ❌ Submission retrieval failed: {sub_response.status_code}")
    else:
        print(f"   ❌ Submission creation failed: {response.status_code}")
    
    print("\n" + "=" * 60)
    print("🎉 Additional testing completed!")

if __name__ == "__main__":
    test_additional_scenarios()