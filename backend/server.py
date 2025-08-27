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
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Supabase connection
supabase_url = os.environ['SUPABASE_URL']
supabase_key = os.environ['SUPABASE_KEY']
supabase: Client = create_client(supabase_url, supabase_key)

# n8n webhook URL
n8n_webhook_url = os.environ['N8N_WEBHOOK_URL']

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
    email: str
    address: str
    phone: Optional[str] = None
    roof_size: Optional[float] = None
    monthly_bill: float
    property_type: Optional[str] = "residential"

class Submission(BaseModel):
    id: str
    prospect_slug: str
    name: str
    email: str
    address: str
    phone: Optional[str] = None
    roof_size: Optional[float] = None
    monthly_bill: float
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
    quote: Optional[Quote] = None

# ---------------------
# Helpers
# ---------------------

def _parse_dt(dt_val) -> datetime:
    """Parse various datetime formats returned by Supabase or fallback to now."""
    try:
        if isinstance(dt_val, datetime):
            return dt_val
        if isinstance(dt_val, str):
            # Handle both Z and offset formats
            s = dt_val.replace('Z', '+00:00')
            return datetime.fromisoformat(s)
    except Exception:
        pass
    return datetime.now(timezone.utc)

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
        submission_dict['id'] = str(uuid.uuid4())
        submission_dict['created_at'] = datetime.now(timezone.utc).isoformat()

        # Insert into Supabase submissions table ("submissions1")
        result = supabase.table('submissions1').insert(submission_dict).execute()

        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create submission")

        submission_id = result.data[0]['id']
        prospect_slug = result.data[0]['prospect_slug']

        # Call n8n webhook asynchronously (best-effort)
        webhook_data = {**submission_dict, "submission_id": submission_id}
        async with httpx.AsyncClient() as client:
            try:
                webhook_response = await client.post(n8n_webhook_url, json=webhook_data, timeout=10.0)
                logging.info(f"n8n webhook called successfully: {webhook_response.status_code}")
            except Exception as e:
                logging.error(f"Failed to call n8n webhook: {str(e)}")
                # Don't fail the submission if webhook fails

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
    """Return whether a quote exists without enforcing the Quote schema.
    This avoids failures when external workflow hasn't populated all fields yet.
    """
    try:
        result = supabase.table('quotes1').select('id').eq('submission_id', submission_id).execute()
        exists = bool(result.data and len(result.data) > 0)
        return QuoteStatus(quote_exists=exists, quote=None)
    except Exception as e:
        logging.error(f"Error checking quote status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@api_router.get("/quotes/{submission_id}", response_model=Quote)
async def get_quote(submission_id: str):
    """Fetch quote and enrich/derive fields so the frontend always receives the expected schema."""
    try:
        # Fetch raw quote
        q_res = supabase.table('quotes1').select('*').eq('submission_id', submission_id).execute()
        if not q_res.data:
            raise HTTPException(status_code=404, detail="Quote not found")
        quote_data = q_res.data[0]

        # Fetch related submission for name/address/monthly_bill
        s_res = supabase.table('submissions1').select('*').eq('id', submission_id).execute()
        if not s_res.data:
            raise HTTPException(status_code=404, detail="Submission not found for quote")
        submission = s_res.data[0]

        current_monthly_bill = float(submission.get('monthly_bill', 0) or 0)

        # Try to read these fields if present from quotes table
        est_monthly_bill = quote_data.get('estimated_monthly_bill')
        monthly_savings = quote_data.get('monthly_savings')
        annual_savings = quote_data.get('annual_savings')

        # Derive missing values when possible
        # If only annual_savings provided, compute monthly
        if monthly_savings is None and annual_savings is not None:
            try:
                monthly_savings = float(annual_savings) / 12.0
            except Exception:
                monthly_savings = None

        # If estimated monthly bill missing, derive from current - monthly_savings
        if est_monthly_bill is None and monthly_savings is not None:
            try:
                est_monthly_bill = max(current_monthly_bill - float(monthly_savings), 0)
            except Exception:
                est_monthly_bill = None

        # If monthly_savings still missing but est_monthly_bill present, derive it
        if monthly_savings is None and est_monthly_bill is not None:
            try:
                monthly_savings = max(current_monthly_bill - float(est_monthly_bill), 0)
            except Exception:
                monthly_savings = 0.0

        # Default fallbacks to avoid 500s
        if monthly_savings is None:
            monthly_savings = 0.0
        if est_monthly_bill is None:
            est_monthly_bill = current_monthly_bill
        if annual_savings is None:
            try:
                annual_savings = float(monthly_savings) * 12.0
            except Exception:
                annual_savings = 0.0

        # Savings percentage
        try:
            savings_percentage = (float(monthly_savings) / current_monthly_bill * 100.0) if current_monthly_bill > 0 else 0.0
        except Exception:
            savings_percentage = 0.0

        # Optional images if provided by automation
        satellite_url = quote_data.get('satellite_view_url')
        street_url = quote_data.get('street_view_url')

        created_at = _parse_dt(quote_data.get('created_at'))

        mapped = Quote(
            id=str(quote_data.get('id') or uuid.uuid4()),
            submission_id=submission_id,
            name=submission.get('name', 'Valued Customer'),
            satellite_view_url=satellite_url,
            street_view_url=street_url,
            current_monthly_bill=float(current_monthly_bill),
            estimated_monthly_bill=float(est_monthly_bill),
            monthly_savings=float(monthly_savings),
            annual_savings=float(annual_savings),
            savings_percentage=float(savings_percentage),
            created_at=created_at,
        )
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
        submission_data['created_at'] = submission_dt
        return Submission(**submission_data)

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