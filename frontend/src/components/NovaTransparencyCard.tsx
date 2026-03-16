import { motion } from "framer-motion";

const novaServices = [
  { icon: "🎤", label: "Voice Engine", model: "Nova 2 Sonic" },
  { icon: "🧠", label: "Medical Reasoning", model: "Nova 2 Lite" },
  { icon: "🖼", label: "Image Analysis", model: "Nova Multimodal" },
  { icon: "🤖", label: "Booking Automation", model: "Nova Act" },
];

const NovaTransparencyCard = () => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.4 }}
    className="card-surface p-5"
  >
    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
      ⚡ <span>AI System Transparency</span>
    </h3>
    <p className="text-xs text-muted-foreground mb-3">Powered by Amazon Nova</p>
    <div className="grid grid-cols-2 gap-2">
      {novaServices.map((s) => (
        <div key={s.label} className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-secondary/60 border border-border/50">
          <span className="text-sm">{s.icon}</span>
          <div>
            <p className="text-xs text-foreground font-medium leading-tight">{s.label}</p>
            <p className="text-[10px] text-primary font-medium">{s.model}</p>
          </div>
        </div>
      ))}
    </div>
  </motion.div>
);

export default NovaTransparencyCard;
