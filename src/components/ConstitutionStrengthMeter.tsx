import React, { useMemo } from "react";
import { Shield, Lock, Cpu, BookOpen } from "lucide-react";

interface ConstitutionStrengthMeterProps {
  constitution: { laws?: any[]; hash?: string } | null;
  locale: "ar" | "en";
}

function calcScore(laws: any[]): { total: number; completeness: number; security: number; architecture: number; governance: number } {
  if (!laws || laws.length === 0) return { total: 0, completeness: 0, security: 0, architecture: 0, governance: 0 };
  const securityKeywords = ["security","tls","encrypt","hash","auth","rate limit","sql inject","xss","csrf","jwt","rbac","أمان","تشفير","مصادقة","تحقق","حماية","صلاحيات"];
  const archKeywords = ["database","api","rest","graphql","microservice","cache","queue","redis","postgresql","mongodb","قاعدة","معمارية","خدمة","بنية","طبقة"];
  const govKeywords = ["audit","log","monitor","compliance","regulation","review","governance","review","حوكمة","تدقيق","مراجعة","امتثال","رقابة","سجل"];

  let securityScore = 0, archScore = 0, govScore = 0;
  const totalLaws = Math.max(laws.length, 1);

  for (const law of laws) {
    const text = [law.title, law.titleAr, law.body, law.bodyAr, law.description].filter(Boolean).join(" ").toLowerCase();
    const textLen = text.length;

    const hasSecKey = securityKeywords.some(k => text.includes(k));
    const hasArchKey = archKeywords.some(k => text.includes(k));
    const hasGovKey = govKeywords.some(k => text.includes(k));

    securityScore += hasSecKey ? 25 : 0;
    archScore += hasArchKey ? 25 : 0;
    govScore += hasGovKey ? 25 : 0;

    // Bonus for detail (longer law bodies)
    if (textLen > 120) securityScore += 5;
    if (textLen > 80)  archScore += 5;
    if (textLen > 80)  govScore += 5;
  }

  const completeness = Math.min(100, Math.round((totalLaws / 4) * 100));
  const security     = Math.min(100, Math.round(securityScore / totalLaws));
  const architecture = Math.min(100, Math.round(archScore / totalLaws));
  const governance   = Math.min(100, Math.round(govScore / totalLaws));
  const total        = Math.round((completeness * 0.3 + security * 0.3 + architecture * 0.2 + governance * 0.2));

  return { total, completeness, security, architecture, governance };
}

function GaugeArc({ score }: { score: number }) {
  const radius = 42;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444";

  return (
    <svg width="100" height="56" viewBox="0 0 100 56" style={{ overflow: "visible" }}>
      {/* Background arc */}
      <path
        d={`M 8 50 A ${radius} ${radius} 0 0 1 92 50`}
        fill="none"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth="8"
        strokeLinecap="round"
      />
      {/* Score arc */}
      <path
        d={`M 8 50 A ${radius} ${radius} 0 0 1 92 50`}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1), stroke 0.5s ease" }}
      />
      {/* Center score */}
      <text x="50" y="46" textAnchor="middle" fill={color} fontSize="18" fontWeight="bold" fontFamily="monospace">
        {score}
      </text>
      <text x="50" y="54" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">
        /100
      </text>
    </svg>
  );
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div style={{ height: 4, background: "rgba(255,255,255,0.07)", borderRadius: 2, overflow: "hidden" }}>
      <div
        style={{
          height: "100%",
          width: `${value}%`,
          background: color,
          borderRadius: 2,
          transition: "width 1s cubic-bezier(0.16,1,0.3,1)",
          boxShadow: `0 0 6px ${color}88`
        }}
      />
    </div>
  );
}

export function ConstitutionStrengthMeter({ constitution, locale }: ConstitutionStrengthMeterProps) {
  const laws = constitution?.laws || [];
  const { total, completeness, security, architecture, governance } = useMemo(() => calcScore(laws), [laws]);

  const label = total >= 85
    ? (locale === "ar" ? "دستور قوي جداً ⚡" : "Very Strong Constitution ⚡")
    : total >= 70
    ? (locale === "ar" ? "دستور متين 🏛️" : "Solid Constitution 🏛️")
    : total >= 50
    ? (locale === "ar" ? "دستور متوسط ⚠️" : "Moderate Constitution ⚠️")
    : (locale === "ar" ? "دستور يحتاج تحسين 🔧" : "Needs Improvement 🔧");

  const labelColor = total >= 85 ? "#10b981" : total >= 70 ? "#06b6d4" : total >= 50 ? "#f59e0b" : "#ef4444";

  const dims = [
    { icon: <BookOpen className="h-3 w-3" />, labelAr: "اكتمال القوانين", labelEn: "Completeness", val: completeness, color: "#10b981" },
    { icon: <Lock className="h-3 w-3" />,     labelAr: "غطاء الأمان",    labelEn: "Security",      val: security,     color: "#a855f7" },
    { icon: <Cpu className="h-3 w-3" />,      labelAr: "دقة المعمارية",  labelEn: "Architecture",  val: architecture, color: "#06b6d4" },
    { icon: <Shield className="h-3 w-3" />,   labelAr: "الحوكمة",        labelEn: "Governance",     val: governance,   color: "#f59e0b" },
  ];

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "linear-gradient(135deg,rgba(16,185,129,0.06) 0%,rgba(6,182,212,0.04) 100%)",
        border: "1px solid rgba(16,185,129,0.15)",
      }}
    >
      <div className="flex items-start gap-4">
        {/* Gauge */}
        <div className="flex flex-col items-center shrink-0">
          <GaugeArc score={total} />
          <span style={{ color: labelColor, fontSize: 11, fontWeight: 700, marginTop: 4, textAlign: "center", fontFamily: "Tajawal,sans-serif" }}>
            {label}
          </span>
        </div>

        {/* Dimension bars */}
        <div className="flex-1 space-y-2.5 pt-1">
          <p style={{ color: "#00e5a0", fontSize: 11, fontWeight: 700, fontFamily: "Tajawal,sans-serif", marginBottom: 8, letterSpacing: "0.05em" }}>
            {locale === "ar" ? "قوة الدستور الهندسي" : "Constitutional Strength Score"}
          </p>
          {dims.map((d, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5" style={{ color: d.color }}>
                  {d.icon}
                  <span style={{ fontSize: 10, fontFamily: "Tajawal,sans-serif" }}>{locale === "ar" ? d.labelAr : d.labelEn}</span>
                </div>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: d.color, fontWeight: 700 }}>{d.val}%</span>
              </div>
              <Bar value={d.val} color={d.color} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
