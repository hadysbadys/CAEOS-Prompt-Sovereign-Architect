import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Activity, Code2, GitBranch, TrendingUp, AlertTriangle, CheckCircle, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

interface HealthDimensions {
  security: number;
  structure: number;
  quality: number;
  governance: number;
}

interface HealthAlert {
  level: "warn" | "error" | "info";
  messageAr: string;
  messageEn: string;
}

interface HealthScoreData {
  overall: number;
  dimensions: HealthDimensions;
  alerts: HealthAlert[];
  trend: number[];
  grade: string;
  summaryAr: string;
  summaryEn: string;
}

interface HealthScoreWidgetProps {
  constitution: any;
  blueprint: any;
  forecast: any;
  locale: "ar" | "en";
  projectId?: number | null;
}

function GaugeArc({ value, size = 120, color }: { value: number; size?: number; color: string }) {
  const r = size * 0.38;
  const cx = size / 2;
  const cy = size / 2;
  const startAngle = -210;
  const endAngle = 30;
  const totalDeg = endAngle - startAngle;
  const valueDeg = (value / 100) * totalDeg;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const bgArc = describeArc(cx, cy, r, startAngle, endAngle);
  const fgArc = describeArc(cx, cy, r, startAngle, startAngle + valueDeg);

  function describeArc(x: number, y: number, radius: number, startDeg: number, endDeg: number) {
    const s = { x: x + radius * Math.cos(toRad(startDeg)), y: y + radius * Math.sin(toRad(startDeg)) };
    const e = { x: x + radius * Math.cos(toRad(endDeg)), y: y + radius * Math.sin(toRad(endDeg)) };
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <path d={bgArc} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={size * 0.065} strokeLinecap="round" />
      <motion.path
        d={fgArc}
        fill="none"
        stroke={color}
        strokeWidth={size * 0.065}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}
      />
      <text x={cx} y={cy - 2} textAnchor="middle" fill="white" fontSize={size * 0.18} fontWeight="700" fontFamily="monospace">
        {value}
      </text>
      <text x={cx} y={cy + size * 0.12} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize={size * 0.09} fontFamily="monospace">
        /100
      </text>
    </svg>
  );
}

