from fastapi import APIRouter, WebSocket, WebSocketDisconnect # type: ignore
from backend.agents.sonic_agent import SonicAgent # type: ignore
from backend.agents.reasoning_agent import ReasoningAgent # type: ignore
from backend.db.supabase import supabase # type: ignore
import json
import asyncio
import time

router = APIRouter()
sonic_agent = SonicAgent()
reasoning_agent = ReasoningAgent()

@router.websocket("/ws/voice/{consultation_id}")
async def websocket_voice_endpoint(websocket: WebSocket, consultation_id: str):
    await websocket.accept()
    print(f"WebSocket connected for consultation {consultation_id}")
    transcript_accumulator = []
    chunk_counter = 0
    
    last_response_time = 0
    
    try:
        while True:
            # Receive message (binary for audio, text for typed chat)
            message = await websocket.receive()
            
            if message["type"] == "websocket.disconnect":
                break
                
            if "bytes" in message:
                # Raw audio chunks are no longer used for STT since we moved to browser SpeechRecognition.
                continue
                
            if "text" in message:
                try:
                    data = json.loads(message["text"])
                    if data.get("type") == "text":
                        user_text = data.get("text", "")
                        transcript_accumulator.append(user_text)
                        
                        # Generate AI Response from the high-accuracy transcript
                        ai_answer = sonic_agent.ask_ai(user_text)
                        
                        # Echo confirmation back to UI
                        await websocket.send_json({
                            "type": "transcript",
                            "text": user_text,
                            "is_final": True
                        })
                        
                        # Send AI answer
                        await websocket.send_json({
                            "type": "ai_response",
                            "text": ai_answer
                        })
                except Exception as e:
                    print(f"WS error: {e}")
            
    except Exception as e:
        print(f"Error in voice WebSocket: {e}")
    finally:
        # Final Processing
        if transcript_accumulator:
            full_transcript = " ".join(transcript_accumulator)
            
            # Extract Symptoms
            symptoms = reasoning_agent.extract_symptoms(full_transcript)
            
            # Update Supabase
            supabase.table("consultations").update({
                "transcript": full_transcript,
                "symptoms": symptoms,
                "status": "ANALYZING"
            }).eq("id", consultation_id).execute()
        
        try:
            await websocket.close()
        except:
            pass
