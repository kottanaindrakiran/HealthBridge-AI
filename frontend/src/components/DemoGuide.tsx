import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const DemoGuide = () => {
  const { t } = useLanguage();

  const steps = [
    { num: 1, text: t("demoStep1") },
    { num: 2, text: t("demoStep2") },
    { num: 3, text: t("demoStep3") },
    { num: 4, text: t("demoStep4") },
    { num: 5, text: t("demoStep5") },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed top-16 right-4 z-50 w-[180px] card-surface p-3 rounded-xl shadow-lg"
    >
      <p className="text-[10px] font-semibold text-primary uppercase tracking-wider mb-2">{t("demoGuide")}</p>
      <div className="space-y-1.5">
        {steps.map((s) => (
          <div key={s.num} className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center flex-shrink-0">
              {s.num}
            </span>
            <span className="text-xs text-muted-foreground">{s.text}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default DemoGuide;
