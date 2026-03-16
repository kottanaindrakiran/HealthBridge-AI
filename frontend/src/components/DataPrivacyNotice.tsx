import { Shield } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const DataPrivacyNotice = () => {
  const { t } = useLanguage();

  return (
    <div className="flex items-start gap-2 p-3 rounded-xl bg-secondary/50 border border-border">
      <Shield className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-xs text-muted-foreground leading-relaxed">{t("privacyLine1")}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">{t("privacyLine2")}</p>
      </div>
    </div>
  );
};

export default DataPrivacyNotice;
