import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Supabase connection
supabase_url = os.environ['SUPABASE_URL']
supabase_key = os.environ['SUPABASE_KEY']
supabase: Client = create_client(supabase_url, supabase_key)

def create_tables():
    """Create the required tables in Supabase"""
    
    # SQL to create submissions table
    submissions_sql = """
    CREATE TABLE IF NOT EXISTS submissions (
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
    );
    """
    
    # SQL to create quotes table  
    quotes_sql = """
    CREATE TABLE IF NOT EXISTS quotes (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
        system_size_kw numeric NOT NULL,
        estimated_savings numeric NOT NULL,
        payback_years numeric NOT NULL,
        installation_cost numeric,
        annual_savings numeric,
        created_at timestamp with time zone DEFAULT now()
    );
    """
    
    try:
        print("Creating submissions table...")
        result1 = supabase.rpc('sql', {'query': submissions_sql}).execute()
        print("✅ Submissions table created successfully")
        
        print("Creating quotes table...")
        result2 = supabase.rpc('sql', {'query': quotes_sql}).execute()
        print("✅ Quotes table created successfully")
        
        print("\n🎉 All tables created successfully!")
        
        # Insert a test quote for demonstration
        test_submission_id = "test-12345"
        
        print(f"\n📝 Creating test data...")
        
        # Insert test submission
        test_submission = {
            'id': test_submission_id,
            'prospect_slug': 'solar-partner',
            'name': 'Test User',
            'email': 'test@example.com', 
            'address': '123 Solar Street, Sunny City, CA 90210',
            'phone': '+1-555-123-4567',
            'monthly_bill': 250.0,
            'roof_size': 2000.0,
            'property_type': 'residential'
        }
        
        supabase.table('submissions').insert(test_submission).execute()
        print("✅ Test submission created")
        
        # Insert test quote
        test_quote = {
            'submission_id': test_submission_id,
            'system_size_kw': 8.5,
            'estimated_savings': 45000.0,
            'payback_years': 7.2,
            'installation_cost': 25000.0,
            'annual_savings': 3600.0
        }
        
        supabase.table('quotes').insert(test_quote).execute()
        print("✅ Test quote created")
        
        print(f"\n🔗 Test URLs:")
        print(f"Form: https://solar-quote-template.preview.emergentagent.com/")
        print(f"Loading: https://solar-quote-template.preview.emergentagent.com/loading?submission_id={test_submission_id}&prospect_slug=solar-partner")
        print(f"Quote: https://solar-quote-template.preview.emergentagent.com/solar-partner/quote/{test_submission_id}")
        
    except Exception as e:
        print(f"❌ Error creating tables: {e}")
        # If RPC method doesn't work, let's try another approach
        print("\nTrying alternative approach...")
        print("Please create these tables manually in Supabase SQL editor:")
        print("\n" + submissions_sql)
        print("\n" + quotes_sql)

if __name__ == "__main__":
    create_tables()