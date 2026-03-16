import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Mic, Brain, Image, Cpu, Calendar } from "lucide-react";
import EmergencyBanner from "@/components/EmergencyBanner";
import { useLanguage } from "@/context/LanguageContext";

const pipelineSteps = [
  { icon: Mic, label: "Patient Voice Received", nova: "Nova Sonic" },
  { icon: Cpu, label: "Nova Sonic Speech Recognition", nova: "SOTA Voice AI" },
  { icon: Image, label: "Nova Multimodal Image Analysis", nova: "Vision Analysis" },
  { icon: Brain, label: "Nova 2 Lite Medical Reasoning", nova: "Reasoning AI" },
  { icon: Calendar, label: "Nova Act Appointment Booking", nova: "Action Agent" },
];

const Analyzing = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  const consultationId = location.state?.consultationId;

  useEffect(() => {
    if (!consultationId) {
      // Mock fallback for demo
      const timers: NodeJS.Timeout[] = [];
      pipelineSteps.forEach((_, i) => {
        timers.push(setTimeout(() => {
          setCurrentStep(i);
          if (i > 0) setCompletedSteps((prev) => [...prev, i - 1]);
        }, i * 1000));
      });
      timers.push(
        setTimeout(() => {
          setCompletedSteps((prev) => [...prev, pipelineSteps.length - 1]);
        }, pipelineSteps.length * 1000)
      );
      timers.push(setTimeout(() => navigate("/result"), pipelineSteps.length * 1000 + 800));
      return () => timers.forEach(clearTimeout);
    }

    let pollInterval: NodeJS.Timeout;

    const pollResult = async () => {
      try {
        const res = await fetch(`/api/consultation/result/${consultationId}`);
        const data = await res.json();

        // Update steps based on data fields
        if (data.transcript) setCompletedSteps((prev) => Array.from(new Set([...prev, 0, 1])));
        if (data.image_analysis) setCompletedSteps((prev) => Array.from(new Set([...prev, 2])));
        if (data.urgency_level) {
          setCompletedSteps((prev) => Array.from(new Set([...prev, 3, 4])));
          clearInterval(pollInterval);
          setTimeout(() => navigate("/result", { state: { consultationId } }), 1000);
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    };

    pollInterval = setInterval(pollResult, 2000);
    return () => clearInterval(pollInterval);
  }, [consultationId, navigate]);

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-background pb-20 px-6">
      <div className="flex flex-col items-center gap-6 w-full max-w-sm">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">{t("aiPipeline")}</h2>
        <p className="text-sm text-muted-foreground text-center">{t("poweredByNova")}</p>

        {/* Vertical pipeline */}
        <div className="w-full space-y-1">
          {pipelineSteps.map((step, i) => {
            const done = completedSteps.includes(i);
            const active = i === currentStep && !done;
            const Icon = step.icon;

            return (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: i <= currentStep ? 1 : 0.3, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${done ? "bg-primary/20" : active ? "bg-primary/10" : "bg-secondary"
                    }`}>
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    ) : active ? (
                      <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    ) : (
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                  {i < pipelineSteps.length - 1 && (
                    <div className={`w-0.5 h-4 ${done ? "bg-primary/30" : "bg-border"}`} />
                  )}
                </div>

                <div className="flex-1 py-1">
                  <p className={`text-sm font-medium ${done ? "text-foreground" : "text-muted-foreground"}`}>
                    {step.label}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{step.nova}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <EmergencyBanner />
    </div>
  );
};

export default Analyzing;
