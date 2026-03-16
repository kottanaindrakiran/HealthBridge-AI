import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Calendar, User, Volume2, AlertTriangle, Loader2 } from "lucide-react";
import UrgencyBadge from "@/components/UrgencyBadge";
import VoicePlaybackCard from "@/components/VoicePlaybackCard";
import AudioPlayer from "@/components/AudioPlayer";
import EmergencyBanner from "@/components/EmergencyBanner";
import NovaFooter from "@/components/NovaFooter";
import AIConfidenceGauge from "@/components/AIConfidenceGauge";
import ConsultationStatusBadge from "@/components/ConsultationStatusBadge";
import SafetyDisclaimer from "@/components/SafetyDisclaimer";
import DataPrivacyNotice from "@/components/DataPrivacyNotice";
import { useLanguage } from "@/context/LanguageContext";
import { patient as mockPatient, aiResult as mockAiResult } from "@/lib/demoData";

const Result = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const consultationId = location.state?.consultationId;

  useEffect(() => {
    if (!consultationId) {
      setData({ ...mockPatient, ...mockAiResult });
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(`/api/consultation/result/${consultationId}`);
        const resultData = await res.json();
        setData(resultData);
      } catch (err) {
        console.error("Fetch result error:", err);
        setData({ ...mockPatient, ...mockAiResult });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [consultationId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background px-6">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium">{t("fetchingResults")}</p>
      </div>
    );
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.15, duration: 0.4 },
    }),
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <button onClick={() => navigate("/")} className="min-h-[48px] min-w-[48px] flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-semibold text-foreground">{t("aiAssessment")}</h1>
          <p className="text-xs text-muted-foreground">{t("stepOf").replace("{n}", "3")}</p>
        </div>
      </div>

      {/* Urgency & Status */}
      <div className="mx-4 mt-4 flex flex-col gap-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-warning/10 border border-warning/20 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <UrgencyBadge level={data.urgency_level || "LOW"} />
            <p className="text-sm text-foreground font-medium">{t("attentionRecommended")}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <ConsultationStatusBadge status={data.status || "WAITING"} />
        </motion.div>
      </div>

      {/* AI Safety Disclaimer */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mx-4 mt-3 p-4 rounded-xl bg-warning/5 border border-warning/30 flex items-start gap-3"
      >
        <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-foreground font-medium leading-snug">{t("aiDisclaimer")}</p>
          <p className="text-xs text-muted-foreground mt-1">{t("aiDisclaimerSub")}</p>
        </div>
      </motion.div>

      <div className="p-4 space-y-4 overflow-y-auto">
        {/* Card 1 */}
        <motion.div custom={0} initial="hidden" animate="visible" variants={cardVariants} className="card-surface p-5">
          <h2 className="text-lg font-semibold text-foreground mb-3">{t("whatWeFound")}</h2>
          <div className="flex flex-wrap gap-2 mb-3">
            {(data.symptoms || []).map((s: any) => (
              <span key={s} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">{s}</span>
            ))}
          </div>
          {data.image_analysis && (
            <div className="p-3 rounded-lg bg-secondary/50 border border-border mt-2">
              <p className="text-xs text-muted-foreground mb-1">Image Analysis</p>
              <p className="text-sm font-medium">{data.image_analysis.detected_condition}</p>
            </div>
          )}
        </motion.div>

        {/* Card 2 */}
        <motion.div custom={1} initial="hidden" animate="visible" variants={cardVariants} className="card-surface p-5">
          <h2 className="text-lg font-semibold text-foreground mb-4">{t("whatThisMightBe")}</h2>
          <div className="space-y-4">
            {(data.possible_conditions || []).map((c: any) => (
              <div key={c}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-foreground font-medium">{c}</span>
                  <span className="text-primary font-semibold">High Match</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `85%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full rounded-full bg-primary"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <AIConfidenceGauge confidence={82} />
            <div className="mt-3 px-2">
              <p className="text-xs text-muted-foreground font-medium mb-1.5">{t("confidenceBased")}</p>
              <ul className="space-y-1">
                <li className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-primary flex-shrink-0" /> {t("symptomMatch")}
                </li>
                {data.image_analysis && (
                  <li className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-primary flex-shrink-0" /> {t("imageAnalysis")}
                  </li>
                )}
                <li className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-primary flex-shrink-0" /> {t("whoGuidelines")}
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Card 3 */}
        <motion.div custom={2} initial="hidden" animate="visible" variants={cardVariants} className="card-surface p-5">
          <h2 className="text-lg font-semibold text-foreground mb-3">{t("whatToDo")}</h2>
          <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 text-foreground text-base">
            {data.recommendation}
          </div>
        </motion.div>

        {/* Card 4 */}
        <motion.div custom={3} initial="hidden" animate="visible" variants={cardVariants} className="card-surface p-5">
          <h2 className="text-lg font-semibold text-foreground mb-4">{t("appointment")}</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
              <span className="text-foreground">{data.facility?.name || "Kovilur PHC"}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-primary flex-shrink-0" />
              <span className="text-foreground">Today — 2:00 PM</span>
            </div>
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-primary flex-shrink-0" />
              <span className="text-foreground">Dr. Selvaraj (On Duty)</span>
            </div>
          </div>
        </motion.div>

        {/* Voice Summary */}
        <motion.div custom={4} initial="hidden" animate="visible" variants={cardVariants}>
          <VoicePlaybackCard
            text={data.recommendation}
            language={data.language}
            autoPlay={true}
          />
        </motion.div>

        <motion.div custom={5} initial="hidden" animate="visible" variants={cardVariants}>
          <SafetyDisclaimer />
        </motion.div>

        <motion.div custom={6} initial="hidden" animate="visible" variants={cardVariants}>
          <DataPrivacyNotice />
        </motion.div>
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-16 left-0 right-0 p-4 bg-background/90 backdrop-blur-sm border-t border-border">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate("/appointment")}
          className="w-full min-h-[52px] rounded-xl bg-primary text-primary-foreground font-semibold text-base"
        >
          {t("bookAppointment")}
        </motion.button>
      </div>

      <EmergencyBanner />
    </div>
  );
};

export default Result;
