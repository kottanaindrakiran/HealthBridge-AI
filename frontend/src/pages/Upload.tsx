import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Camera, Image, Upload, Loader2 } from "lucide-react";
import EmergencyBanner from "@/components/EmergencyBanner";
import { useLanguage } from "@/context/LanguageContext";

const UploadPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get consultationId from state or URL
  const consultationId = location.state?.consultationId || "temp-id";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!fileInputRef.current?.files?.[0]) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", fileInputRef.current.files[0]);
    formData.append("consultation_id", consultationId);

    try {
      const res = await fetch("/api/image/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      console.log("Analysis results:", data);
      navigate("/analyzing", { state: { consultationId } });
    } catch (err) {
      console.error("Upload error:", err);
      // Fallback for demo
      navigate("/analyzing", { state: { consultationId } });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background pb-20">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <button onClick={() => navigate("/consult")} className="min-h-[48px] min-w-[48px] flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-semibold text-foreground">{t("uploadPhoto")}</h1>
          <p className="text-xs text-muted-foreground">{t("stepOf").replace("{n}", "2")}</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />

        {!preview ? (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => fileInputRef.current?.click()}
              className="w-full max-w-sm aspect-square rounded-2xl border-2 border-dashed border-primary/50 flex flex-col items-center justify-center gap-4 bg-primary/5 cursor-pointer"
            >
              <Upload className="w-12 h-12 text-primary/60" />
              <p className="text-muted-foreground text-base text-center">
                {t("uploadPrompt")}
              </p>
            </motion.div>

            <div className="w-full max-w-sm space-y-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[52px] rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2"
              >
                <Camera className="w-5 h-5" />
                {t("openCamera")}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[52px] rounded-xl bg-secondary text-foreground font-medium flex items-center justify-center gap-2"
              >
                <Image className="w-5 h-5" />
                {t("chooseGallery")}
              </motion.button>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-sm flex flex-col items-center gap-6"
          >
            <div className="w-full aspect-square rounded-2xl bg-secondary flex items-center justify-center overflow-hidden">
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            </div>
            <p className="text-sm text-primary font-medium">{t("photoCaptured")}</p>
            <div className="w-full space-y-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleUpload}
                disabled={isUploading}
                className="w-full min-h-[52px] rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2"
              >
                {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : t("continue")}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => { setPreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                disabled={isUploading}
                className="w-full min-h-[52px] rounded-xl bg-secondary text-foreground font-medium"
              >
                {t("retake")}
              </motion.button>
            </div>
          </motion.div>
        )}

        <button
          onClick={() => navigate("/analyzing", { state: { consultationId } })}
          className="text-sm text-muted-foreground hover:text-primary transition-colors min-h-[48px]"
        >
          {t("skipStep")}
        </button>
      </div>

      <EmergencyBanner />
    </div>
  );
};

export default UploadPage;
