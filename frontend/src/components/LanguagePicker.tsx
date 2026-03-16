import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { languages } from "@/lib/demoData";

const LanguagePicker = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="w-full overflow-x-auto scrollbar-hide py-2 px-4">
      <div className="flex gap-2 min-w-max">
        {languages.map((lang) => (
          <motion.button
            key={lang}
            whileTap={{ scale: 0.95 }}
            onClick={() => setLanguage(lang)}
            className={`px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all min-h-[44px] ${language === lang
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                : "bg-secondary text-muted-foreground hover:bg-secondary/80"
              }`}
          >
            {lang}
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default LanguagePicker;
