import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Mic, Wifi, WifiOff } from "lucide-react";
import LanguagePicker from "@/components/LanguagePicker";
import EmergencyBanner from "@/components/EmergencyBanner";
import NovaFooter from "@/components/NovaFooter";
import NovaCounter from "@/components/NovaCounter";
import HowItWorks from "@/components/HowItWorks";
import DataPrivacyNotice from "@/components/DataPrivacyNotice";
import DemoGuide from "@/components/DemoGuide";
import { useLanguage } from "@/context/LanguageContext";
import { taglines } from "@/lib/demoData";

const impactStats = [
  { icon: "🏥", stat: "65%", descKey: "impactNoDoctor" },
  { icon: "🕒", stat: "40%", descKey: "impactDelay" },
  { icon: "📞", stat: "3x", descKey: "impactOverload" },
  { icon: "🌍", stat: "10", descKey: "impactLanguages" },
];

const impactDescs: Record<string, Record<string, string>> = {
  en: { impactNoDoctor: "rural areas lack immediate doctor access", impactDelay: "delay care due to distance", impactOverload: "emergency lines overloaded", impactLanguages: "Indian languages supported" },
  te: { impactNoDoctor: "గ్రామీణ ప్రాంతాల్లో డాక్టర్ అందుబాటులో లేరు", impactDelay: "దూరం వల్ల వైద్యం ఆలస్యం", impactOverload: "అత్యవసర లైన్లు ఓవర్‌లోడ్", impactLanguages: "భారతీయ భాషలు మద్దతు" },
  ta: { impactNoDoctor: "கிராமப்புறங்களில் உடனடி மருத்துவர் இல்லை", impactDelay: "தூரம் காரணமாக சிகிச்சை தாமதம்", impactOverload: "அவசர இணைப்புகள் அதிக சுமை", impactLanguages: "இந்திய மொழிகள் ஆதரிக்கப்படுகின்றன" },
  hi: { impactNoDoctor: "ग्रामीण क्षेत्रों में डॉक्टर उपलब्ध नहीं", impactDelay: "दूरी के कारण देखभाल में देरी", impactOverload: "आपातकालीन लाइनें ओवरलोड", impactLanguages: "भारतीय भाषाएं समर्थित" },
  bn: { impactNoDoctor: "গ্রামীণ এলাকায় ডাক্তার নেই", impactDelay: "দূরত্বের কারণে চিকিৎসায় বিলম্ব", impactOverload: "জরুরি লাইন ওভারলোড", impactLanguages: "ভারতীয় ভাষা সমর্থিত" },
  kn: { impactNoDoctor: "ಗ್ರಾಮೀಣ ಪ್ರದೇಶಗಳಲ್ಲಿ ವೈದ್ಯರಿಲ್ಲ", impactDelay: "ದೂರದಿಂದ ಚಿಕಿತ್ಸೆ ವಿಳಂಬ", impactOverload: "ತುರ್ತು ಲೈನ್‌ಗಳು ಓವರ್‌ಲೋಡ್", impactLanguages: "ಭಾರತೀಯ ಭಾಷೆಗಳು ಬೆಂಬಲಿತ" },
  ml: { impactNoDoctor: "ഗ്രാമീണ മേഖലകളിൽ ഡോക്ടർ ഇല്ല", impactDelay: "ദൂരം മൂലം ചികിത്സ വൈകുന്നു", impactOverload: "അടിയന്തര ലൈനുകൾ ഓവർലോഡ്", impactLanguages: "ഇന്ത്യൻ ഭാഷകൾ പിന്തുണ" },
  pa: { impactNoDoctor: "ਪੇਂਡੂ ਖੇਤਰਾਂ ਵਿੱਚ ਡਾਕਟਰ ਉਪਲਬਧ ਨਹੀਂ", impactDelay: "ਦੂਰੀ ਕਾਰਨ ਇਲਾਜ ਵਿੱਚ ਦੇਰੀ", impactOverload: "ਐਮਰਜੈਂਸੀ ਲਾਈਨਾਂ ਓਵਰਲੋਡ", impactLanguages: "ਭਾਰਤੀ ਭਾਸ਼ਾਵਾਂ ਸਮਰਥਿਤ" },
  gu: { impactNoDoctor: "ગ્રામીણ વિસ્તારોમાં ડોક્ટર ઉપલબ્ધ નથી", impactDelay: "અંતરને કારણે સારવારમાં વિલંબ", impactOverload: "ઇમર્જન્સી લાઇન ઓવરલોડ", impactLanguages: "ભારતીય ભાષાઓ સમર્થિત" },
  or: { impactNoDoctor: "ଗ୍ରାମାଞ୍ଚଳରେ ଡାକ୍ତର ଉପಲବ୍ଧ ନାହିଁ", impactDelay: "ଦୂରତା ହେତୁ ଚିକିତ୍ସା ବିଳମ୍ବ", impactOverload: "ଜରୁରୀ ଲାଇନ ଓଭରଲୋଡ", impactLanguages: "ଭାରତୀୟ ଭାଷା ସମର୍ଥିତ" },
};

