from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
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

# Define Models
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
    satellite_view_url: str
    street_view_url: str
    current_monthly_bill: float
    estimated_monthly_bill: float
    monthly_savings: float
    annual_savings: float
    savings_percentage: float
    created_at: datetime

class QuoteStatus(BaseModel):
    quote_exists: bool
    quote: Optional[Quote] = None

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Solar Quote API Ready"}

@api_router.post("/submissions", response_model=dict)
async def create_submission(submission_data: SubmissionCreate):
    try:
        # Create submission with UUID
        submission_dict = submission_data.dict()
        submission_dict['id'] = str(uuid.uuid4())
        submission_dict['created_at'] = datetime.now(timezone.utc).isoformat()
        
        # Insert into Supabase submissions table
        result = supabase.table('submissions1').insert(submission_dict).execute()
        
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create submission")
        
        submission_id = result.data[0]['id']
        prospect_slug = result.data[0]['prospect_slug']
        
        # Call n8n webhook asynchronously
        webhook_data = {
            **submission_dict,
            "submission_id": submission_id
        }
        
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
        
    except Exception as e:
        logging.error(f"Error creating submission: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@api_router.get("/quotes/check/{submission_id}", response_model=QuoteStatus)
async def check_quote_status(submission_id: str):
    try:
        # Check if quote exists for this submission_id
        result = supabase.table('quotes1').select('*').eq('submission_id', submission_id).execute()
        
        if result.data and len(result.data) > 0:
            quote_data = result.data[0]
            # Parse datetime string back to datetime object
            quote_data['created_at'] = datetime.fromisoformat(quote_data['created_at'].replace('Z', '+00:00'))
            quote = Quote(**quote_data)
            return QuoteStatus(quote_exists=True, quote=quote)
        else:
            return QuoteStatus(quote_exists=False, quote=None)
            
    except Exception as e:
        logging.error(f"Error checking quote status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@api_router.get("/quotes/{submission_id}", response_model=Quote)
async def get_quote(submission_id: str):
    try:
        result = supabase.table('quotes1').select('*').eq('submission_id', submission_id).execute()
        
        if not result.data or len(result.data) == 0:
            raise HTTPException(status_code=404, detail="Quote not found")
        
        quote_data = result.data[0]
        # Parse datetime string back to datetime object
        quote_data['created_at'] = datetime.fromisoformat(quote_data['created_at'].replace('Z', '+00:00'))
        return Quote(**quote_data)
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error getting quote: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@api_router.get("/submissions/{submission_id}", response_model=Submission)
async def get_submission(submission_id: str):
    try:
        result = supabase.table('submissions1').select('*').eq('id', submission_id).execute()
        
        if not result.data or len(result.data) == 0:
            raise HTTPException(status_code=404, detail="Submission not found")
        
        submission_data = result.data[0]
        # Parse datetime string back to datetime object
        submission_data['created_at'] = datetime.fromisoformat(submission_data['created_at'].replace('Z', '+00:00'))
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