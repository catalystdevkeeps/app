from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional
import uuid
from datetime import datetime, timezone
from supabase import create_client, Client
from urllib.parse import quote_plus

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Supabase connection
supabase_url = os.environ['SUPABASE_URL']
supabase_key = os.environ['SUPABASE_KEY']
supabase: Client = create_client(supabase_url, supabase_key)

# Optional: Google Maps key for server-side image URL generation
GOOGLE_MAPS_API_KEY = os.environ.get('GOOGLE_MAPS_API_KEY', '')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ---------------------
# Models
# ---------------------
class SubmissionCreate(BaseModel):
    prospect_slug: str = Field(default="solar-partner")
    name: str
    address: str
    property_type: Optional[str] = "residential"
    # Kept for backward compatibility but optional/ignored now
    email: Optional[str] = None
    phone: Optional[str] = None
    roof_size: Optional[float] = None
    monthly_bill: Optional[float] = None

class Submission(BaseModel):
    id: str
    prospect_slug: str
    name: str
    address: str
    property_type: Optional[str] = None
    created_at: datetime

class Quote(BaseModel):
    id: str
    submission_id: str
    name: str
    satellite_view_url: Optional[str] = None
    street_view_url: Optional[str] = None
    current_monthly_bill: float
    estimated_monthly_bill: float
    monthly_savings: float
    annual_savings: float
    savings_percentage: float
    created_at: datetime

class QuoteStatus(BaseModel):
    quote_exists: bool

# ---------------------
# Helpers
# ---------------------

def _parse_dt(dt_val) -> datetime:
    """Parse various datetime formats returned by Supabase or fallback to now."""
    try:
        if isinstance(dt_val, datetime):
            return dt_val
        if isinstance(dt_val, str):
            s = dt_val.replace('Z', '+00:00')
            return datetime.fromisoformat(s)
    except Exception:
        pass
    return datetime.now(timezone.utc)


def _maps_urls_for_address(address: str) -> tuple[str, str]:
    encoded = quote_plus(address)
    # Build URLs using provided key if present; still work without key if quotas not required
    static_map = (
        f"https://maps.googleapis.com/maps/api/staticmap?center={encoded}&zoom=20&size=1200x800&maptype=satellite&key={GOOGLE_MAPS_API_KEY}"
        if GOOGLE_MAPS_API_KEY else
        f"https://maps.googleapis.com/maps/api/staticmap?center={encoded}&zoom=20&size=1200x800&maptype=satellite"
    )
    street_view = (
        f"https://maps.googleapis.com/maps/api/streetview?size=1200x600&location={encoded}&heading=0&pitch=10&key={GOOGLE_MAPS_API_KEY}"
        if GOOGLE_MAPS_API_KEY else
        f"https://maps.googleapis.com/maps/api/streetview?size=1200x600&location={encoded}&heading=0&pitch=10"
    )
    return static_map, street_view

# Rigid quote values (only images are dynamic)
RIGID_CURRENT_BILL = 130.0
RIGID_ESTIMATED_SOLAR_BILL = 32.5
RIGID_MONTHLY_SAVINGS = RIGID_CURRENT_BILL - RIGID_ESTIMATED_SOLAR_BILL
RIGID_ANNUAL_SAVINGS = 1170.0
try:
    RIGID_SAVINGS_PERCENT = (RIGID_MONTHLY_SAVINGS / RIGID_CURRENT_BILL) * 100.0 if RIGID_CURRENT_BILL > 0 else 0.0
except Exception:
    RIGID_SAVINGS_PERCENT = 0.0

# ---------------------
# API Routes
# ---------------------
@api_router.get("/")
async def root():
    return {"message": "Solar Quote API Ready"}

@api_router.post("/submissions", response_model=dict)
async def create_submission(submission_data: SubmissionCreate):
    try:
        # Create submission with UUID
        submission_dict = submission_data.model_dump()
        # Only keep the fields we care about now
        submission_dict = {
            'id': str(uuid.uuid4()),
            'prospect_slug': submission_dict.get('prospect_slug', 'solar-partner'),
            'name': submission_dict['name'],
            'email': submission_dict.get('email', 'noemail@example.com'),  # Default email for minimal submissions
            'phone': submission_dict.get('phone', '000-000-0000'),  # Default phone for minimal submissions
            'address': submission_dict['address'],
            'roof_size': submission_dict.get('roof_size', 2000.0),  # Default roof size
            'monthly_bill': submission_dict.get('monthly_bill', 130.0),  # Default monthly bill
            'property_type': submission_dict.get('property_type', 'residential'),
            'created_at': datetime.now(timezone.utc).isoformat(),
        }

        # Insert into Supabase submissions table ("submissions1")
        result = supabase.table('submissions1').insert(submission_dict).execute()
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create submission")

        submission_id = result.data[0]['id']
        prospect_slug = result.data[0]['prospect_slug']

        # Optionally pre-create a lightweight quote row to satisfy any external checks (best-effort)
        try:
            static_map, street_view = _maps_urls_for_address(submission_dict['address'])
            # Attempt to insert images to quotes1 if columns exist; ignore errors if schema differs
            supabase.table('quotes1').insert({
                'submission_id': submission_id,
                'satellite_view_url': static_map,
                'street_view_url': street_view,
            }).execute()
        except Exception as e:
            logging.info(f"Could not pre-create quote row (non-fatal): {e}")

        return {
            "success": True,
            "submission_id": submission_id,
            "prospect_slug": prospect_slug,
            "redirect_url": f"/loading?submission_id={submission_id}&prospect_slug={prospect_slug}"
        }

    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error creating submission: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@api_router.get("/quotes/check/{submission_id}", response_model=QuoteStatus)
