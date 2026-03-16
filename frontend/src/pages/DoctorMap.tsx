import { useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle, Filter, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { doctorCases, outbreak } from "@/lib/demoData";
import NovaFooter from "@/components/NovaFooter";

const clusters = [
  { lat: 12.9165, lng: 79.1325, cases: 47, disease: "Fever", color: "#EF4444", radius: 30 },
  { lat: 12.85, lng: 79.05, cases: 12, disease: "Dengue", color: "#F59E0B", radius: 18 },
  { lat: 12.95, lng: 79.2, cases: 8, disease: "Malaria", color: "#3B82F6", radius: 14 },
  { lat: 13.0, lng: 79.1, cases: 5, disease: "COVID", color: "#8B5CF6", radius: 10 },
];

const trendData = [12, 18, 15, 22, 28, 35, 47];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MapLayers = () => {
  return (
    <>
      <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
      {clusters.map((c, i) => (
        <CircleMarker
          key={i}
          center={[c.lat, c.lng]}
          radius={c.radius}
          pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: 0.3, weight: 2 }}
        >
          <Popup>
            <div className="text-sm">
              <strong>{c.disease}</strong><br />
              {c.cases} cases
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
};

const DoctorMap = () => {
  const navigate = useNavigate();
  const maxVal = Math.max(...trendData);

  return (
    <div className="h-[100dvh] flex flex-col bg-background relative">
      {/* Outbreak Alert Banner */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between z-10"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span className="text-sm font-semibold text-amber-500 uppercase tracking-wider">⚠ Outbreak Warning</span>
          <span className="text-sm text-foreground ml-2 font-medium">Fever spike detected in Vellore district</span>
        </div>
        <div className="text-xs font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded">
          47 cases this week (+340%)
        </div>
      </motion.div>

      <div className="flex-1 relative">
        {/* Sidebar */}
        <motion.div
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          className="absolute top-0 left-0 z-10 w-[300px] max-w-[80vw] h-full bg-background/95 backdrop-blur-sm border-r border-border p-4 space-y-4 overflow-y-auto hidden lg:block"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate("/doctor/dashboard")}
                className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
                title="Back to Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="text-lg font-semibold text-foreground">Disease Surveillance</h2>
            </div>
            <p className="text-sm text-muted-foreground ml-8">Tamil Nadu — Live Data</p>
          </div>

          <div className="card-surface p-4 space-y-2">
            <h3 className="text-sm font-semibold text-foreground">Quick Stats</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><p className="text-muted-foreground">Active Cases</p><p className="text-foreground font-bold">72</p></div>
              <div><p className="text-muted-foreground">Districts</p><p className="text-foreground font-bold">4</p></div>
              <div><p className="text-muted-foreground">Critical</p><p className="text-destructive font-bold">3</p></div>
              <div><p className="text-muted-foreground">Recovered</p><p className="text-primary font-bold">156</p></div>
            </div>
          </div>

          {/* Trend Mini Graph */}
          <div className="card-surface p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Fever Trend (Last 7 Days)</h3>
            </div>
            <div className="flex items-end gap-1.5 h-[60px]">
              {trendData.map((val, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${(val / maxVal) * 100}%` }}
                  transition={{ delay: 0.1 * i, duration: 0.5 }}
                  className="flex-1 rounded-t-sm bg-primary/70 relative group"
                >
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    {val}
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="flex gap-1.5 mt-1">
              {days.map((d) => (
                <span key={d} className="flex-1 text-[9px] text-muted-foreground text-center">{d}</span>
              ))}
            </div>
          </div>

          {/* Outbreak Alert */}
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-xs font-semibold text-destructive">OUTBREAK ALERT</span>
            </div>
            <p className="text-foreground font-medium text-sm">{outbreak.district}</p>
            <p className="text-xs text-muted-foreground">{outbreak.disease} — {outbreak.cases} cases · {outbreak.change}</p>
          </div>

          {/* Filters */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Filters</span>
            </div>
            {["Fever", "Dengue", "Malaria", "COVID"].map((d) => (
              <label key={d} className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-border" />
                {d}
              </label>
            ))}
          </div>
        </motion.div>

        {/* Map */}
        <MapContainer
          center={[12.92, 79.13]}
          zoom={11}
          style={{ height: "100%", width: "100%" }}
          className="z-0"
        >
          <MapLayers />
        </MapContainer>
      </div>
    </div>
  );
};

export default DoctorMap;
