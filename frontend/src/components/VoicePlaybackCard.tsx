import { useState, useEffect } from "react";
import { Play, Pause, Volume2 } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

interface VoicePlaybackCardProps {
    text?: string;
    language?: string;
    autoPlay?: boolean;
}

const VoicePlaybackCard = ({ text, language, autoPlay = false }: VoicePlaybackCardProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const { langCode } = useLanguage();
    const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

    const summaryText = text || "Analysis complete. Please review your triage results.";

    useEffect(() => {
        const u = new SpeechSynthesisUtterance(summaryText);
        u.lang = language === "Hindi" ? "hi-IN" : "en-IN";
        u.onend = () => setIsPlaying(false);
        u.onstart = () => setIsPlaying(true);
        setUtterance(u);

        if (autoPlay) {
            window.speechSynthesis.speak(u);
        }

        return () => {
            window.speechSynthesis.cancel();
        };
    }, [summaryText, language, autoPlay]);

    const handleTogglePlay = () => {
        if (isPlaying) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
        } else if (utterance) {
            window.speechSynthesis.speak(utterance);
            setIsPlaying(true);
        }
    };

    const bars = Array.from({ length: 40 }, (_, i) => ({
        height: Math.random() * 80 + 20,
        delay: i * 0.05,
    }));

    return (
        <div className="card-surface p-5 space-y-4 bg-primary/5 border-primary/20">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <Volume2 className="w-4 h-4 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground text-sm">🎙 Nova Sonic Voice Summary</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-secondary text-[10px] font-medium text-muted-foreground uppercase border border-border">
                    {language || (langCode === "en" ? "English" : langCode.toUpperCase())} detected
                </span>
            </div>

            <div className="p-4 rounded-xl bg-background/50 border border-border/50">
                <p className="text-sm text-foreground italic leading-relaxed">
                    "{summaryText}"
                </p>
            </div>

            <div className="flex items-center gap-4">
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handleTogglePlay}
                    className="w-12 h-12 rounded-full bg-primary flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/20"
                >
                    {isPlaying ? (
                        <Pause className="w-5 h-5 text-primary-foreground" />
                    ) : (
                        <Play className="w-5 h-5 text-primary-foreground ml-0.5" />
                    )}
                </motion.button>

                <div className="flex items-end gap-1 h-10 flex-1 px-2">
                    {bars.map((bar, i) => (
                        <motion.div
                            key={i}
                            animate={isPlaying ? {
                                height: [
                                    `${bar.height}%`,
                                    `${Math.random() * 100}%`,
                                    `${bar.height}%`
                                ]
                            } : { height: "20%" }}
                            transition={{
                                duration: 0.8,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: bar.delay
                            }}
                            className="bg-primary/40 rounded-full flex-1 min-w-[3px]"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VoicePlaybackCard;
