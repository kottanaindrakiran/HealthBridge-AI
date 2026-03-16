import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";

interface ErrorStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

const ErrorState = ({ title, description, actionLabel, onAction }: ErrorStateProps) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="card-surface p-6 flex flex-col items-center text-center gap-3"
  >
    <div className="w-12 h-12 rounded-full bg-warning/15 flex items-center justify-center">
      <AlertTriangle className="w-6 h-6 text-warning" />
    </div>
    <h3 className="text-base font-semibold text-foreground">{title}</h3>
    <p className="text-sm text-muted-foreground">{description}</p>
    {actionLabel && onAction && (
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={onAction}
        className="mt-2 min-h-[44px] px-6 rounded-xl bg-primary text-primary-foreground font-medium text-sm"
      >
        {actionLabel}
      </motion.button>
    )}
  </motion.div>
);

export default ErrorState;
