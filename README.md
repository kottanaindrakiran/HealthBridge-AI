# HealthBridge AI 🏥

HealthBridge AI is a real-time, AI-powered health triage and consultation platform designed to bridge the gap between patients and primary healthcare facilities. It features a conversational voice assistant for symptom analysis, automated urgency detection, and seamless facility routing based on geographical proximity.

## Architecture

```mermaid
graph TD
    User([User Phase]) -->|Voice/Text Symptoms| Frontend[React Desktop/Mobile UI]
    Frontend --> WS[WebSocket Connection]
    
    WS <--> VoiceBackend[FastAPI Voice Service]
    VoiceBackend --> SpeechRecog[Browser Native Web Speech API]
    VoiceBackend --> NovaSonic[Amazon Nova Sonic Agent]
    
    Frontend -->|Image Upload| HTTP[FastAPI HTTP Service]
    HTTP --> VisionAgent[Amazon Nova Vision Agent]
    
    NovaSonic --> Reasoning[Reasoning Agent]
    VisionAgent --> Reasoning
    
    Reasoning -.->|Triage Logic| SupabaseDB[(Supabase PostgreSQL)]
    Reasoning --> Automation[Emergency/Outbreak Handlers]
    
    SupabaseDB --> Analytics[Analytics Dashboard]
    Automation --> SMS[Twilio SMS Alerts]
```

## Features

- 🎙️ **Real-Time Voice Consultation**: High-accuracy symptom collection using the Web Speech API and Nova Sonic agent.
- 📸 **Vision Analysis**: Support for uploading symptom photos (e.g., rashes, wounds) for deeper AI analysis via Amazon Nova Vision.
- ⚡ **Instant AI Triage**: Immediate severity assessment and personalized recommendations based on WHO guidelines.
- 🏥 **Automated Facility Routing**: Geospatial routing (PostGIS) to the nearest appropriate Primary Health Centre (PHC).
- 🚨 **Emergency Detection**: Automatic SMS alerting via Twilio for critical urgency cases.

## Repository Structure

```
healthbridge-ai/
├── frontend/           # React + Vite frontend UI
├── backend/            # Python FastAPI backend services & AI agents
├── supabase/           # Supabase edge functions & database schemas
├── README.md
├── LICENSE
├── .env.example
├── .gitignore
└── walkthrough.md      # Development progress log
```

## Environment Setup ⚙️

1. Copy `.env.example` to `.env` in the root repository.
2. Fill in the required API keys (AWS Bedrock, Supabase, Twilio).

**Do NOT commit `.env` to version control.**

## How to Run Locally 🚀

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

## Demo Instructions 🎬

1. Start both the frontend and backend servers.
2. Open `http://localhost:8080` (or the port specified by Vite).
3. Click the Microphone to verbally describe your symptoms.
4. If applicable, upload an image when prompted.
5. Review the final AI Triage Analysis and follow the recommended facility guidance.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
