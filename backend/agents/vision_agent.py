import boto3 # type: ignore
import json
import base64
from backend.config import settings # type: ignore
from backend.services.logger import log_event # type: ignore

class VisionAgent:
    def __init__(self):
        self.client = boto3.client(
            service_name="bedrock-runtime",
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
        )
        self.model_id = "amazon.nova-pro-v1:0" # Use Pro for high-quality vision

    def analyze_symptom_image(self, image_bytes: bytes) -> dict:
        """
        Analyzes a medical image (e.g., skin rash) using Nova Multimodal.
        """
        prompt = "Analyze this medical image of a patient's symptom. Identify potential skin conditions, severity, and any alarming features. Return JSON format."
        
        try:
            response = self.client.converse(
                modelId=self.model_id,
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"image": {"format": "jpeg", "source": {"bytes": image_bytes}}},
                            {"text": prompt}
                        ]
                    }
                ],
                inferenceConfig={"maxTokens": 500, "temperature": 0}
            )
            
            output_text = response["output"]["message"]["content"][0]["text"]
            json_start = output_text.find("{")
            json_end = output_text.rfind("}") + 1
            result = json.loads(output_text[json_start:json_end])
            
            # Traceability
            result["model_version"] = self.model_id
            return result
        except Exception as e:
            log_event("vision_analysis_error", error=str(e), model=self.model_id)
            return {
                "detected_condition": "Unknown", 
                "severity": "Low", 
                "confidence": 0,
                "model_version": self.model_id
            }
