from fastapi import APIRouter, HTTPException # type: ignore
from pydantic import BaseModel # type: ignore
from backend.db.supabase import supabase # type: ignore
from backend.services.logger import log_event # type: ignore

router = APIRouter()

class AppointmentRequest(BaseModel):
    consultation_id: str
    patient_id: str
    facility_id: str

@router.post("/book")
async def book_appointment(req: AppointmentRequest):
    try:
        # 1. Update consultation
        supabase.table("consultations").update({
            "status": "APPOINTMENT_BOOKED",
            "appointment_confirmed": True
        }).eq("id", req.consultation_id).execute()
        
        log_event("appointment_booked", consultation_id=req.consultation_id, facility_id=req.facility_id)
        return {"status": "success", "message": "Appointment booked and status updated."}
    except Exception as e:
        log_event("appointment_booking_error", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to book appointment.")
