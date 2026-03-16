from datetime import datetime

def anonymize_consultation(consultation_data: dict) -> dict:
    """
    Removes PII (Personally Identifiable Information) for analytics and epidemiology.
    Retains only geographical and medical data for public health tracking.
    """
    # 1. Identify and extract useful public health data
    anonymized = {
        "symptom_category": consultation_data.get("possible_conditions", ["Unknown"])[0] if consultation_data.get("possible_conditions") else "Unknown",
        "urgency_level": consultation_data.get("urgency_level", "LOW"),
        "timestamp": datetime.utcnow().strftime("%Y-%m-%d"),
        
        # Geographical data (District level, no exact coordinates)
        "district": consultation_data.get("metadata", {}).get("district", "Unknown"),
        "state": consultation_data.get("metadata", {}).get("state", "Tamil Nadu"),
    }
    
    # 2. Add additional stats if available
    if "processing_time_ms" in consultation_data:
        anonymized["processing_time_ms"] = consultation_data["processing_time_ms"]
        
    return anonymized
