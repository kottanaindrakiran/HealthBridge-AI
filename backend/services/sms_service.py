from twilio.rest import Client # type: ignore
from backend.config import settings # type: ignore

class SMSService:
    def __init__(self):
        self.client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        self.from_number = settings.TWILIO_PHONE_NUMBER

    def send_sms(self, to: str, message: str):
        try:
            message = self.client.messages.create(
                body=message,
                from_=self.from_number,
                to=to
            )
            return message.sid
        except Exception as e:
            print(f"Twilio SMS Error: {e}")
            return None
