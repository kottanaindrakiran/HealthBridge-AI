import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Home, Users, Bell, User, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ashaCases } from "@/lib/demoData";

const statusColors: Record<string, string> = {
  Urgent: "text-emergency",
  "Follow-up": "text-warning",
  Stable: "text-primary",
  New: "text-blue-400",
};

const AshaDashboard = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-20">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">{t("ashaDashboard")}</h1>
        <p className="text-sm text-muted-foreground">Kovilur Village · 4 {t("patients").toLowerCase()}</p>
      </div>

      <div className="flex-1 p-4 space-y-4">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/")}
          className="w-full min-h-[56px] rounded-xl bg-primary text-primary-foreground font-semibold text-base flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {t("addNewPatient")}
        </motion.button>

        <div className="grid grid-cols-3 gap-3">
          <div className="card-surface p-3 text-center">
            <p className="text-2xl font-bold text-foreground">4</p>
            <p className="text-xs text-muted-foreground">{t("total")}</p>
          </div>
          <div className="card-surface p-3 text-center">
            <p className="text-2xl font-bold text-emergency">1</p>
            <p className="text-xs text-muted-foreground">{t("urgent")}</p>
          </div>
          <div className="card-surface p-3 text-center">
            <p className="text-2xl font-bold text-warning">1</p>
            <p className="text-xs text-muted-foreground">{t("followUp")}</p>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-foreground">{t("myPatients")}</h2>
        <div className="space-y-3">
          {ashaCases.map((c) => (
            <motion.div
              key={c.id}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="card-surface p-4 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">{c.name}</h3>
                    <span className={`text-xs font-medium ${statusColors[c.status] || "text-muted-foreground"}`}>
                      {c.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{c.condition} · Age {c.age}</p>
                  <p className="text-xs text-muted-foreground mt-1">Last visit: {c.lastVisit}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border flex items-center justify-around py-2 z-40">
        {[
          { icon: Home, label: t("home"), active: true },
          { icon: Users, label: t("patients"), active: false },
          { icon: Bell, label: t("alerts"), active: false },
          { icon: User, label: t("profile"), active: false },
        ].map((item) => (
          <button
            key={item.label}
            className={`flex flex-col items-center gap-1 min-w-[64px] min-h-[48px] justify-center ${item.active ? "text-primary" : "text-muted-foreground"
              }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AshaDashboard;
