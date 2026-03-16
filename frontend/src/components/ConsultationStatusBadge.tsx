import { Clock, CheckCircle2, MessageSquare } from "lucide-react";

export type ConsultationStatus = "WAITING" | "CONFIRMED" | "RESPONDED" | "ACTIVE" | "TRIAGED" | "WAITING_DOCTOR";

interface ConsultationStatusBadgeProps {
    status: ConsultationStatus;
}

const config = {
    WAITING: {
        bg: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
        icon: Clock,
        label: "Waiting for Doctor Review",
    },
    ACTIVE: {
        bg: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        icon: MessageSquare,
        label: "Consultation in Progress",
    },
    TRIAGED: {
        bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        icon: CheckCircle2,
        label: "AI Triage Complete",
    },
    WAITING_DOCTOR: {
        bg: "bg-red-500/10 text-red-500 border-red-500/20",
        icon: Clock,
        label: "Priority Doctor Review",
    },
    CONFIRMED: {
        bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        icon: CheckCircle2,
        label: "Appointment Confirmed",
    },
    RESPONDED: {
        bg: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        icon: MessageSquare,
        label: "Doctor Response Sent",
    },
};

const ConsultationStatusBadge = ({ status }: ConsultationStatusBadgeProps) => {
    const badgeConfig = config[status] || config.WAITING;
    const { bg, icon: Icon, label } = badgeConfig;

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${bg} uppercase tracking-tight`}>
            <Icon className="w-3.5 h-3.5" />
            {label}
        </span>
    );
};

export default ConsultationStatusBadge;
