import { motion } from "framer-motion";
import { Phone } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const EmergencyBanner = () => {
  const { t } = useLanguage();

  return (
    <motion.a
      href="tel:108"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed bottom-0 left-0 right-0 z-50 emergency-gradient flex items-center justify-center gap-3 py-4 px-6 min-h-[56px] cursor-pointer"
    >
      <Phone className="w-5 h-5 text-emergency-foreground" />
      <span className="text-emergency-foreground font-semibold text-base">
        {t("emergency")}
      </span>
    </motion.a>
  );
};

export default EmergencyBanner;
