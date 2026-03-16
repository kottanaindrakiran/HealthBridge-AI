import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const HowItWorks = () => {
  const { t } = useLanguage();

  const steps = [
    { icon: "🎤", title: "Step 1", desc: t("step1") },
    { icon: "🧠", title: "Step 2", desc: t("step2") },
    { icon: "🏥", title: "Step 3", desc: t("step3") },
  ];

  return (
    <div className="w-full max-w-md px-4">
      <h2 className="text-sm font-semibold text-muted-foreground text-center uppercase tracking-wider mb-4">{t("howItWorks")}</h2>
      <div className="grid grid-cols-3 gap-3">
        {steps.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.15 }}
            whileHover={{ y: -3 }}
            className="card-surface p-3 flex flex-col items-center text-center gap-2"
          >
            <span className="text-2xl">{s.icon}</span>
            <p className="text-[10px] font-semibold text-primary uppercase">{s.title}</p>
            <p className="text-xs text-muted-foreground leading-tight">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default HowItWorks;
