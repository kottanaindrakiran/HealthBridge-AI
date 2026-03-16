import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, Edit, Mic, Calendar, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import UrgencyBadge from "@/components/UrgencyBadge";
import NovaTransparencyCard from "@/components/NovaTransparencyCard";
import NovaFooter from "@/components/NovaFooter";
import ConsultationTimeline from "@/components/ConsultationTimeline";
import AIPipelineCard from "@/components/AIPipelineCard";
import ConsultationStatusBadge from "@/components/ConsultationStatusBadge";
import { doctorCases, aiResult, patient } from "@/lib/demoData";

const explainabilityItems = [
  { label: "Symptoms Detected", value: "Fever (3 days), Maculopapular rash (spreading pattern)" },
  { label: "Image Findings", value: "Rash morphology consistent with viral exanthem; Koplik spots suspected" },
  { label: "Age Risk Factor", value: "8 years — unvaccinated pediatric age group (high risk)" },
  { label: "WHO Guideline Match", value: "ICD-10 B05 — Measles clinical criteria met (fever + rash + cough/coryza)" },
  { label: "AI Confidence", value: "78% — Primary: Measles | Differential: Rubella (45%)" },
];

const DoctorCaseReview = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [showTranscript, setShowTranscript] = useState(false);
  const [showExplainability, setShowExplainability] = useState(false);
  const [approved, setApproved] = useState(false);
  const caseData = doctorCases.find((c) => c.id === id) || doctorCases[0];

  if (approved) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-background p-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Case Approved</h1>
          <p className="text-muted-foreground text-center">Assessment has been approved and sent to the patient.</p>
          <button
            onClick={() => navigate("/doctor/dashboard")}
            className="mt-4 min-h-[48px] px-8 rounded-xl bg-primary text-primary-foreground font-semibold"
          >
            Back to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <button onClick={() => navigate("/doctor/dashboard")} className="min-h-[48px] min-w-[48px] flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-semibold text-foreground">Case Review</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-muted-foreground">{caseData.name}</p>
            <span className="text-muted-foreground/30 text-[10px]">•</span>
            <ConsultationStatusBadge status="WAITING" />
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto p-4 lg:p-6 lg:grid lg:grid-cols-2 lg:gap-6 space-y-4 lg:space-y-0">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Patient Info */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-foreground">Patient Information</h2>
              <UrgencyBadge level={caseData.urgency} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-muted-foreground">Name</p><p className="text-foreground font-medium">{caseData.name}</p></div>
              <div><p className="text-muted-foreground">Age/Gender</p><p className="text-foreground font-medium">{caseData.age} / {caseData.gender}</p></div>
              <div><p className="text-muted-foreground">Village</p><p className="text-foreground font-medium">{caseData.village}</p></div>
              <div><p className="text-muted-foreground">Reported</p><p className="text-foreground font-medium">{caseData.timeAgo}</p></div>
            </div>
          </div>

          {/* Symptoms */}
          <div className="card-surface p-5">
            <h2 className="text-lg font-semibold text-foreground mb-3">Symptoms</h2>
            <div className="flex flex-wrap gap-2">
              {patient.symptoms.map((s) => (
                <span key={s} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">{s}</span>
              ))}
            </div>
          </div>

          {/* Transcript */}
          <div className="card-surface p-5">
            <button
              onClick={() => setShowTranscript(!showTranscript)}
              className="w-full flex items-center justify-between min-h-[48px]"
            >
              <h2 className="text-lg font-semibold text-foreground">Conversation Transcript</h2>
              {showTranscript ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
            </button>
            {showTranscript && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="mt-3 space-y-2 text-sm">
                <p className="text-primary">AI: What symptoms are you experiencing?</p>
                <p className="text-foreground">Patient: My daughter has had fever for 3 days and now has a rash.</p>
                <p className="text-primary">AI: Can you describe the rash? Is it spreading?</p>
                <p className="text-foreground">Patient: Yes, started on face, now on arms.</p>
              </motion.div>
            )}
          </div>

          {/* Consultation Timeline */}
          <ConsultationTimeline />

          {/* Image */}
          <div className="card-surface p-5">
            <h2 className="text-lg font-semibold text-foreground mb-3">Uploaded Image</h2>
            <div className="w-full aspect-video rounded-lg bg-secondary flex items-center justify-center">
              <span className="text-4xl">📷</span>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* SOAP Notes */}
          <div className="card-surface p-5">
            <h2 className="text-lg font-semibold text-foreground mb-4">SOAP Notes</h2>
            <div className="space-y-4">
              {[
                { label: "Subjective", text: "8-year-old female presenting with fever (3 days) and progressive skin rash. Mother reports rash began on face and has spread to arms." },
                { label: "Objective", text: "Photo analysis shows maculopapular rash consistent with viral exanthem. Reported fever duration: 72 hours." },
                { label: "Assessment", text: "Primary: Measles (78% confidence). Differential: Rubella (45%)." },
                { label: "Plan", text: "Refer to PHC within 24 hours. Isolation from other children. Monitor temperature. Follow-up in 48 hours." },
              ].map((note) => (
                <div key={note.label}>
                  <h3 className="text-sm font-semibold text-primary mb-1">{note.label}</h3>
                  <p className="text-sm text-muted-foreground">{note.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* AI Confidence */}
          <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">AI Analysis</h2>
              <span className="px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold">AI Confidence: 78%</span>
            </div>
            <div className="space-y-3">
              {aiResult.conditions.map((c) => (
                <div key={c.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground">{c.name}</span>
                    <span className="text-primary font-medium">{c.confidence}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${c.confidence}%` }}
                      transition={{ duration: 1 }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Explainability Section */}
          <div className="card-surface p-5">
            <button
              onClick={() => setShowExplainability(!showExplainability)}
              className="w-full flex items-center justify-between min-h-[48px]"
            >
              <h2 className="text-base font-semibold text-foreground">🧠 How AI Reached This Conclusion</h2>
              {showExplainability ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
            </button>
            {showExplainability && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="mt-3 space-y-3"
              >
                {explainabilityItems.map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.value}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* Nova Transparency */}
          <AIPipelineCard />

          {/* Actions */}
          <div className="card-surface p-5 space-y-3">
            <h2 className="text-lg font-semibold text-foreground mb-2">Actions</h2>
            <button
              onClick={() => setApproved(true)}
              className="w-full min-h-[48px] rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" /> Approve Assessment
            </button>
            <button className="w-full min-h-[48px] rounded-xl bg-secondary text-foreground font-medium flex items-center justify-center gap-2">
              <Edit className="w-5 h-5" /> Modify Assessment
            </button>
            <button className="w-full min-h-[48px] rounded-xl bg-secondary text-foreground font-medium flex items-center justify-center gap-2">
              <Mic className="w-5 h-5" /> Record Voice Note
            </button>
            <button className="w-full min-h-[48px] rounded-xl bg-secondary text-foreground font-medium flex items-center justify-center gap-2">
              <Calendar className="w-5 h-5" /> Schedule Follow-up
            </button>
            <button className="w-full min-h-[48px] rounded-xl bg-destructive/15 text-destructive font-semibold flex items-center justify-center gap-2 border border-destructive/30">
              <AlertTriangle className="w-5 h-5" /> Flag Emergency
            </button>
          </div>
        </div>
      </div>

      <NovaFooter />
    </div>
  );
};

export default DoctorCaseReview;
