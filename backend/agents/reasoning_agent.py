from datetime import datetime
import boto3 # type: ignore
import json
import hashlib
from backend.config import settings # type: ignore
from backend.db.supabase import supabase # type: ignore
from backend.services.redis_service import cache_rag_result, get_cached_rag # type: ignore
from backend.services.logger import log_event # type: ignore

class ReasoningAgent:
    def __init__(self):
        self.client = boto3.client(
            service_name="bedrock-runtime",
            region_name=settings.AWS_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY
        )
        self.model_id = "amazon.nova-lite-v1:0"
        self.embed_model_id = "amazon.nova-2-multimodal-embeddings-v1:0"

    def search_medical_knowledge(self, query: str) -> str:
        """
        RAG: Searches vector database for medical context.
        Uses Redis for caching RAG results.
        """
        if not query:
            return "No symptoms provided."
            
        # 1. Check Redis Cache
        safe_query = str(query or "")
        query_hash = hashlib.md5(safe_query.encode()).hexdigest()
        cached = get_cached_rag(f"symptoms:{query_hash}")
        if cached:
            log_event("rag_cache_hit", query=safe_query[0:50]) # type: ignore
            return cached

        log_event("rag_cache_miss", query=safe_query[0:50]) # type: ignore
        
        # 2. Generate Query Vector
        res = self.client.invoke_model(
            modelId=self.embed_model_id,
            body=json.dumps({"inputText": query, "dimensions": 1024})
        )
        query_vector = json.loads(res['body'].read())['embedding']
        
        # 3. Query Supabase
        res = supabase.rpc("match_medical_knowledge", {
            "query_embedding": query_vector,
            "match_threshold": 0.5,
            "match_count": 3
        }).execute()
        
        content = " ".join([item['content'] for item in res.data]) if res.data else "No specific guidelines found."
        
        # 4. Save to Cache
        cache_rag_result(f"symptoms:{query_hash}", content)
        
        return content

    def perform_triage(self, consultation_data: dict) -> dict:
        """
        Final medical reasoning using symptoms, image analysis, and RAG.
        Returns reasoning trace for explainability.
        """
        symptoms = str(consultation_data.get("symptoms", ""))
        history = self.search_medical_knowledge(symptoms)
        
        prompt = f"""
        Analyze the following triage case using WHO guidelines:
        Context: {history}
        
        Patient Symptoms: {symptoms}
        Image Analysis: {consultation_data.get('image_analysis')}
        
        Provide:
        1. Urgency Level (EMERGENCY, HIGH, MODERATE, LOW)
        2. Possible Conditions (List)
        3. Recommendation
        4. Evidence (Extract 3 specific reasons from symptoms, images, or guidelines)
        5. Confidence Breakdown (Score each from 0.0 to 1.0):
           - symptom_match: based on description
           - image_analysis: based on visual evidence
           - rag_similarity: based on medical guidelines
        
        Return JSON format:
        {{
            "urgency_level": "...",
            "possible_conditions": [...],
            "recommendation": "...",
            "evidence": [...],
            "confidence": 0.0,
            "confidence_breakdown": {{
                "symptom_match": 0.0,
                "image_analysis": 0.0,
                "rag_similarity": 0.0
            }}
        }}
        """
        
        start_time = datetime.utcnow()
        
        try:
            response = self.client.converse(
                modelId=self.model_id,
                messages=[{"role": "user", "content": [{"text": prompt}]}],
                inferenceConfig={"maxTokens": 1000, "temperature": 0}
            )
            output = response["output"]["message"]["content"][0]["text"]
            json_start = output.find("{")
            json_end = output.rfind("}") + 1
            result = json.loads(output[json_start:json_end])
            
            # Traceability: Add model version
            result["model_version"] = self.model_id
            
            log_event("reasoning_complete", status="success", model=self.model_id)
            return result
        except Exception as e:
            log_event("reasoning_error", error=str(e))
            return {
                "urgency_level": "MODERATE", 
                "possible_conditions": [], 
                "recommendation": "Visit PHC for assessment.",
                "evidence": ["AI reasoning failed", "Fallback recommendation used"]
            }
