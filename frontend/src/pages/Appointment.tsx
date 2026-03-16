import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Calendar, User, Hash, Navigation, Share2 } from "lucide-react";
import EmergencyBanner from "@/components/EmergencyBanner";
import { useLanguage } from "@/context/LanguageContext";
import { aiResult } from "@/lib/demoData";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const Appointment = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-20">
      <div className="flex-1 p-4 space-y-6">
        {/* Success */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="flex flex-col items-center pt-8 gap-4"
        >
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
            <svg viewBox="0 0 40 40" className="w-10 h-10">
              <path
                d="M10 20 L18 28 L30 12"
                fill="none"
                stroke="hsl(160 64% 40%)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="checkmark-animate"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{t("appointmentBooked")}</h1>
          <p className="text-muted-foreground text-center">{t("appointmentConfirmed")}</p>
        </motion.div>

        {/* Details Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-surface p-5 space-y-4"
        >
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">{t("facility")}</p>
              <p className="text-foreground font-medium">{aiResult.facility}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">{t("dateTime")}</p>
              <p className="text-foreground font-medium">{aiResult.appointmentDate} — {aiResult.appointmentTime}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">{t("doctor")}</p>
              <p className="text-foreground font-medium">{aiResult.doctor}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Hash className="w-5 h-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">{t("tokenNumber")}</p>
              <p className="text-foreground font-bold text-lg">{aiResult.token}</p>
            </div>
          </div>
        </motion.div>

        {/* Map */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="rounded-xl overflow-hidden border border-border h-[200px]"
        >
          <MapContainer
            center={[12.9165, 79.1325]}
            zoom={14}
            scrollWheelZoom={false}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[12.9165, 79.1325]} icon={markerIcon}>
              <Popup>{aiResult.facility}</Popup>
            </Marker>
          </MapContainer>
        </motion.div>

        {/* Buttons */}
        <div className="space-y-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            className="w-full min-h-[52px] rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2"
          >
            <Navigation className="w-5 h-5" />
            {t("getDirections")}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            className="w-full min-h-[52px] rounded-xl bg-secondary text-foreground font-medium flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5" />
            {t("shareWhatsApp")}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/")}
            className="w-full min-h-[52px] rounded-xl border border-border text-foreground font-medium"
          >
            {t("done")}
          </motion.button>
        </div>
      </div>

      <EmergencyBanner />
    </div>
  );
};

export default Appointment;
