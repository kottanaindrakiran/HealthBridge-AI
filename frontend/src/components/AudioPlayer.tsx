import { Play, Pause } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const AudioPlayer = () => {
  const [playing, setPlaying] = useState(false);

  const bars = Array.from({ length: 30 }, (_, i) => {
    const h = Math.sin(i * 0.5) * 50 + 50;
    return h;
  });

  return (
    <div className="card-surface p-4 flex items-center gap-4">
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setPlaying(!playing)}
        className="w-12 h-12 rounded-full bg-primary flex items-center justify-center flex-shrink-0"
      >
        {playing ? (
          <Pause className="w-5 h-5 text-primary-foreground" />
        ) : (
          <Play className="w-5 h-5 text-primary-foreground ml-0.5" />
        )}
      </motion.button>
      <div className="flex items-end gap-0.5 h-8 flex-1">
        {bars.map((h, i) => (
          <div
            key={i}
            className="bg-primary/60 rounded-full flex-1 min-w-[2px]"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <span className="text-sm text-muted-foreground whitespace-nowrap">1:24</span>
    </div>
  );
};

export default AudioPlayer;
