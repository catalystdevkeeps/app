import requests
import json
from datetime import datetime
import uuid

# Test webhook payload - exactly what your n8n workflow will receive
test_payload = {
    "id": str(uuid.uuid4()),
    "prospect_slug": "solar-partner", 
    "name": "Test User",
    "email": "test@example.com",
    "address": "123 Solar Street, Sunny City, CA 90210",
    "phone": "+1-555-123-4567",
    "roof_size": 2000.0,
    "monthly_bill": 250.0,
    "property_type": "residential",
    "created_at": datetime.now().isoformat(),
    "submission_id": str(uuid.uuid4())  # This is the key for linking back to quote
}

webhook_url = "https://elephant001.app.n8n.cloud/webhook-test/a329b442-b5ea-4104-b929-0917005b4339"

print("🧪 Testing webhook with sample payload...")
print(f"📤 Payload to be sent:")
print(json.dumps(test_payload, indent=2))
print(f"\n🔗 Webhook URL: {webhook_url}")

try:
    response = requests.post(webhook_url, json=test_payload, timeout=10)
    print(f"\n📊 Response:")
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
    
    if response.status_code == 200:
        print("✅ Webhook is working!")
    else:
        print("❌ Webhook issue - check n8n workflow status")
        
except Exception as e:
    print(f"❌ Error calling webhook: {e}")

print(f"\n📋 What your n8n workflow should do:")
print(f"1. Receive the payload above")
print(f"2. Calculate solar quote based on monthly_bill, roof_size, etc.")
print(f"3. Insert quote into Supabase quotes1 table with:")
print(f"   - submission_id: {test_payload['submission_id']} (IMPORTANT: Use this exact ID)")
print(f"   - system_size_kw: [calculated value]")
print(f"   - estimated_savings: [calculated value]")
print(f"   - payback_years: [calculated value]")
print(f"   - installation_cost: [optional calculated value]")
print(f"   - annual_savings: [optional calculated value]")