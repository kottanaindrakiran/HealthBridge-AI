from backend.services.logger import log_event # type: ignore

def get_fallback_triage(symptoms: str) -> dict:
    """
    Rule-based triage fallback if Amazon Nova Bedrock is unavailable.
    Provides basic safety recommendations.
    """
    safe_symptoms = str(symptoms or "")
    log_event("ai_fallback_triggered", symptoms=safe_symptoms[0:100]) # type: ignore
    
    symptoms_lower = symptoms.lower() if symptoms else ""
    
    # Simple rule-based logic
    urgency = "MODERATE"
    recommendation = "Please visit your nearest Primary Health Centre (PHC) for a physical examination."
    conditions = ["Undetermined viral infection"]
    
    if any(kw in symptoms_lower for kw in ["fever", "cough", "breath"]):
        urgency = "HIGH"
        recommendation = "Moderate symptoms detected. Please consult a doctor at the PHC within 24 hours."
        conditions = ["Respiratory infection", "Viral fever"]
    
    if any(kw in symptoms_lower for kw in ["chest", "bleed", "stroke", "unconscious"]):
        urgency = "EMERGENCY"
        recommendation = "CRITICAL: Please call emergency services (108) immediately."
        conditions = ["Critical condition"]

    return {
        "mode": "fallback",
        "urgency_level": urgency,
        "possible_conditions": conditions,
        "recommendation": recommendation,
        "evidence": ["System in fallback mode", "Rule-based assessment enabled"]
    }
