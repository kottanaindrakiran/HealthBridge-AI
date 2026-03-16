from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks # type: ignore
from backend.agents.vision_agent import VisionAgent # type: ignore
from backend.db.supabase import supabase # type: ignore
from backend.services.logger import log_event # type: ignore
from backend.services.audit_logger import log_audit_event # type: ignore
import json

router = APIRouter()
vision_agent = VisionAgent()

MAX_FILE_SIZE = 5 * 1024 * 1024 # 5MB

def processing_pipeline(consultation_id: str, image_bytes: bytes):
    """Background task for vision analysis."""
    try:
        log_event("vision_analysis_started", consultation_id=consultation_id)
        analysis = vision_agent.analyze_symptom_image(image_bytes)
        
        supabase.table("consultations").update({
            "image_analysis": analysis,
            "status": "ANALYZING"
        }).eq("id", consultation_id).execute()
        
        log_audit_event("image_vision_analysis_complete", consultation_id)
        log_event("vision_analysis_success", consultation_id=consultation_id)
    except Exception as e:
        log_event("vision_analysis_error", consultation_id=consultation_id, error=str(e))

@router.post("/analyze")
async def analyze_image(
    background_tasks: BackgroundTasks,
    consultation_id: str = Form(...),
    file: UploadFile = File(...)
):
    try:
        # 1. Validation: File Size
        if file.size and file.size > MAX_FILE_SIZE:
            log_event("image_upload_rejected", reason="file_too_large", size=file.size)
            raise HTTPException(status_code=413, detail="File too large. Max size 5MB.")
            
        # 2. Read image bytes
        image_bytes = await file.read()
        log_audit_event("image_uploaded", consultation_id)
        
        # 3. Offload analysis to background task
        background_tasks.add_task(processing_pipeline, consultation_id, image_bytes)
        
        return {"status": "success", "message": "Image uploaded and analysis started in background."}
    except HTTPException as he:
        raise he
    except Exception as e:
        log_event("image_upload_error", consultation_id=consultation_id, error=str(e))
        return {"status": "error", "message": str(e)}
