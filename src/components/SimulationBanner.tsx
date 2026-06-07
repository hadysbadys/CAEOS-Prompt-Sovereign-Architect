import React, { useState } from "react";
import { AlertTriangle, X, Zap } from "lucide-react";

interface SimulationBannerProps {
  locale: "ar" | "en";
  isVisible: boolean;
}

export function SimulationBanner({ locale, isVisible }: SimulationBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (!isVisible || dismissed) return null;

  return (
    <div
      style={{
        background: "linear-gradient(90deg,#f97316 0%,#ef4444 100%)",
        padding: "8px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        zIndex: 100,
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <AlertTriangle size={14} style={{ color: "#fff", flexShrink: 0 }} />
        <span style={{ color: "#fff", fontSize: 12, fontFamily: "Tajawal,sans-serif", fontWeight: 600 }}>
          {locale === "ar"
            ? "⚠️ وضع المحاكاة — الذكاء الاصطناعي يعمل بنتائج توضيحية. أضف DASHSCOPE_API_KEY أو GEMINI_API_KEY في Secrets لتفعيل الذكاء الحقيقي."
            : "⚠️ Simulation Mode — AI returns illustrative results. Add DASHSCOPE_API_KEY or GEMINI_API_KEY in Secrets for real AI."}
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 6, cursor: "pointer", padding: "3px 6px", color: "#fff", display: "flex", alignItems: "center" }}
      >
        <X size={12} />
      </button>
    </div>
  );
}
