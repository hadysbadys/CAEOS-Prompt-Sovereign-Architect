import React, { useMemo } from "react";
import { Layers, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

interface Props {
  blueprint: any;
  constitution: any;
  decisions: any[];
  systemType: string;
  locale: "ar" | "en";
}

function calcComplexity(blueprint: any, constitution: any, decisions: any[], systemType: string): {
  score: number;
  level: "low" | "medium" | "high" | "very-high";
  breakdown: { label: string; value: number; max: number }[];
} {
  const fileCount = blueprint?.files?.length || 0;
  const lawCount = constitution?.laws?.length || 0;
  const decisionCount = decisions?.length || 0;

  const st = (systemType || "").toLowerCase();
  let systemScore = 10;
  if (st.includes("enterprise") || st.includes("microservice") || st.includes("distributed")) systemScore = 30;
  else if (st.includes("saas") || st.includes("platform") || st.includes("fullstack")) systemScore = 22;
  else if (st.includes("api") || st.includes("backend") || st.includes("service")) systemScore = 16;

  const fileScore = Math.min(fileCount * 2.5, 30);
  const lawScore = Math.min(lawCount * 6, 24);
  const decisionScore = Math.min(decisionCount * 2.5, 16);

  const total = Math.round(fileScore + lawScore + systemScore + decisionScore);
  const capped = Math.min(total, 100);

  let level: "low" | "medium" | "high" | "very-high" = "low";
  if (capped >= 75) level = "very-high";
  else if (capped >= 50) level = "high";
  else if (capped >= 30) level = "medium";

  return {
    score: capped,
    level,
    breakdown: [
      { label: "Files", value: Math.round(fileScore), max: 30 },
      { label: "Laws", value: Math.round(lawScore), max: 24 },
      { label: "System", value: systemScore, max: 30 },
      { label: "Decisions", value: Math.round(decisionScore), max: 16 },
    ]
  };
}

const LEVEL_CONFIG = {
  "low": { color: "#10b981", bg: "bg-emerald-500/15", border: "border-emerald-500/30", label_ar: "بسيط", label_en: "Low", icon: CheckCircle },
  "medium": { color: "#f59e0b", bg: "bg-amber-500/15", border: "border-amber-500/30", label_ar: "متوسط", label_en: "Medium", icon: TrendingUp },
  "high": { color: "#f97316", bg: "bg-orange-500/15", border: "border-orange-500/30", label_ar: "مرتفع", label_en: "High", icon: AlertTriangle },
  "very-high": { color: "#ef4444", bg: "bg-red-500/15", border: "border-red-500/30", label_ar: "مرتفع جداً", label_en: "Very High", icon: AlertTriangle },
};

export const ComplexityGauge: React.FC<Props> = ({ blueprint, constitution, decisions, systemType, locale }) => {
  const { score, level, breakdown } = useMemo(() =>
    calcComplexity(blueprint, constitution, decisions, systemType),
    [blueprint, constitution, decisions, systemType]
  );

  const cfg = LEVEL_CONFIG[level];
  const Icon = cfg.icon;
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <div className={`${cfg.bg} border ${cfg.border} rounded-2xl p-4 flex flex-col gap-3`}>
      {/* Header */}
      <div className="flex items-center gap-2">
        <Layers className="h-3.5 w-3.5" style={{ color: cfg.color }} />
        <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: cfg.color }}>
          {locale === "ar" ? "درجة التعقيد المعماري" : "Architectural Complexity"}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Circular gauge */}
        <div className="relative shrink-0">
          <svg width="88" height="88" className="-rotate-90">
            <circle cx="44" cy="44" r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
            <circle
              cx="44" cy="44" r="36"
              fill="none"
              stroke={cfg.color}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-black font-mono" style={{ color: cfg.color }}>{score}</span>
            <span className="text-[7px] font-mono text-gray-600">/100</span>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          {/* Level badge */}
          <div className={`flex items-center gap-1.5 w-fit px-2 py-0.5 rounded-full border ${cfg.border} ${cfg.bg}`}>
            <Icon className="h-2.5 w-2.5" style={{ color: cfg.color }} />
            <span className="text-[9px] font-mono font-bold" style={{ color: cfg.color }}>
              {locale === "ar" ? cfg.label_ar : cfg.label_en}
            </span>
          </div>

          {/* Breakdown bars */}
          {breakdown.map((b, i) => (
            <div key={i} className="space-y-0.5">
              <div className="flex items-center justify-between text-[8px] font-mono text-gray-600">
                <span>{b.label}</span>
                <span>{b.value}/{b.max}</span>
              </div>
              <div className="h-1 bg-black/30 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${(b.value / b.max) * 100}%`, background: cfg.color, opacity: 0.7 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Advice */}
      <p className="text-[9px] font-mono text-gray-600 leading-relaxed">
        {score < 30
          ? (locale === "ar" ? "✓ معمارية بسيطة وسهلة الصيانة — مثالية للمشاريع الصغيرة" : "✓ Simple, maintainable architecture — ideal for small projects")
          : score < 50
          ? (locale === "ar" ? "● تعقيد متوسط — مناسب لفريق 2-5 مطورين" : "● Medium complexity — suitable for 2-5 developer team")
          : score < 75
          ? (locale === "ar" ? "⚠ تعقيد مرتفع — يُوصى بـ CI/CD وتوثيق معماري شامل" : "⚠ High complexity — CI/CD and thorough documentation recommended")
          : (locale === "ar" ? "🔴 تعقيد مرتفع جداً — يحتاج فريقاً متخصصاً وخطة مراجعة دورية" : "🔴 Very high complexity — requires specialist team and regular reviews")
        }
      </p>
    </div>
  );
};
