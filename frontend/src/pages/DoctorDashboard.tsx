import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Users, AlertTriangle, Activity, Clock, Map, TrendingUp, ArrowUp, CheckCircle } from "lucide-react";
import CaseCard from "@/components/CaseCard";
import NovaFooter from "@/components/NovaFooter";
import { doctorCases, outbreak } from "@/lib/demoData";

const tabs = ["All", "Urgent", "Today", "Follow-up"];

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = doctorCases.filter((c) => {
    if (search) return c.name.toLowerCase().includes(search.toLowerCase());
    if (activeTab === "Urgent") return c.urgency === "EMERGENCY" || c.urgency === "HIGH";
    return true;
  });

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      {/* Header */}
      <div className="p-4 lg:p-6 border-b border-border">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-foreground">HealthBridge Doctor Portal</h1>
            <p className="text-sm text-muted-foreground">Dr. Meena Krishnan</p>
          </div>
          <button
            onClick={() => navigate("/doctor/map")}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl bg-secondary"
          >
            <Map className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full p-4 lg:p-6 space-y-6">
        {/* Before vs After Impact Card */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-surface p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            📊 <span>HealthBridge Impact</span>
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Before</p>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li>• Manual triage</li>
                <li>• Paper notes</li>
                <li>• First-come queue</li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-primary uppercase tracking-wider">After</p>
              <ul className="space-y-1.5 text-xs text-foreground">
                <li>✓ AI-prioritized queue</li>
                <li>✓ Auto SOAP notes</li>
                <li>✓ Smart booking</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { icon: Users, label: "Total Patients", value: "127", color: "text-primary" },
            { icon: AlertTriangle, label: "Urgent", value: "3", color: "text-destructive" },
            { icon: Activity, label: "Reviewed Today", value: "12", color: "text-primary" },
            { icon: Clock, label: "Pending", value: "5", color: "text-warning" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              whileHover={{ y: -3, boxShadow: "0 8px 25px -5px hsl(var(--primary) / 0.15)" }}
              className="card-surface p-4 transition-shadow"
            >
              <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}

          <motion.div whileHover={{ y: -3 }} className="card-surface p-4 col-span-2 lg:col-span-1">
            <div className="flex items-center gap-1 mb-1">
              <TrendingUp className="w-4 h-4 text-primary" />
              <ArrowUp className="w-3 h-3 text-primary" />
            </div>
            <p className="text-lg font-bold text-foreground">2.3 min</p>
            <p className="text-[10px] text-muted-foreground">Avg review time</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">vs 18 min manual</p>
            <p className="text-[10px] text-primary font-semibold mt-1">87% time saved</p>
          </motion.div>
        </div>

        {/* Outbreak Alert */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-4 rounded-xl bg-destructive/10 border border-destructive/20"
        >
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            <span className="text-sm font-semibold text-destructive">Outbreak Alert</span>
          </div>
          <p className="text-foreground font-medium">{outbreak.district} — {outbreak.disease}</p>
          <p className="text-sm text-muted-foreground">{outbreak.cases} cases · {outbreak.change} {outbreak.period}</p>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap min-h-[44px] transition-colors ${activeTab === tab
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[48px] rounded-xl bg-secondary text-foreground pl-12 pr-4 text-base outline-none focus:ring-2 focus:ring-primary/50 border border-border"
          />
        </div>

        {/* Cases or Empty State */}
        <div className="space-y-3">
          {filtered.length > 0 ? (
            filtered.map((c) => (
              <CaseCard
                key={c.id}
                name={c.name}
                symptoms={c.symptoms}
                urgency={c.urgency}
                timeAgo={c.timeAgo}
                aiResult={c.aiResult}
                onClick={() => navigate(`/doctor/cases/${c.id}`)}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-surface p-8 flex flex-col items-center text-center gap-3"
            >
              <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-base font-semibold text-foreground">All cases reviewed</h3>
              <p className="text-sm text-muted-foreground">No urgent consultations right now.</p>
            </motion.div>
          )}
        </div>
      </div>

      <NovaFooter />
    </div>
  );
};

export default DoctorDashboard;
