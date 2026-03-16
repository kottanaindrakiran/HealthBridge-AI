import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Mic, Camera } from "lucide-react";
import VoiceWaveform from "@/components/VoiceWaveform";
import EmergencyBanner from "@/components/EmergencyBanner";
import NovaFooter from "@/components/NovaFooter";
import ConnectivityIndicator from "@/components/ConnectivityIndicator";
import { useLanguage } from "@/context/LanguageContext";

const Consult = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<{ role: "ai" | "patient"; text: string }[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [showWaveform, setShowWaveform] = useState(true);
  const [emergencyDetected, setEmergencyDetected] = useState(false);
  const [showLangBadge, setShowLangBadge] = useState(false);
  const [langBadgeVisible, setLangBadgeVisible] = useState(false);

  // Real-time voice state
  const [consultationId] = useState(() => crypto.randomUUID());
  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const connectingRef = useRef(false);
  const [inputText, setInputText] = useState("");

  const speakMessage = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "Hindi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    // 1. Initialize Consultation in DB
    const initConsultation = async () => {
      try {
        await fetch("/api/consultation/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ consultation_id: consultationId }),
        });
        console.log("Consultation initialized in DB:", consultationId);
      } catch (err) {
        console.error("Failed to init consultation:", err);
      }
    };
    initConsultation();

    // 2. Setup WebSocket
    if (connectingRef.current) return;
    connectingRef.current = true;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/api/voice/ws/voice/${consultationId}`;

    console.log("Connecting to voice WebSocket:", wsUrl);
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === "transcript") {
        setMessages((prev) => [...prev, { role: "patient", text: data.text }]);
      } else if (data.type === "ai_response") {
        setMessages((prev) => [...prev, { role: "ai", text: data.text }]);
        setIsListening(false); // Stop listening while AI is speaking
        speakMessage(data.text);

        if (!showLangBadge) {
          setShowLangBadge(true);
          setLangBadgeVisible(true);
          setTimeout(() => setLangBadgeVisible(false), 3000);
        }
      }
    };

    ws.onclose = (e) => {
      console.log(`Voice WS closed: code=${e.code}, reason=${e.reason}, wasClean=${e.wasClean}`);
      connectingRef.current = false;
    };
    ws.onerror = (err) => {
      console.error("Voice WS error:", err);
      connectingRef.current = false;
    };
    wsRef.current = ws;

    return () => {
      ws.close();
      connectingRef.current = false;
    };
  }, [consultationId, language]);

  const handleSendText = () => {
    if (!inputText.trim()) return;

    // Add patient message locally
    setMessages(prev => [...prev, { role: "patient", text: inputText }]);

    // Send to backend via WS if open
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "text", text: inputText }));
    }

    setInputText("");
  };

  useEffect(() => {
    if (isListening) {
      startSpeechRecognition();
    } else {
      stopSpeechRecognition();
    }
  }, [isListening]);

  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("Speech recognition not supported in this browser.");
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === "Hindi" ? "hi-IN" : "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      const lastResult = event.results[event.results.length - 1];
      if (lastResult.isFinal) {
        const transcript = lastResult[0].transcript;
        console.log("Final transcript:", transcript);

        // Add to local chat UI
        setMessages(prev => [...prev, { role: "patient", text: transcript }]);

        // Send to backend via WS for AI response
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: "text", text: transcript }));
        }
      }
    };

    recognition.onerror = (err: any) => {
      console.error("Speech recognition error:", err);
      setIsListening(false);
    };

    recognition.onend = () => {
      // Logic for automatic turn taking if desired, 
      // but for now we follow the user's "click to speak" preference
      setIsListening(false);
    };

    recognition.start();
    (window as any).recognitionInstance = recognition;
  };

  const stopSpeechRecognition = () => {
    const recognition = (window as any).recognitionInstance;
    if (recognition) {
      recognition.stop();
      (window as any).recognitionInstance = null;
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-20">
      <ConnectivityIndicator />

      {/* Emergency Detection Banner */}
      <AnimatePresence>
        {emergencyDetected && (
          <motion.div
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-full bg-destructive p-4 flex items-center justify-between gap-3 z-50"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">🚨</span>
              <div>
                <p className="text-sm font-bold text-destructive-foreground">{t("emergencyDetected")}</p>
                <p className="text-xs text-destructive-foreground/80">{t("call108")}</p>
              </div>
            </div>
            <a href="tel:108" className="px-4 py-2 rounded-lg bg-destructive-foreground text-destructive font-bold text-sm flex-shrink-0">
              Call 108
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <button onClick={() => navigate("/")} className="min-h-[48px] min-w-[48px] flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-semibold text-foreground">{t("healthbridge")}</h1>
          <p className="text-xs text-muted-foreground">{t("stepOf").replace("{n}", "1")}</p>
        </div>
      </div>

      {/* Language Detection Badge */}
      <AnimatePresence>
        {showLangBadge && langBadgeVisible && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mx-4 mt-2 flex justify-center"
          >
            <span className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-medium">
              🎤 Nova Sonic — {language} Detected
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {showWaveform && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 py-6">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
            <VoiceWaveform mode={isListening ? "listening" : "speaking"} />
          </motion.div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex ${msg.role === "ai" ? "justify-start" : "justify-end"}`}
          >
            <div>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-base ${msg.role === "ai"
                ? "bg-primary/15 text-foreground rounded-bl-md"
                : "bg-secondary text-foreground rounded-br-md"
                }`}>
                {msg.text}
              </div>
              {msg.role === "ai" && (
                <p className="text-[10px] text-muted-foreground mt-1 ml-1">Live · Nova 2 Lite</p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Text Input area */}
      <div className="px-4 pb-2">
        <div className="flex items-center gap-2 bg-secondary/50 p-2 rounded-xl border border-border">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendText()}
            placeholder="Type symptoms here..."
            className="flex-1 bg-transparent border-none outline-none text-sm px-2 text-foreground"
          />
          <button
            onClick={handleSendText}
            className="p-2 rounded-lg bg-primary text-primary-foreground disabled:opacity-50"
            disabled={!inputText.trim()}
          >
            <ArrowLeft className="w-4 h-4 rotate-180" />
          </button>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="p-4 border-t border-border flex items-center gap-3 mb-10">
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => setIsListening(!isListening)}
          className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${isListening ? "bg-destructive" : "bg-primary"
            }`}
        >
          <Mic className="w-6 h-6 text-primary-foreground" />
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/upload", { state: { consultationId } })}
          className="flex-1 min-h-[48px] rounded-xl bg-secondary text-foreground font-medium flex items-center justify-center gap-2"
        >
          <Camera className="w-5 h-5" />
          {t("uploadPhoto")}
        </motion.button>
      </div>

      <EmergencyBanner />
    </div>
  );
};

export default Consult;