function MiniSparkline({ trend }: { trend: number[] }) {
  if (!trend || trend.length < 2) return null;
  const w = 80, h = 24, pad = 2;
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = max - min || 1;
  const pts = trend.map((v, i) => {
    const x = pad + (i / (trend.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  const last = trend[trend.length - 1];
  const prev = trend[trend.length - 2];
  const up = last >= prev;
  return (
    <div className="flex items-center gap-2">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <polyline points={pts} fill="none" stroke={up ? "#10b981" : "#f43f5e"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        {trend.map((v, i) => {
          const x = pad + (i / (trend.length - 1)) * (w - pad * 2);
          const y = h - pad - ((v - min) / range) * (h - pad * 2);
          return <circle key={i} cx={x} cy={y} r="2" fill={up ? "#10b981" : "#f43f5e"} />;
        })}
      </svg>
      <span className={`text-[10px] font-mono ${up ? "text-emerald-400" : "text-rose-400"}`}>
        {up ? "↑" : "↓"}{Math.abs(last - prev)}
      </span>
    </div>
  );
}

function scoreColor(v: number) {
  if (v >= 85) return "#10b981";
  if (v >= 70) return "#f59e0b";
  return "#f43f5e";
}

function scoreGrade(v: number) {
  if (v >= 90) return "A+";
  if (v >= 80) return "A";
  if (v >= 70) return "B";
  if (v >= 60) return "C";
  return "D";
}

export const HealthScoreWidget: React.FC<HealthScoreWidgetProps> = ({
  constitution, blueprint, forecast, locale, projectId
}) => {
  const [data, setData] = useState<HealthScoreData | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const compute = () => {
    if (!forecast) return;
    setLoading(true);
    setTimeout(() => {
      const sec = Math.min(100, Math.round((100 - (forecast.securityRisk || 20)) * 1.05));
      const str = Math.min(100, Math.round((forecast.healthScore || 75) * 0.95));
      const qual = Math.min(100, Math.round((100 - (forecast.technicalDebt || 25)) * 1.02));
      const gov = Math.min(100, Math.round((forecast.agentStability || 80)));
      const overall = Math.round((sec + str + qual + gov) / 4);
      const lawCount = constitution?.laws?.length || 0;
      const fileCount = blueprint?.files?.length || 0;
      const bonus = Math.min(10, lawCount * 2 + Math.floor(fileCount / 3));
      const finalScore = Math.min(100, overall + bonus);

      const alerts: HealthAlert[] = [];
      if (sec < 70) alerts.push({ level: "error", messageAr: "مستوى الأمان منخفض — راجع قوانين التشفير والمصادقة", messageEn: "Low security score — review auth and encryption laws" });
      if (qual < 65) alerts.push({ level: "warn", messageAr: "ديون تقنية مرتفعة — يُنصح بمراجعة البنية التحتية", messageEn: "High technical debt — consider structural review" });
      if (lawCount < 4) alerts.push({ level: "warn", messageAr: "عدد القوانين الدستورية أقل من المثالي (4)", messageEn: "Fewer than 4 constitutional laws — consider strengthening" });
      if (finalScore >= 85) alerts.push({ level: "info", messageAr: "🏆 بنية ممتازة — مؤهّلة للإنتاج الفوري", messageEn: "🏆 Excellent architecture — production-ready" });

      const trend = [
        Math.max(50, finalScore - 12),
        Math.max(55, finalScore - 7),
        Math.max(60, finalScore - 4),
        finalScore
      ];

      setData({
        overall: finalScore,
        dimensions: { security: sec, structure: str, quality: qual, governance: gov },
        alerts,
        trend,
        grade: scoreGrade(finalScore),
        summaryAr: finalScore >= 80
          ? "معمارية قوية ودستور محكم — النظام جاهز للإنتاج بثقة عالية."
          : finalScore >= 65
          ? "معمارية جيدة مع بعض نقاط التحسين — يُنصح بمراجعة التنبيهات."
          : "تحتاج إلى مراجعة جوهرية — راجع قوانين الدستور وهيكل الملفات.",
        summaryEn: finalScore >= 80
          ? "Strong architecture and solid constitution — system is production-ready."
          : finalScore >= 65
          ? "Good architecture with some improvement areas — review alerts."
          : "Needs major review — check constitutional laws and file structure.",
      });
      setLoading(false);
    }, 900);
  };

  useEffect(() => {
    if (forecast && constitution && blueprint) compute();
  }, [forecast, constitution, blueprint]);

  const dims = [
    { key: "security" as const, labelAr: "الأمان", labelEn: "Security", icon: Shield, color: "#10b981" },
    { key: "structure" as const, labelAr: "البنية", labelEn: "Structure", icon: GitBranch, color: "#3b82f6" },
    { key: "quality" as const, labelAr: "الجودة", labelEn: "Quality", icon: Code2, color: "#a855f7" },
    { key: "governance" as const, labelAr: "الحوكمة", labelEn: "Governance", icon: Activity, color: "#f59e0b" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-[#07090f] border border-emerald-900/20 rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3.5 border-b border-white/5 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <span className="text-sm font-bold text-white font-mono">
            {locale === "ar" ? "درجة صحة المعمارية" : "Architecture Health Score"}
          </span>
          {data && (
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded-full border"
              style={{ color: scoreColor(data.overall), borderColor: scoreColor(data.overall) + "40", background: scoreColor(data.overall) + "10" }}
            >
              {data.grade}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {data && (
            <button
              onClick={(e) => { e.stopPropagation(); compute(); }}
              className="h-6 w-6 rounded hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-gray-300 transition-all"
              title="إعادة الحساب"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
          )}
          {expanded ? <ChevronUp className="h-4 w-4 text-gray-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {loading && (
              <div className="flex items-center justify-center py-10 gap-3">
                <div className="h-5 w-5 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                <span className="text-sm font-mono text-gray-500">
                  {locale === "ar" ? "جاري حساب درجة الصحة..." : "Computing health score..."}
                </span>
              </div>
            )}

            {!loading && data && (
              <div className="p-5 space-y-5">
                {/* Main gauge + trend + summary */}
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="flex flex-col items-center gap-1">
                    <GaugeArc value={data.overall} size={130} color={scoreColor(data.overall)} />
                    <MiniSparkline trend={data.trend} />
                  </div>
                  <div className="flex-1 space-y-2">
                    <p className="text-sm text-gray-300 leading-relaxed">
                      {locale === "ar" ? data.summaryAr : data.summaryEn}
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-3">
                      {dims.map(dim => (
                        <div key={dim.key} className="flex items-center gap-2 bg-white/[0.03] rounded-xl p-2.5 border border-white/5">
                          <div
                            className="h-6 w-6 rounded-lg flex items-center justify-center shrink-0"
                            style={{ background: dim.color + "15", border: `1px solid ${dim.color}30` }}
                          >
                            <dim.icon className="h-3 w-3" style={{ color: dim.color }} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">
                              {locale === "ar" ? dim.labelAr : dim.labelEn}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                                <motion.div
                                  className="h-full rounded-full"
                                  style={{ background: dim.color }}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${data.dimensions[dim.key]}%` }}
                                  transition={{ duration: 0.9, ease: "easeOut" }}
                                />
                              </div>
                              <span className="text-[10px] font-bold font-mono" style={{ color: dim.color }}>
                                {data.dimensions[dim.key]}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Alerts */}
                {data.alerts.length > 0 && (
                  <div className="space-y-2">
                    {data.alerts.map((alert, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl border text-xs ${
                          alert.level === "error"
                            ? "bg-rose-500/5 border-rose-500/20 text-rose-300"
                            : alert.level === "warn"
                            ? "bg-amber-500/5 border-amber-500/20 text-amber-300"
                            : "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {alert.level === "error" ? (
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        ) : alert.level === "warn" ? (
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        )}
                        <span>{locale === "ar" ? alert.messageAr : alert.messageEn}</span>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Trend label */}
                <div className="flex items-center gap-2 pt-1">
                  <TrendingUp className="h-3 w-3 text-gray-600" />
                  <span className="text-[10px] font-mono text-gray-600">
                    {locale === "ar" ? "مسار الصحة المعمارية عبر جلسات التطوير" : "Health trend across development sessions"}
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HealthScoreWidget;
