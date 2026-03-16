from fastapi import APIRouter, HTTPException, BackgroundTasks # type: ignore
from backend.db.supabase import supabase # type: ignore
from backend.agents.reasoning_agent import ReasoningAgent # type: ignore
from backend.agents.act_agent import ActAgent # type: ignore
from backend.agents.sonic_agent import SonicAgent # type: ignore
from backend.services.guardrails import check_emergency_symptoms # type: ignore
from backend.services.logger import log_event # type: ignore
from backend.services.epidemiology import check_for_outbreaks # type: ignore
from backend.services.audit_logger import log_audit_event # type: ignore
from backend.services.usage_guard import increment_usage # type: ignore
from backend.services.fallback_triage import get_fallback_triage # type: ignore
from backend.services.redis_service import track_metric # type: ignore
from backend.services.privacy import anonymize_consultation # type: ignore
import time

router = APIRouter()
reasoning_agent = ReasoningAgent()
act_agent = ActAgent()
sonic_agent = SonicAgent()

@router.post("/start")
async def start_consultation(data: dict):
    """Initializes a consultation record in the database."""
    consultation_id = data.get("consultation_id")
    if not consultation_id:
        raise HTTPException(status_code=400, detail="consultation_id is required")
        
    try:
        # Check if exists, if not, insert
        res = supabase.table("consultations").select("id").eq("id", consultation_id).execute()
        if not res.data:
            supabase.table("consultations").insert({
                "id": consultation_id,
                "status": "ACTIVE"
            }).execute()
            log_event("consultation_started_db", consultation_id=consultation_id)
        return {"status": "success", "id": consultation_id}
    except Exception as e:
        log_event("consultation_start_error", error=str(e))
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{consultation_id}/explain")
async def explain_consultation(consultation_id: str):
    """
    Returns full AI decision context: models, confidence, and reasoning trace.
    """
    try:
        res = supabase.table("consultations")\
            .select("urgency_level, possible_conditions, recommendation, reasoning_trace, ai_model_version, confidence_breakdown")\
            .eq("id", consultation_id).single().execute()
            
        if not res.data:
            raise HTTPException(status_code=404, detail="Consultation not found")
            
        return res.data
    except Exception as e:
        log_event("explain_api_error", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to retrieve AI explanation.")

@router.get("/result/{consultation_id}")
async def get_consultation_result(consultation_id: str, background_tasks: BackgroundTasks):
    try:
        # 1. Fetch Consultation
        res = supabase.table("consultations").select("*").eq("id", consultation_id).single().execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Consultation not found")
        
        consultation = res.data
        symptoms = consultation.get("symptoms", "")
        
        # 2. Safety Guardrail Check
        emergency = check_emergency_symptoms(symptoms)
        if emergency:
            log_event("emergency_guardrail_triggered", consultation_id=consultation_id)
            supabase.table("consultations").update({
                "urgency_level": "EMERGENCY",
                "status": "TRIAGED",
                "recommendation": emergency["message"]
            }).eq("id", consultation_id).execute()
            
            # Audit log
            log_audit_event("emergency_detected", consultation_id, metadata={"symptoms": symptoms})
            
            return {
                **consultation,
                "urgency_level": "EMERGENCY",
                "recommendation": emergency["message"],
                "status": "TRIAGED"
            }

        # 3. Perform Triage if not already done
        if not consultation.get("urgency_level"):
            start_time = time.time()
            
            # Model Version Tracking
            image_analysis = consultation.get("image_analysis") or {}
            model_versions = {
                "voice_model": sonic_agent.get_model_version(),
                "vision_model": image_analysis.get("model_version", "unknown"),
                "reasoning_model": reasoning_agent.model_id
            }
            
            try:
                # Increment usage for AI tracking
                increment_usage()
                
                triage = reasoning_agent.perform_triage(consultation)
                log_audit_event("ai_triage_generated", consultation_id)
                track_metric("consultations_today")
            except Exception as ai_err:
                log_event("ai_reasoning_failed_falling_back", error=str(ai_err))
                triage = get_fallback_triage(symptoms)
                log_audit_event("ai_fallback_mode_used", consultation_id)

            # 4. Find Nearest PHC (PostGIS)
            phc_res = supabase.rpc("find_nearest_facility", {
                "lat": 12.9165, # Mock: real lat/lng should be passed from frontend
                "lng": 79.1325
            }).execute()
            
            facility_id = phc_res.data[0]["id"] if phc_res.data else None
            
            # 5. Background Tasks: Automation, Outbreak, and Analytics
            background_tasks.add_task(act_agent.handle_automation, triage, consultation["patient_id"] or "Unknown", facility_id)
            
            district = consultation.get("metadata", {}).get("district", "Unknown")
            primary_symptom = triage["possible_conditions"][0] if triage.get("possible_conditions") else "Unknown"
            background_tasks.add_task(check_for_outbreaks, district, primary_symptom)
            
            # Record Analytics Metrics (ANONYMIZED)
            processing_time = int((time.time() - start_time) * 1000)
            
            # Data Privacy Anonymization
            full_data = {**consultation, **triage, "processing_time_ms": processing_time}
            anonymized_data = anonymize_consultation(full_data)
            
            background_tasks.add_task(supabase.table("consultation_metrics").insert({
                "consultation_id": consultation_id,
                "symptom_category": anonymized_data["symptom_category"],
                "district": anonymized_data["district"],
                "urgency_level": anonymized_data["urgency_level"],
                "processing_time_ms": anonymized_data.get("processing_time_ms", 0),
                "timestamp": anonymized_data["timestamp"]
            }).execute)
            
            # 6. Update Record with Production Fields
            new_status = "WAITING_DOCTOR" if triage["urgency_level"] in ["HIGH", "EMERGENCY"] else "TRIAGED"
            
            supabase.table("consultations").update({
                "urgency_level": triage["urgency_level"],
                "possible_conditions": triage["possible_conditions"],
                "recommendation": triage["recommendation"],
                "reasoning_trace": {"evidence": triage.get("evidence", [])},
                "status": new_status,
                "facility_id": facility_id,
                "ai_model_version": model_versions,
                "confidence_breakdown": triage.get("confidence_breakdown", {})
            }).eq("id", consultation_id).execute()
            
            consultation.update(triage)
            # Ensure language is passed if it was set during the session
            # (In a real app, this would be stored in the DB during the voice stream)
            consultation["language"] = consultation.get("language") or "English"
            consultation["status"] = new_status
            consultation["reasoning_trace"] = {"evidence": triage.get("evidence", [])}
            consultation["facility_id"] = facility_id
            consultation["ai_model_version"] = model_versions
            consultation["confidence_breakdown"] = triage.get("confidence_breakdown", {})
            
        return consultation
    except ValueError as ve:
        raise HTTPException(status_code=400, detail="Invalid consultation ID format.")
    except Exception as e:
        import traceback
        with open("backend/debug_error.log", "a") as f:
            f.write(f"\n--- Error at {time.ctime()} ---\n")
            f.write(traceback.format_exc())
            f.write("\n")
        log_event("result_api_error", consultation_id=consultation_id, error=str(e))
        raise HTTPException(status_code=500, detail=str(e))
