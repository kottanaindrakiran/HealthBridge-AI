import { Play, Image, Brain, Calendar, CheckCircle } from "lucide-react";

const steps = [
    { icon: Play, label: "Voice Consultation", status: "completed" },
    { icon: Image, label: "Image Uploaded", status: "completed" },
    { icon: Brain, label: "AI Triage Generated", status: "completed" },
    { icon: Calendar, label: "Appointment Booked", status: "completed" },
    { icon: CheckCircle, label: "Doctor Review Pending", status: "current" },
];

const ConsultationTimeline = () => {
    return (
        <div className="card-surface p-5">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Consultation Timeline</h3>
            <div className="space-y-4">
                {steps.map((step, i) => {
                    const Icon = step.icon;
                    const isCurrent = step.status === "current";
                    const isCompleted = step.status === "completed";

                    return (
                        <div key={i} className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${isCompleted ? "bg-primary/20 border-primary/30 text-primary" :
                                        isCurrent ? "bg-primary text-primary-foreground border-primary" :
                                            "bg-secondary border-border text-muted-foreground"
                                    }`}>
                                    <Icon className="w-4 h-4" />
                                </div>
                                {i < steps.length - 1 && (
                                    <div className={`w-px h-6 my-1 ${isCompleted ? "bg-primary/30" : "bg-border"}`} />
                                )}
                            </div>
                            <div className="flex-1 pt-1">
                                <p className={`text-sm font-medium ${isCurrent ? "text-foreground" : "text-muted-foreground"}`}>
                                    {step.label}
                                </p>
                                {isCurrent && (
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary mt-1">
                                        Live
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ConsultationTimeline;
