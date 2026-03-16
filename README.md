# HealthBridge AI 🏥



**HealthBridge AI** is a real-time AI healthcare triage platform designed to help rural communities access medical guidance quickly.

The system uses **voice interaction, multimodal analysis, and medical reasoning** powered by Amazon Nova foundation models to assess symptoms and guide patients to the nearest healthcare facility.

Built for the **Amazon Nova AI Hackathon**, HealthBridge AI demonstrates how AI can improve healthcare access for underserved populations.

---

# 🚀 Key Features

### 🎙️ Voice-First Consultation
Patients can describe symptoms using natural speech.  
The system processes audio in real time using **Amazon Nova Sonic**.

### 📸 Medical Image Analysis
Users can upload images (rash, wound, swelling).  
Images are analyzed using **Amazon Nova Multimodal**.

### 🧠 AI Medical Reasoning
Symptoms and image data are evaluated using **Amazon Nova 2 Lite** with WHO guideline RAG retrieval.

### 🏥 Facility Recommendation
Using **PostGIS geospatial search**, the system automatically routes patients to the nearest Primary Health Centre (PHC).

### 🚨 Emergency Detection
Critical symptoms trigger alerts and **SMS notifications via Twilio**.

### 📊 Public Health Monitoring
Anonymized consultation data supports outbreak detection and health analytics.

---

# 🧠 AI Models Used

This project integrates multiple **:contentReference[oaicite:1]{index=1} Nova models**:

| Model | Purpose |
|------|--------|
| Nova Sonic | Speech-to-text & conversational voice interaction |
| Nova Multimodal | Medical image analysis |
| Nova 2 Lite | Medical reasoning & triage |
| Nova Act | Workflow automation |

---

# 🏗 System Architecture

```mermaid
graph TD

User([Patient])

User --> Frontend[Next.js Frontend]

Frontend --> WebSocket[WebSocket Voice Stream]

WebSocket --> Backend[FastAPI Backend]

Backend --> Sonic[Amazon Nova Sonic]
Backend --> Vision[Amazon Nova Multimodal]
Backend --> Reasoning[Amazon Nova 2 Lite]

Reasoning --> DB[(Supabase PostgreSQL + pgvector)]
Reasoning --> PHC[PostGIS Facility Search]

Backend --> SMS[Twilio SMS Alerts]

DB --> Analytics[Outbreak Detection & Analytics]
````

---

# ⚙️ Tech Stack

### Frontend

* Next.js
* TailwindCSS
* Framer Motion
* Web Speech API

### Backend

* FastAPI
* WebSockets
* Python

### AI

* Amazon Nova Sonic
* Amazon Nova Multimodal
* Amazon Nova 2 Lite
* RAG with WHO medical guidelines

### Database

* Supabase PostgreSQL
* pgvector
* PostGIS

### Infrastructure

* Redis (Upstash)
* Twilio SMS
* Railway deployment
* Vercel frontend hosting

---

# 📁 Repository Structure

```
healthbridge-ai
│
├── frontend/           # Next.js frontend application
├── backend/            # FastAPI backend services
├── supabase/           # Database schemas & migrations
│
├── README.md
├── walkthrough.md
├── LICENSE
├── .env.example
└── .gitignore
```

---

# ⚙️ Environment Setup

Copy environment variables template.

```bash
cp .env.example .env
```

Fill in required credentials:

```
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
SUPABASE_URL
SUPABASE_ANON_KEY
TWILIO_ACCOUNT_SID
UPSTASH_REDIS_URL
```

⚠️ Never commit `.env` to GitHub.

---

# 🖥 Running the Project

## Backend

```
cd backend

python -m venv venv
source venv/bin/activate

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend runs at:

```
http://localhost:8000
```

---

## Frontend

```
cd frontend

npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

# 🧪 API Endpoints

| Endpoint                         | Description                |
| -------------------------------- | -------------------------- |
| `/api/status`                    | System status              |
| `/api/health`                    | Backend health check       |
| `/api/metrics`                   | System performance metrics |
| `/api/demo/run`                  | Run simulated consultation |
| `/api/consultation/{id}/explain` | AI reasoning explanation   |

---

# 🎬 Demo Mode

HealthBridge includes a **demo simulation mode** for hackathon judges.

Run:

```
POST /api/demo/run
```

Example request:

```json
{
 "scenario": "fever_rash"
}
```

This executes the entire AI pipeline including:

* Voice interpretation
* Image analysis
* Medical reasoning
* Facility recommendation

---

# 🛡 Responsible AI

HealthBridge includes several safety layers:

* Emergency keyword detection
* AI explainability traces
* Model version tracking
* Audit logging
* Privacy-safe analytics
* Doctor feedback loop

---

# 🌍 Impact

Millions of rural residents lack immediate medical guidance.

HealthBridge AI aims to:

* reduce diagnosis delays
* improve healthcare access
* assist frontline health workers
* support early outbreak detection

---

# 📜 License

This project is licensed under the MIT License.

See the `LICENSE` file for details.

---

# 👨‍💻 Author

**Indrakiran Kottana**

GitHub
[https://github.com/kottanaindrakiran](https://github.com/kottanaindrakiran)

---

# 🏆 Hackathon

Built for the **Amazon Nova AI Hackathon** using Amazon Nova foundation models.

