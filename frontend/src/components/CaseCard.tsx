import { motion } from "framer-motion";
import UrgencyBadge from "./UrgencyBadge";
import { ChevronRight } from "lucide-react";

interface CaseCardProps {
  name: string;
  symptoms: string;
  urgency: "EMERGENCY" | "HIGH" | "MODERATE" | "LOW";
  timeAgo: string;
  aiResult: string;
  onClick?: () => void;
}

const urgencyBorder = {
  EMERGENCY: "border-l-emergency",
  HIGH: "border-l-warning",
  MODERATE: "border-l-blue-500",
  LOW: "border-l-primary",
};

const CaseCard = ({ name, symptoms, urgency, timeAgo, aiResult, onClick }: CaseCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 12px 35px -10px hsl(160 64% 40% / 0.2)" }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`card-surface p-4 border-l-4 ${urgencyBorder[urgency]} cursor-pointer transition-colors`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <h3 className="font-semibold text-foreground truncate">{name}</h3>
            <UrgencyBadge level={urgency} />
          </div>
          <p className="text-sm text-muted-foreground mb-1">{symptoms}</p>
          <p className="text-xs text-primary">{aiResult}</p>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </motion.div>
  );
};

export default CaseCard;