const Landing = () => {
  const navigate = useNavigate();
  const { t, langCode } = useLanguage();
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [demoMode, setDemoMode] = useState(false);
  const demoRef = useRef(false);
  const taglineKeys = Object.keys(taglines);

  useEffect(() => {
    const interval = setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % taglineKeys.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [taglineKeys.length]);

  useEffect(() => {
    demoRef.current = demoMode;
    if (!demoMode) return;

    // Trigger backend demo simulation
    const runDemo = async () => {
      try {
        await fetch("/api/demo/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scenario: "fever_rash" })
        });
      } catch (err) {
        console.error("Demo simulation failed:", err);
      }
    };
    runDemo();

    const timer = setTimeout(() => {
      if (demoRef.current) navigate("/consult");
    }, 2000);
    return () => clearTimeout(timer);
  }, [demoMode, navigate]);

  const getImpactDesc = (key: string) => {
    return impactDescs[langCode]?.[key] || impactDescs["en"][key];
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-between bg-background relative overflow-hidden pb-20">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Demo Mode Actions */}
      <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-2">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          onClick={() => setDemoMode(!demoMode)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${demoMode
            ? "bg-primary/20 text-primary border-primary/30"
            : "bg-secondary text-muted-foreground border-border"
            }`}
        >
          🔁 Demo {demoMode ? "ON" : "OFF"}
        </motion.button>

        {demoMode && (
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => {
              setDemoMode(false);
              navigate("/");
              window.location.reload();
            }}
            className="px-3 py-1.5 rounded-full text-xs font-bold bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20 transition-colors"
          >
            Reset Demo
          </motion.button>
        )}
      </div>

      {demoMode && <DemoGuide />}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center pt-16 gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Plus className="w-6 h-6 text-primary-foreground" strokeWidth={3} />
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">HealthBridge AI</h1>
        </div>

        <div className="h-8 flex items-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={taglineKeys[taglineIndex]}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="text-muted-foreground text-sm font-medium text-center"
            >
              {taglines[taglineKeys[taglineIndex]]}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-2">
          <NovaCounter />
        </div>
      </motion.div>

      {/* Mic Button */}
      <div className="flex flex-col items-center gap-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.3 }}
          className="relative flex items-center justify-center"
        >
          {/* Pulse Glow */}
          <motion.div
            animate={{
              boxShadow: [
                "0 0 0 0px rgba(20, 184, 166, 0)",
                "0 0 0 20px rgba(20, 184, 166, 0.4)",
                "0 0 0 40px rgba(20, 184, 166, 0)",
              ],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-full"
          />

          <div className="absolute w-[120px] h-[120px] rounded-full border-2 border-primary/30 mic-ripple" />
          <div className="absolute w-[120px] h-[120px] rounded-full border-2 border-primary/20 mic-ripple-delay" />

          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => navigate("/consult")}
            className="relative w-[120px] h-[120px] rounded-full bg-primary flex items-center justify-center shadow-2xl shadow-primary/30 z-10 active:shadow-primary/50"
          >
            <Mic className="w-10 h-10 text-primary-foreground" />
          </motion.button>

          {/* Voice Status Indicator */}
          <div className="absolute -top-12 flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/80 border border-border backdrop-blur-sm shadow-sm">
            <motion.div
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-primary"
            />
            <span className="text-[10px] font-bold text-foreground">Ready to Speak</span>
          </div>
        </motion.div>

        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-muted-foreground text-center font-medium max-w-[240px]">
            Tap the microphone and describe your symptoms in your language.
          </p>

          <div className="flex flex-col items-center gap-1 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 shadow-inner">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1.5">
              🎙 Nova Sonic Voice AI
            </span>
            <span className="text-[10px] text-muted-foreground/80 font-medium">
              Listening in your language
            </span>
          </div>
        </div>
      </div>

      {/* Language Section - Moved up */}
      <div className="w-full flex flex-col items-center mt-6">
        <LanguagePicker />
        <p className="mt-2 text-[10px] text-muted-foreground/60 flex items-center gap-1 font-medium">
          ⚡ Powered by Amazon Nova
        </p>
      </div>

      {/* How It Works */}
      <HowItWorks />

      {/* Impact Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="w-full max-w-md px-4 space-y-4"
      >
        <h2 className="text-sm font-semibold text-muted-foreground text-center uppercase tracking-wider">{t("whyHealthBridge")}</h2>
        <div className="grid grid-cols-2 gap-2">
          {impactStats.map((s, i) => (
            <motion.div
              key={s.descKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              className="card-surface p-3 flex items-start gap-2 shadow-sm"
            >
              <span className="text-lg">{s.icon}</span>
              <div>
                <p className="text-primary font-bold text-sm">{s.stat}</p>
                <p className="text-xs text-muted-foreground leading-tight">{getImpactDesc(s.descKey)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Bottom section */}
      <div className="w-full flex flex-col items-center gap-4 pb-4 px-4">
        {/* Offline/2G badges */}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary border border-border text-xs text-muted-foreground">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
            <Wifi className="w-3 h-3" /> {t("worksOn2G")}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary border border-border text-xs text-muted-foreground">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
            <WifiOff className="w-3 h-3" /> {t("offlineReady")}
          </span>
        </div>

        <DataPrivacyNotice />

        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate("/doctor/dashboard")}
            className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[48px] px-4"
          >
            {t("doctorLogin")}
          </button>
          <button
            onClick={() => navigate("/asha/dashboard")}
            className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[48px] px-4"
          >
            {t("ashaLogin")}
          </button>
        </div>
      </div>

      <NovaFooter />
      <EmergencyBanner />
    </div>
  );
};

export default Landing;
