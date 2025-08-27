import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Supabase connection
supabase_url = os.environ['SUPABASE_URL']
supabase_key = os.environ['SUPABASE_KEY']
supabase: Client = create_client(supabase_url, supabase_key)

def update_quotes_table():
    """Drop old quotes1 table and create new simplified version"""
    
    # SQL to drop old table and create new one
    drop_sql = "DROP TABLE IF EXISTS quotes1 CASCADE;"
    
    quotes_sql = """
    CREATE TABLE quotes1 (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        submission_id uuid REFERENCES submissions1(id) ON DELETE CASCADE,
        name text NOT NULL,
        satellite_view_url text NOT NULL,
        street_view_url text NOT NULL,
        current_monthly_bill numeric NOT NULL,
        estimated_monthly_bill numeric NOT NULL,
        monthly_savings numeric NOT NULL,
        annual_savings numeric NOT NULL,
        savings_percentage numeric NOT NULL,
        created_at timestamp with time zone DEFAULT now()
    );
    """
    
    try:
        print("🗑️  Dropping old quotes1 table...")
        # Drop old table
        supabase.rpc('exec_sql', {'sql': drop_sql}).execute()
        print("✅ Old table dropped")
        
        print("📋 Creating new quotes1 table...")
        # Create new table
        supabase.rpc('exec_sql', {'sql': quotes_sql}).execute()
        print("✅ New quotes1 table created successfully")
        
        # Insert sample quote
        print("📝 Creating sample quote...")
        sample_quote = {
            'submission_id': '75d0df29-881f-44c5-a0c1-65449fdba63d',
            'name': 'John Doe',
            'satellite_view_url': 'https://maps.googleapis.com/maps/api/staticmap?center=40.714728,-73.998672&zoom=18&size=400x400&maptype=satellite&key=YOUR_API_KEY',
            'street_view_url': 'https://maps.googleapis.com/maps/api/streetview?size=400x400&location=40.714728,-73.998672&key=YOUR_API_KEY',
            'current_monthly_bill': 180.50,
            'estimated_monthly_bill': 45.25,
            'monthly_savings': 135.25,
            'annual_savings': 1623.0,
            'savings_percentage': 75.0
        }
        
        supabase.table('quotes1').insert(sample_quote).execute()
        print("✅ Sample quote created")
        
        print("\n🎉 Table updated successfully!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        print("\nPlease run this SQL manually in your Supabase dashboard:")
        print(drop_sql)
        print(quotes_sql)

if __name__ == "__main__":
    update_quotes_table()