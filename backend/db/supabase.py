from supabase import create_client, Client # type: ignore
from backend.config import settings # type: ignore

supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
