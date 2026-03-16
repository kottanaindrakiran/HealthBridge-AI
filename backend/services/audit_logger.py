from typing import Optional
from backend.db.supabase import supabase # type: ignore
from backend.services.logger import log_event # type: ignore

def log_audit_event(event: str, consultation_id: Optional[str] = None, user_role: str = "system", metadata: Optional[dict] = None):
    """
    Records a high-value system event into the permanent audit_logs table.
    Used for compliance and security auditing.
    """
    try:
        supabase.table("audit_logs").insert({
            "event": event,
            "consultation_id": consultation_id,
            "user_role": user_role,
            "metadata": metadata or {}
        }).execute()
        
        log_event("audit_logged", event=event, consultation_id=consultation_id)
    except Exception as e:
        # Fallback to standard logger if database is down
        log_event("audit_log_failed", error=str(e), original_event=event)
