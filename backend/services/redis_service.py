import redis # type: ignore
import json
import time
from backend.config import settings # type: ignore
from backend.services.logger import log_event # type: ignore

# Lazy-loaded Redis client
_redis_client = None

def get_redis_client():
    global _redis_client
    if _redis_client is None:
        try:
            # Handle potential protocol mismatch in .env
            url = settings.UPSTASH_REDIS_REST_URL
            if url and url.startswith("https://"):
                # Warning: redis-py needs redis:// or rediss://. 
                # Upstash REST URL is NOT a Redis protocol URL.
                # In a real app, you'd use the redis-specific URL.
                # For demo, we'll try to convert or fail gracefully.
                url = url.replace("https://", "rediss://")
            
            _redis_client = redis.from_url(
                url,
                password=settings.UPSTASH_REDIS_REST_TOKEN,
                decode_responses=True
            )
        except Exception as e:
            log_event("redis_init_error", error=str(e))
            return None
    return _redis_client

def is_rate_limited(ip_address: str, limit: int = 10, window: int = 60) -> bool:
    """
    Redis-based rate limiter using a sliding window.
    Default: 10 requests per 60 seconds.
    """
    try:
        client = get_redis_client()
        if not client: return False
        key = f"ratelimit:{ip_address}"
        now = time.time()
        
        # Remove old requests
        client.zremrangebyscore(key, 0, now - window)
        
        # Count requests in window
        request_count = client.zcard(key)
        
        if request_count >= limit:
            log_event("rate_limit_exceeded", ip=ip_address, count=request_count)
            return True
            
        # Add current request
        client.zadd(key, {str(now): now})
        client.expire(key, window)
        
        return False
    except Exception as e:
        # Fail open in case of Redis issues for production stability
        log_event("redis_rate_limit_error", error=str(e))
        return False

def cache_rag_result(key: str, value: str, ttl: int = 21600):
    """Cache RAG results for 6 hours."""
    try:
        client = get_redis_client()
        if client:
            client.setex(f"rag:{key}", ttl, value)
    except Exception as e:
        log_event("redis_cache_error", error=str(e))

def get_cached_rag(key: str):
    """Get cached RAG result."""
    try:
        client = get_redis_client()
        if not client: return None
        val = client.get(f"rag:{key}")
        if val:
            client.incr("metrics:rag_cache_hit")
        else:
            client.incr("metrics:rag_cache_miss")
        return val
    except Exception as e:
        log_event("redis_get_cache_error", error=str(e))
        return None

def track_metric(name: str, value: int = 1):
    """Increment a system metric."""
    try:
        client = get_redis_client()
        if client:
            client.incr(f"metrics:{name}", value)
    except Exception as e:
        log_event("metrics_track_error", error=str(e))

def get_metrics():
    """Retrieve all system metrics."""
    try:
        client = get_redis_client()
        if not client: return {}
        keys = ["consultations_today", "rag_cache_hit", "rag_cache_miss", "sms_sent", "outbreak_alerts"]
        metrics = {}
        for k in keys:
            val = client.get(f"metrics:{k}")
            metrics[k] = int(val) if val else 0
            
        # Calculate hit rate
        hits = metrics.get("rag_cache_hit", 0)
        misses = metrics.get("rag_cache_miss", 0)
        total = hits + misses
        
        # Create a result dict that can hold both int and str to satisfy type checkers
        result = {
            **metrics,
            "rag_cache_hit_rate": f"{(hits/total*100):.1f}%" if total > 0 else "0%"
        }
        
        return result
    except Exception as e:
        log_event("metrics_get_error", error=str(e))
        return {}
