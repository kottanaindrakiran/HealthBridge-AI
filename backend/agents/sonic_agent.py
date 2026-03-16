import boto3 # type: ignore
import json
import base64
from backend.config import settings # type: ignore

class SonicAgent:
    def __init__(self):
        self.client = boto3.client(
            service_name="bedrock-runtime",
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
        )
        self.model_id = "amazon.nova-lite-v1:0" # Using Nova 2 Lite for general tasks, Nova Sonic for voice

    def speech_to_text(self, audio_bytes: bytes) -> str:
        """
        Transcription now happens on the frontend via Web Speech API.
        This method is kept for API compatibility but no longer simulates text.
        """
        return ""

    def ask_ai(self, text: str) -> str:
        """
        Generates a conversational AI response using Amazon Nova.
        """
        prompt = f"""
        You are HealthBridge Assistant, a helpful AI for village healthcare.
        The user just said: "{text}"
        
        Provide a supportive, very brief response (max 1-2 sentences). 
        Acknowledge their symptoms correctly.
        Then, ask EXACTLY ONE follow-up question or give ONE instruction.
        
        Guidance:
        - If they mention visible signs, ask them to "Upload a Photo".
        - If they seem finished, tell them to "Click Finish & Analyze".
        - Otherwise, ask one short question (e.g., "How long has this been happening?").
        
        Do NOT give medical advice. Keep it simple for rural patients.
        """
        
        try:
            response = self.client.converse(
                modelId=self.model_id,
                messages=[{"role": "user", "content": [{"text": prompt}]}],
                inferenceConfig={"maxTokens": 150, "temperature": 0.7}
            )
            return response["output"]["message"]["content"][0]["text"]
        except Exception:
            return "I understand. Would you like to tell me more, or upload a photo of any visible symptoms?"

    def generate_voice_response(self, text: str, language: str) -> bytes:
        """
        Generates audio from text using Nova Sonic (TTS).
        """
        # Placeholder for Nova Sonic TTS
        return b""

    def get_model_version(self) -> str:
        return "amazon.nova-sonic-v1:0"
