import { motion } from "framer-motion";
import { Mic, Image as ImageIcon, Brain, Cpu } from "lucide-react";

const steps = [
    { icon: Mic, label: "Voice Understanding", tech: "Amazon Nova Sonic" },
    { icon: ImageIcon, label: "Image Analysis", tech: "Amazon Nova Multimodal" },
    { icon: Brain, label: "Medical Reasoning", tech: "Amazon Nova 2 Lite" },
    { icon: Cpu, label: "Workflow Automation", tech: "Amazon Nova Act" },
];

const AIPipelineCard = () => {
    return (
        <motion.div
            whileHover={{ y: -4 }}
            className="card-surface p-5 bg-primary/5 border-primary/20 transition-all shadow-sm hover:shadow-md"
        >
            <h3 className="text-sm font-bold text-foreground mb-6 flex items-center gap-2">
                ⚡ <span>HealthBridge AI Pipeline</span>
            </h3>

            <div className="space-y-6 relative">
                {/* Connecting Line */}
                <div className="absolute left-4 top-2 bottom-2 w-px bg-primary/20" />

                {steps.map((step, i) => {
                    const Icon = step.icon;
                    return (
                        <div key={i} className="flex items-start gap-4 relative z-10">
                            <div className="w-8 h-8 rounded-full bg-background border border-primary/30 flex items-center justify-center flex-shrink-0 shadow-sm">
                                <Icon className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-foreground leading-none mb-1">{step.label}</p>
                                <p className="text-[10px] text-primary font-bold">{step.tech}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
};

export default AIPipelineCard;
