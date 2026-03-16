from fastapi import APIRouter, HTTPException, BackgroundTasks # type: ignore
from pydantic import BaseModel # type: ignore
from backend.agents.reasoning_agent import ReasoningAgent # type: ignore
from backend.agents.sonic_agent import SonicAgent # type: ignore
from backend.db.supabase import supabase # type: ignore
from backend.config import settings # type: ignore
import uuid
import time

router = APIRouter()
reasoning_agent = ReasoningAgent()
sonic_agent = SonicAgent()

class DemoInput(BaseModel):
    scenario: str # e.g., "fever_rash", "chest_pain", "cough_cold"
    patient_id: str = "demo-patient-001"

SCENARIOS = {
    "fever_rash": {
        "symptoms": "High fever for 3 days, now followed by a red maculopapular rash starting from the face and spreading downwards.",
        "metadata": {"district": "Vellore", "state": "Tamil Nadu"}
    },
    "chest_pain": {
        "symptoms": "Sudden crushing chest pain radiating to the left arm, sweating, and difficulty breathing.",
        "metadata": {"district": "Chennai", "state": "Tamil Nadu"}
    },
    "cough_cold": {
        "symptoms": "Mild cough, runny nose, and sneezing for 2 days. No fever or breathing difficulty.",
        "metadata": {"district": "Madurai", "state": "Tamil Nadu"}
    }
}

@router.post("/run")
async def run_demo_simulation(input_data: DemoInput, background_tasks: BackgroundTasks):
    if not settings.DEMO_MODE:
        raise HTTPException(status_code=403, detail="Demo mode is disabled")
    
    scenario_data = SCENARIOS.get(input_data.scenario)
    if not scenario_data:
        raise HTTPException(status_code=400, detail="Invalid scenario")
    
    # 1. Create a dummy consultation
    consultation_id = str(uuid.uuid4())
    supabase.table("consultations").insert({
        "id": consultation_id,
        "patient_id": input_data.patient_id,
        "symptoms": scenario_data["symptoms"],
        "metadata": scenario_data["metadata"],
        "status": "ACTIVE"
    }).execute()
    
    # 2. Redirect to the formal result pipeline logic (Simplified for demo)
    # In a real demo, we'd call the /result/{id} logic directly. 
    # For speed, we'll return a simulated success and tell the user to poll the result.
    
    return {
        "status": "success",
        "message": f"Demo simulation for '{input_data.scenario}' started.",
        "consultation_id": consultation_id,
        "hint": f"Now call GET /api/consultation/result/{consultation_id} to see the AI brilliance."
    }
