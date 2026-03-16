EMERGENCY_KEYWORDS = [
    "chest pain",
    "stroke symptoms",
    "not breathing",
    "unconscious",
    "severe bleeding",
    "seizure",
    "difficulty breathing",
    "cannot breathe",
    "heart attack"
]

from typing import Optional

def check_emergency_symptoms(symptoms_text: str) -> Optional[dict]:
    """
    Checks if any emergency keywords are present in the symptoms text.
    Runs as a guardrail before AI reasoning.
    """
    if not symptoms_text:
        return None
        
    safe_text = str(symptoms_text or "").lower()
    
    for kw in EMERGENCY_KEYWORDS:
        if kw in safe_text:
            return {
                "urgency": "EMERGENCY",
                "message": "CRITICAL: Potential emergency detected. Please call emergency services (108) immediately.",
                "action": "redirect_emergency"
            }
            
    return None
