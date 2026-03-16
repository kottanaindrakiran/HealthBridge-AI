import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, CheckCircle2 } from "lucide-react";

const steps = [
  "Understanding your symptoms",
  "Analyzing your photo",
  "Checking medical guidelines",
  "Finding nearby clinics",
];

interface LoadingAnalysisProps {
  onComplete?: () => void;
}

const LoadingAnalysis = ({ onComplete }: LoadingAnalysisProps) => {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];
    steps.forEach((_, i) => {
      timers.push(
        setTimeout(() => {
          setCurrentStep(i);
          if (i > 0) {
            setCompletedSteps((prev) => [...prev, i - 1]);
          }
        }, i * 1200)
      );
    });
    timers.push(
      setTimeout(() => {
        setCompletedSteps((prev) => [...prev, steps.length - 1]);
        onComplete?.();
      }, steps.length * 1200)
    );
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center gap-8 px-6">
      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
      <h2 className="text-xl font-semibold text-foreground">Analyzing...</h2>
      <div className="w-full max-w-sm space-y-4">
        <AnimatePresence>
          {steps.map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: i <= currentStep ? 1 : 0.3, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              className="flex items-center gap-3"
            >
              {completedSteps.includes(i) ? (
                <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
              ) : i === currentStep ? (
                <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-border flex-shrink-0" />
              )}
              <span className={`text-base ${completedSteps.includes(i) ? "text-foreground" : "text-muted-foreground"}`}>
                {step}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LoadingAnalysis;
