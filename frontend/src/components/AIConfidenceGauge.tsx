import { motion } from "framer-motion";

interface AIConfidenceGaugeProps {
  confidence: number;
}

const AIConfidenceGauge = ({ confidence }: AIConfidenceGaugeProps) => {
  const radius = 60;
  const circumference = Math.PI * radius;
  const offset = circumference - (confidence / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-2"
    >
      <div className="relative w-[140px] h-[80px] overflow-hidden">
        <svg viewBox="0 0 140 80" className="w-full h-full">
          {/* Background arc */}
          <path
            d="M 10 75 A 60 60 0 0 1 130 75"
            fill="none"
            stroke="hsl(var(--secondary))"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Confidence arc */}
          <motion.path
            d="M 10 75 A 60 60 0 0 1 130 75"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-2xl font-bold text-primary"
          >
            {confidence}%
          </motion.span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground font-medium">AI Confidence Score</p>
    </motion.div>
  );
};

export default AIConfidenceGauge;
