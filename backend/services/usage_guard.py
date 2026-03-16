from datetime import datetime
from backend.services.redis_service import get_redis_client # type: ignore
from backend.services.logger import log_event # type: ignore

MAX_CONSULTATIONS_PER_DAY = 200

def check_usage_limit() -> bool:
    """
    Checks if the daily consultation limit has been reached.
    Uses Redis to track usage with 24h expiration.
    """
    try:
        client = get_redis_client()
        if not client: return False
        
        today = datetime.utcnow().strftime("%Y-%m-%d")
        key = f"usage:consultations:{today}"
        
        count = client.get(key)
        if count and int(count) >= MAX_CONSULTATIONS_PER_DAY:
            log_event("usage_limit_hit", count=count)
            return True
            
        return False
    except Exception as e:
        log_event("usage_guard_error", error=str(e))
        return False

def increment_usage():
    """Increments the daily consultation counter."""
    try:
        client = get_redis_client()
        if not client: return
        
        today = datetime.utcnow().strftime("%Y-%m-%d")
        key = f"usage:consultations:{today}"
        
        pipeline = client.pipeline()
        pipeline.incr(key)
        pipeline.expire(key, 86400) # 24 hours
        pipeline.execute()
    except Exception as e:
        log_event("usage_increment_error", error=str(e))
