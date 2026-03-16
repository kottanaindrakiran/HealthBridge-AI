import { ShieldAlert } from "lucide-react";

const SafetyDisclaimer = () => {
    return (
        <div className="mx-4 p-4 rounded-xl border border-border/50 bg-secondary/30 backdrop-blur-sm">
            <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <ShieldAlert className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                    <p className="text-[11px] font-bold text-foreground">Medical Triage Guidance Only</p>
                    <p className="text-[11px] text-muted-foreground leading-normal">
                        HealthBridge AI provides medical triage guidance only.
                        This system does not replace professional medical diagnosis.
                        Always consult a licensed healthcare provider.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SafetyDisclaimer;
