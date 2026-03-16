import { useState, useEffect } from "react";
import { Wifi, WifiOff } from "lucide-react";

const ConnectivityIndicator = () => {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return (
    <div className="fixed top-4 right-4 z-40 flex flex-col items-end gap-1">
      <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium border ${
        online
          ? "bg-primary/10 text-primary border-primary/20"
          : "bg-secondary text-muted-foreground border-border"
      }`}>
        {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
        {online ? "2G Mode" : "Offline"}
      </span>
      <span className="text-[9px] text-muted-foreground">Offline Ready</span>
    </div>
  );
};

export default ConnectivityIndicator;
