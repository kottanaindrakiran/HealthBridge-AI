from fastapi import APIRouter, HTTPException, Depends # type: ignore
from pydantic import BaseModel # type: ignore
from backend.db.supabase import supabase # type: ignore
from backend.services.logger import log_event # type: ignore

router = APIRouter()

class DoctorFeedback(BaseModel):
    consultation_id: str
    ai_prediction: dict
    doctor_final_diagnosis: str
    notes: str

@router.get("/cases")
async def get_doctor_cases():
    try:
        # Fetch cases that need review with full traceability data
        res = supabase.table("consultations")\
            .select("*, reasoning_trace, ai_model_version, confidence_breakdown")\
            .eq("status", "WAITING_DOCTOR")\
            .execute()
        return res.data
    except Exception as e:
        log_event("doctor_cases_error", error=str(e))
        return []

@router.post("/feedback")
async def submit_doctor_feedback(feedback: DoctorFeedback):
    try:
        # 1. Record feedback
        supabase.table("doctor_feedback").insert(feedback.dict()).execute()
        
        # 2. Update consultation status
        supabase.table("consultations").update({
            "status": "CLOSED",
            "doctor_reviewed": True
        }).eq("id", feedback.consultation_id).execute()
        
        log_event("doctor_feedback_submitted", consultation_id=feedback.consultation_id)
        return {"status": "success", "message": "Feedback recorded and consultation closed."}
    except Exception as e:
        log_event("doctor_feedback_error", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to save feedback.")
