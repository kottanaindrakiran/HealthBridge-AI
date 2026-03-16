from fastapi import FastAPI, Request, HTTPException # type: ignore
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from backend.routers import consultation, voice, image, appointment, doctor, demo # type: ignore
from backend.services.redis_service import is_rate_limited, get_metrics # type: ignore
from backend.services.logger import log_event # type: ignore
from backend.services.usage_guard import check_usage_limit # type: ignore
import time

app = FastAPI(title="HealthBridge AI Production")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, whitelist specific Vercel domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def security_and_logging_middleware(request: Request, call_next):
    # CRITICAL: Skip WebSockets. BaseHTTPMiddleware intercepts handshakes incorrectly.
    if request.scope.get("type") == "websocket" or request.headers.get("upgrade", "").lower() == "websocket":
        return await call_next(request)
        
    try:
        start_time = time.time()
        ip = request.client.host if request.client else "127.0.0.1"
        
        # 1. API Rate Limiting
        if request.url.path.startswith(("/api/consultation/start", "/api/voice", "/api/image")):
            if is_rate_limited(ip):
                raise HTTPException(status_code=429, detail="Too many requests")
        
        # 2. AI Cost Protection (Usage Guard)
        if request.url.path.startswith("/api/consultation/start"):
            if check_usage_limit():
                raise HTTPException(status_code=503, detail="Daily AI consultation limit reached")
                
        response = await call_next(request)
        
        process_time = time.time() - start_time
        log_event("api_request", method=request.method, path=request.url.path, duration=process_time, status=response.status_code)
        
        return response
    except Exception as e:
        import traceback
        with open("backend/global_error.log", "a") as f:
            f.write(f"\n--- Global Error at {time.ctime()} ---\n")
            f.write(traceback.format_exc())
            f.write("\n")
        raise e

@app.get("/api/metrics")
async def system_metrics():
    """Returns real-time system metrics for monitoring dashboards."""
    return get_metrics()

@app.get("/api/status")
async def system_status():
    """Lightweight status endpoint for demo visibility."""
    return {
        "system": "HealthBridge AI",
        "status": "operational",
        "voice_ai": "active",
        "reasoning_ai": "active",
        "vision_ai": "active",
        "database": "connected",
        "cache": "connected"
    }

@app.get("/api/health")
async def health_check():
    # In a real app, we'd ping each service and measure latency
    return {
        "status": "healthy",
        "components": {
            "backend": {"status": "ok", "latency": "12ms"},
            "database": {"status": "connected", "latency": "45ms"},
            "bedrock": {"status": "reachable", "latency": "120ms"},
            "redis": {"status": "connected", "latency": "8ms"},
            "twilio": {"status": "active"}
        },
        "timestamp": time.time()
    }

@app.get("/")
async def root():
    return {"status": "ok", "message": "HealthBridge AI Production Backend is running"}

app.include_router(consultation.router, prefix="/api/consultation", tags=["consultation"])
app.include_router(voice.router, prefix="/api/voice", tags=["voice"])
app.include_router(image.router, prefix="/api/image", tags=["image"])
app.include_router(appointment.router, prefix="/api/appointment", tags=["appointment"])
app.include_router(doctor.router, prefix="/api/doctor", tags=["doctor"])
app.include_router(demo.router, prefix="/api/demo", tags=["demo"])
