import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const NovaCounter = () => {
  const { t } = useLanguage();
  const [count, setCount] = useState(1180);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center gap-1">
      <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-1">
        AI Consultations Today
      </p>
      <motion.div
        key={count}
        initial={{ scale: 1.1, opacity: 0.5 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-3xl font-black text-foreground tabular-nums tracking-tight"
      >
        {count.toLocaleString()}
      </motion.div>
    </div>
  );
};

export default NovaCounter;
