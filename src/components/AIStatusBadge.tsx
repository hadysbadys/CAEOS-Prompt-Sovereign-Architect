import React, { useEffect, useState } from "react";

interface StatusData {
  mode: string;
  aiConnected: boolean;
  keysFromEnv: { gemini?: boolean; dashscope?: boolean };
  isBackupActive: boolean;
}

interface AIStatusBadgeProps {
  locale: "ar" | "en";
}

export function AIStatusBadge({ locale }: AIStatusBadgeProps) {
  const [status, setStatus] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStatus = () => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => { setStatus(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !status) return null;

  const isRealAI = !status.isBackupActive && (status.keysFromEnv?.gemini || status.keysFromEnv?.dashscope);
  const isGemini = status.mode?.includes("Gemini");
  const isQwen = status.mode?.includes("Qwen");
  const isSimulation = !isRealAI || status.isBackupActive;

  const config = isSimulation
    ? { dot: "#f97316", bg: "#f9731615", border: "#f9731630", label: locale === "ar" ? "محاكاة" : "Simulate", title: locale === "ar" ? "وضع المحاكاة" : "Simulation Mode" }
    : isGemini
    ? { dot: "#00e5a0", bg: "#00e5a015", border: "#00e5a030", label: "Gemini", title: locale === "ar" ? "Gemini 2.0 Flash نشط" : "Gemini 2.0 Flash Active" }
    : { dot: "#06b6d4", bg: "#06b6d415", border: "#06b6d430", label: "Qwen", title: locale === "ar" ? "Qwen-Max نشط" : "Qwen-Max Active" };

  return (
    <div
      title={config.title}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        background: config.bg,
        border: `1px solid ${config.border}`,
        borderRadius: 20,
        padding: "3px 8px",
        cursor: "default",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: config.dot,
          boxShadow: `0 0 6px ${config.dot}`,
          animation: isSimulation ? "none" : "pulse-dot 2s infinite",
          flexShrink: 0,
        }}
      />
      <span style={{ fontSize: 10, color: config.dot, fontWeight: 700, fontFamily: "monospace", letterSpacing: 0.3 }}>
        {config.label}
      </span>
      <style>{`
        @keyframes pulse-dot {
          0%,100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