async def check_quote_status(submission_id: str):
    """In the new flow, a quote is available as soon as a submission exists."""
    try:
        s_res = supabase.table('submissions1').select('id').eq('id', submission_id).execute()
        exists = bool(s_res.data)
        return QuoteStatus(quote_exists=exists)
    except Exception as e:
        logging.error(f"Error checking quote status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@api_router.get("/quotes/{submission_id}", response_model=Quote)
async def get_quote(submission_id: str):
    """Construct a quote with rigid values and dynamic images from address.
    Falls back to computing on-the-fly even if no quotes1 row exists.
    """
    try:
        # Fetch submission details first
        s_res = supabase.table('submissions1').select('*').eq('id', submission_id).execute()
        if not s_res.data:
            raise HTTPException(status_code=404, detail="Submission not found")
        submission = s_res.data[0]

        # Try to load an existing quote row if any
        q_res = supabase.table('quotes1').select('*').eq('submission_id', submission_id).execute()
        quote_row = q_res.data[0] if q_res.data else {}

        # Build map URLs (prefer any stored values, else compute)
        stored_sat = quote_row.get('satellite_view_url') if quote_row else None
        stored_street = quote_row.get('street_view_url') if quote_row else None
        static_map, street_view = _maps_urls_for_address(submission.get('address', ''))
        satellite_url = stored_sat or static_map
        street_url = stored_street or street_view

        # Construct rigid values
        current_monthly_bill = float(RIGID_CURRENT_BILL)
        estimated_monthly_bill = float(RIGID_ESTIMATED_SOLAR_BILL)
        monthly_savings = float(RIGID_MONTHLY_SAVINGS)
        annual_savings = float(RIGID_ANNUAL_SAVINGS)
        savings_percentage = float(RIGID_SAVINGS_PERCENT)

        created_at = _parse_dt(quote_row.get('created_at')) if quote_row else datetime.now(timezone.utc)

        mapped = Quote(
            id=str(quote_row.get('id') or uuid.uuid4()),
            submission_id=submission_id,
            name=submission.get('name', 'Valued Customer'),
            satellite_view_url=satellite_url,
            street_view_url=street_url,
            current_monthly_bill=current_monthly_bill,
            estimated_monthly_bill=estimated_monthly_bill,
            monthly_savings=monthly_savings,
            annual_savings=annual_savings,
            savings_percentage=savings_percentage,
            created_at=created_at,
        )

        # Best-effort persist images to quotes1 if a row exists or can be created
        try:
            if quote_row:
                supabase.table('quotes1').update({
                    'satellite_view_url': satellite_url,
                    'street_view_url': street_url,
                }).eq('id', quote_row['id']).execute()
            else:
                supabase.table('quotes1').insert({
                    'submission_id': submission_id,
                    'satellite_view_url': satellite_url,
                    'street_view_url': street_url,
                }).execute()
        except Exception as e:
            logging.info(f"Non-fatal: could not persist map URLs to quotes1: {e}")

        return mapped

    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error getting quote: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@api_router.get("/submissions/{submission_id}", response_model=Submission)
async def get_submission(submission_id: str):
    try:
        result = supabase.table('submissions1').select('*').eq('id', submission_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Submission not found")

        submission_data = result.data[0]
        submission_dt = _parse_dt(submission_data.get('created_at'))
        # Return only the new minimal fields
        clean = {
            'id': submission_data['id'],
            'prospect_slug': submission_data.get('prospect_slug', 'solar-partner'),
            'name': submission_data.get('name'),
            'address': submission_data.get('address'),
            'property_type': submission_data.get('property_type', 'residential'),
            'created_at': submission_dt,
        }
        return Submission(**clean)

    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error getting submission: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)