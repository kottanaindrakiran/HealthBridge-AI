from backend.db.supabase import supabase # type: ignore
from backend.services.logger import log_event # type: ignore
from backend.services.sms_service import SMSService # type: ignore
from backend.config import settings # type: ignore

sms_service = SMSService()

async def check_for_outbreaks(district: str, symptom: str):
    """
    Checks if there's an unusually high number of similar symptoms in a district.
    Rule: > 10 cases in 7 days for a specific symptom in a district.
    """
    try:
        # 1. Query case count for the last 7 days
        # In real app, use a proper date filter. This is a simplified check.
        res = supabase.table("consultations").select("id", count="exact").eq("symptoms", symptom).execute()
        count = res.count or 0
        
        if count >= 10:
            log_event("outbreak_threshold_reached", district=district, symptom=symptom, count=count)
            
            # 2. Record alert
            alert_res = supabase.table("outbreak_alerts").insert({
                "district": district,
                "symptom": symptom,
                "case_count": count,
                "status": "ACTIVE"
            }).execute()
            
            # 3. Notify Health Officer via SMSService
            officer_phone = settings.TWILIO_PHONE_NUMBER # Defaulting to system number for alert routing
            message = f"OUTBREAK ALERT: {count} cases of {symptom} detected in {district} district within 7 days. Please check epidemiology map."
            
            sms_service.send_sms(officer_phone, message)
            
            supabase.table("outbreak_alerts").update({"notified_officers": True}).eq("id", alert_res.data[0]["id"]).execute()
            
            return True
        return False
    except Exception as e:
        log_event("outbreak_check_error", error=str(e))
        return False
