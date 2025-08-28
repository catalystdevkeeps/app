import os
from supabase import create_client, Client
from dotenv import load_dotenv
import uuid

# Load environment variables
load_dotenv()

# Supabase connection
supabase_url = os.environ['SUPABASE_URL']
supabase_key = os.environ['SUPABASE_KEY']
supabase: Client = create_client(supabase_url, supabase_key)

def test_and_create_data():
    """Test connection and create sample data"""
    
    try:
        print("🔗 Testing Supabase connection...")
        
        # Try to insert test submission - this will help us know if table exists
        test_submission_id = str(uuid.uuid4())
        
        print(f"📝 Creating test submission with ID: {test_submission_id}")
        
        test_submission = {
            'id': test_submission_id,
            'prospect_slug': 'solar-partner',
            'name': 'John Doe',
            'email': 'john.doe@example.com', 
            'address': '123 Solar Avenue, Sunnyville, CA 90210',
            'phone': '+1-555-123-4567',
            'monthly_bill': 180.50,
            'roof_size': 1800.0,
            'property_type': 'residential'
        }
        
        submission_result = supabase.table('submissions1').insert(test_submission).execute()
        print("✅ Test submission created successfully!")
        print(f"Submission data: {submission_result.data}")
        
        # Create corresponding test quote
        print(f"📊 Creating test quote for submission: {test_submission_id}")
        
        test_quote = {
            'submission_id': test_submission_id,
            'system_size_kw': 7.2,
            'estimated_savings': 38500.0,
            'payback_years': 6.8,
            'installation_cost': 22000.0,
            'annual_savings': 3200.0
        }
        
        quote_result = supabase.table('quotes1').insert(test_quote).execute()
        print("✅ Test quote created successfully!")
        print(f"Quote data: {quote_result.data}")
        
        print(f"\n🎉 Success! Both tables exist and working properly.")
        print(f"\n🔗 Test your application with these URLs:")
        print(f"📝 Form: https://solar-quote-template.preview.emergentagent.com/")
        print(f"⏳ Loading: https://solar-quote-template.preview.emergentagent.com/loading?submission_id={test_submission_id}&prospect_slug=solar-partner")
        print(f"📋 Quote: https://solar-quote-template.preview.emergentagent.com/solar-partner/quote/{test_submission_id}")
        
        return test_submission_id
        
    except Exception as e:
        print(f"❌ Error: {e}")
        print(f"\nThis likely means the tables don't exist yet.")
        print(f"Please create the tables in your Supabase dashboard using the SQL editor:")
        print(f"\n-- Table 1: submissions")
        print(f"""CREATE TABLE submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_slug text NOT NULL DEFAULT 'solar-partner',
  name text NOT NULL,
  email text NOT NULL,
  address text NOT NULL,
  phone text,
  roof_size numeric,
  monthly_bill numeric NOT NULL,
  property_type text DEFAULT 'residential',
  created_at timestamp with time zone DEFAULT now()
);""")
        
        print(f"\n-- Table 2: quotes")
        print(f"""CREATE TABLE quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  system_size_kw numeric NOT NULL,
  estimated_savings numeric NOT NULL,
  payback_years numeric NOT NULL,
  installation_cost numeric,
  annual_savings numeric,
  created_at timestamp with time zone DEFAULT now()
);""")
        
        return None

if __name__ == "__main__":
    test_submission_id = test_and_create_data()