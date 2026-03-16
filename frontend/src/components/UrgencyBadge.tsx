import { AlertTriangle, AlertCircle, Info, CheckCircle } from "lucide-react";

interface UrgencyBadgeProps {
  level: "EMERGENCY" | "HIGH" | "MODERATE" | "LOW";
}

const config = {
  EMERGENCY: {
    bg: "bg-emergency/20 text-emergency border-emergency/30",
    icon: AlertTriangle,
    label: "EMERGENCY",
  },
  HIGH: {
    bg: "bg-warning/20 text-warning border-warning/30",
    icon: AlertCircle,
    label: "HIGH",
  },
  MODERATE: {
    bg: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    icon: Info,
    label: "MODERATE",
  },
  LOW: {
    bg: "bg-primary/20 text-primary border-primary/30",
    icon: CheckCircle,
    label: "LOW",
  },
};

const UrgencyBadge = ({ level }: UrgencyBadgeProps) => {
  const { bg, icon: Icon, label } = config[level];

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${bg}`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
};

export default UrgencyBadge;
