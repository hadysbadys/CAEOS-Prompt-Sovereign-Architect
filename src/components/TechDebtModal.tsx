import React, { useState, useCallback } from "react";
import { X, AlertTriangle, TrendingDown, CheckCircle2, Loader2, Zap, RefreshCw } from "lucide-react";

interface Props {
  constitution: any;
  blueprint: any;
  projectName: string;
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

interface DebtItem {
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  file?: string;
  fix: string;
  effort: string;
}

interface DebtReport {
  score: number; // 0-100 (higher = more debt)
  items: DebtItem[];
  summary: string;
  estimatedDays: number;
}

const SEVERITY_CONFIG = {
  critical: { color: "#ef4444", bg: "bg-red-500/10 border-red-500/30", label_ar: "حرج", label_en: "Critical", icon: "🔴" },
  high: { color: "#f97316", bg: "bg-orange-500/10 border-orange-500/30", label_ar: "مرتفع", label_en: "High", icon: "🟠" },
  medium: { color: "#f59e0b", bg: "bg-amber-500/10 border-amber-500/30", label_ar: "متوسط", label_en: "Medium", icon: "🟡" },
  low: { color: "#10b981", bg: "bg-emerald-500/10 border-emerald-500/30", label_ar: "منخفض", label_en: "Low", icon: "🟢" },
};

export const TechDebtModal: React.FC<Props> = ({ constitution, blueprint, projectName, locale, onClose, addToast }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<DebtReport | null>(null);

  const analyze = useCallback(async () => {
    setLoading(true);
    setReport(null);
    try {
      const res = await fetch("/api/ai/tech-debt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, blueprint, projectName, locale })
      });
      const data = await res.json();
      setReport(data);
    } catch (e: any) {
      addToast("error", e.message);
    } finally {
      setLoading(false);
    }
  }, [constitution, blueprint, projectName, locale, addToast]);

  const criticalCount = report?.items.filter(i => i.severity === "critical").length || 0;
  const highCount = report?.items.filter(i => i.severity === "high").length || 0;

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="bg-[#05080f] border border-orange-900/40 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[0_0_60px_rgba(249,115,22,0.08)] overflow-hidden">

        <div className="flex items-center justify-between px-5 py-4 border-b border-orange-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center">
              <TrendingDown className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white font-mono">
                {locale === "ar" ? "🔍 محلل الديون التقنية" : "🔍 Tech Debt Analyzer"}
              </h3>
              <p className="text-[10px] text-orange-500/50 font-mono">{projectName}</p>
            </div>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5 space-y-4">
          {!report && !loading && (
            <div className="text-center py-8 space-y-4">
              <AlertTriangle className="h-12 w-12 text-orange-400/40 mx-auto" />
              <p className="text-sm font-mono text-gray-500">
                {locale === "ar"
                  ? "سيحلل الذكاء الاصطناعي هيكل المشروع ويكتشف الديون التقنية المحتملة"
                  : "AI will analyze your project structure and identify potential technical debt"}
              </p>
              <button onClick={analyze} className="mx-auto flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-black font-black text-sm hover:opacity-90 transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] cursor-pointer">
                <Zap className="h-4 w-4" />
                {locale === "ar" ? "🔍 ابدأ التحليل" : "🔍 Start Analysis"}
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-8 space-y-3">
              <Loader2 className="h-10 w-10 text-orange-500 animate-spin mx-auto" />
              <p className="text-sm font-mono text-orange-400/70 animate-pulse">
                {locale === "ar" ? "يحلل المعمارية للديون التقنية..." : "Analyzing architecture for technical debt..."}
              </p>
            </div>
          )}

          {report && (
            <>
              {/* Score */}
              <div className="flex items-center gap-4 p-4 bg-black/30 rounded-xl border border-white/5">
                <div className="relative shrink-0">
                  <svg width="72" height="72" className="-rotate-90">
                    <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                    <circle cx="36" cy="36" r="28" fill="none"
                      stroke={report.score > 60 ? "#ef4444" : report.score > 30 ? "#f59e0b" : "#10b981"}
                      strokeWidth="6" strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 28}
                      strokeDashoffset={2 * Math.PI * 28 * (1 - report.score / 100)}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-lg font-black font-mono" style={{ color: report.score > 60 ? "#ef4444" : report.score > 30 ? "#f59e0b" : "#10b981" }}>{report.score}</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-white mb-1">{locale === "ar" ? "درجة الدين التقني" : "Technical Debt Score"}</p>
                  <p className="text-[10px] font-mono text-gray-500 leading-relaxed">{report.summary}</p>
                  <div className="flex items-center gap-3 mt-2">
                    {criticalCount > 0 && <span className="text-[8px] font-mono text-red-400">🔴 {criticalCount} {locale === "ar" ? "حرج" : "critical"}</span>}
                    {highCount > 0 && <span className="text-[8px] font-mono text-orange-400">🟠 {highCount} {locale === "ar" ? "مرتفع" : "high"}</span>}
                    <span className="text-[8px] font-mono text-gray-700">⏱ ~{report.estimatedDays} {locale === "ar" ? "يوم لإصلاحه" : "days to fix"}</span>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {report.items.map((item, i) => {
                  const cfg = SEVERITY_CONFIG[item.severity];
                  return (
                    <div key={i} className={`p-3 rounded-xl border ${cfg.bg}`}>
                      <div className="flex items-start gap-2">
                        <span className="text-sm shrink-0">{cfg.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-bold font-mono" style={{ color: cfg.color }}>
                              {item.title}
                            </span>
                            {item.file && <span className="text-[8px] font-mono text-gray-700 bg-black/30 px-1.5 py-0.5 rounded truncate max-w-28">{item.file}</span>}
                            <span className="ml-auto text-[8px] font-mono text-gray-700">{item.effort}</span>
                          </div>
                          <p className="text-[10px] font-mono text-gray-500 leading-relaxed mb-1">{item.description}</p>
                          <p className="text-[9px] font-mono text-emerald-400/70">✓ {item.fix}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button onClick={analyze} className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 border border-white/10 text-gray-600 text-[10px] font-mono hover:text-gray-400 transition-all cursor-pointer">
                <RefreshCw className="h-3 w-3" /> {locale === "ar" ? "إعادة التحليل" : "Re-analyze"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
