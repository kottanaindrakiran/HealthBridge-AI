interface VoiceWaveformProps {
  mode: "listening" | "speaking";
}

const VoiceWaveform = ({ mode }: VoiceWaveformProps) => {
  const bars = [0, 0.15, 0.3, 0.15, 0];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-1.5 h-12">
        {bars.map((delay, i) => (
          <div
            key={i}
            className="w-1.5 bg-primary rounded-full waveform-bar"
            style={{
              height: "100%",
              animationDelay: `${delay}s`,
              animationPlayState: mode === "listening" ? "running" : "paused",
            }}
          />
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {mode === "listening" ? "Listening..." : "Speaking..."}
      </p>
    </div>
  );
};

export default VoiceWaveform;
