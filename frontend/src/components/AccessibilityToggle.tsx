import { useState } from "react";
import { Accessibility } from "lucide-react";

const AccessibilityToggle = () => {
  const [large, setLarge] = useState(false);

  const toggle = () => {
    setLarge((prev) => {
      const next = !prev;
      document.documentElement.style.fontSize = next ? "20px" : "16px";
      return next;
    });
  };

  return (
    <button
      onClick={toggle}
      aria-label="Toggle large text"
      className={`fixed top-4 left-4 z-40 w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${
        large
          ? "bg-primary/20 border-primary/30 text-primary"
          : "bg-secondary border-border text-muted-foreground"
      }`}
    >
      <Accessibility className="w-4 h-4" />
    </button>
  );
};

export default AccessibilityToggle;
