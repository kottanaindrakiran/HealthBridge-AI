import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { translations, langCodeMap } from "@/lib/translations";

interface LanguageContextType {
  language: string;
  langCode: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("hb-lang") || "తెలుగు";
    }
    return "తెలుగు";
  });

  const langCode = langCodeMap[language] || "en";

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    localStorage.setItem("hb-lang", lang);
  };

  const t = (key: string): string => {
    return translations[langCode]?.[key] || translations["en"]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, langCode, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};
