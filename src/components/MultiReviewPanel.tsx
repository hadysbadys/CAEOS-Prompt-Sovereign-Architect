import React, { useState } from "react";
import { X, Star, AlertTriangle, CheckCircle, Brain, Zap, Shield, TrendingUp } from "lucide-react";

interface ReviewData {
  reviewer: string;
  modelIcon?: string;
  overallScore?: number;
  verdict?: string;
  summary?: string;
  strengths?: string[];
  weaknesses?: string[];
  riskLevel?: string;
  recommendations?: string[];
  constitutionalCompleteness?: number;
  enforceability?: number;
  error?: string;
  raw?: string;
}

interface ConsensusData {
  score: number | null;
  agreedOnVerdict: boolean;
  verdict: string;
  modelsUsed: number;
  timestamp: string;
}

interface Props {
  constitution: any;
  intent?: string;
  projectName?: string;
  locale?: string;
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

const VERDICT_COLOR: Record<string, string> = {
  EXCELLENT: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  STRONG: "text-green-400 bg-green-500/10 border-green-500/30",
  ADEQUATE: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  NEEDS_WORK: "text-orange-400 bg-orange-500/10 border-orange-500/30",
  WEAK: "text-red-400 bg-red-500/10 border-red-500/30",
  UNKNOWN: "text-gray-400 bg-gray-500/10 border-gray-500/30",
};

const RISK_COLOR: Record<string, string> = {
  LOW: "text-emerald-400",
  MEDIUM: "text-yellow-400",
  HIGH: "text-orange-400",
  CRITICAL: "text-red-400",
};

function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const r = size * 0.4;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e293b" strokeWidth="6" />
      <circle
        cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: "stroke-dasharray 1s ease" }}
      />
      <text x={size/2} y={size/2 + 5} textAnchor="middle" fill={color} fontSize={size * 0.22} fontWeight="bold" fontFamily="monospace">
        {score}
      </text>
    </svg>
  );
}

export default function MultiReviewPanel({ constitution, intent, projectName, locale, onClose, addToast }: Props) {
  const isAr = locale === "ar";
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [consensus, setConsensus] = useState<ConsensusData | null>(null);
  const [selectedTab, setSelectedTab] = useState(0);

  const runReview = async () => {
    setLoading(true);
    setReviews([]);
    setConsensus(null);
    try {
      const res = await fetch("/api/ai/multi-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, intent, projectName, locale }),
      });
      if (!res.ok) throw new Error("Multi-review failed");
      const data = await res.json();
      setReviews(data.reviews || []);
      setConsensus(data.consensus || null);
      addToast("success", isAr ? "✅ المراجعة الثنائية اكتملت" : "✅ Dual-model review complete");
    } catch (err: any) {
      addToast("error", err.message || "Review failed");
    } finally {
      setLoading(false);
    }
  };

  const validReviews = reviews.filter(r => !r.error);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#070f1d] border border-indigo-900/50 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_80px_rgba(99,102,241,0.12)]"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: "Tajawal,sans-serif" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-indigo-900/30">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Brain className="h-4 w-4 text-indigo-400" />
              {isAr ? "المراجعة الدستورية المتعددة النماذج" : "Multi-Model Constitutional Review"}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {isAr ? "Qwen3-Max + Gemini 2.5 يراجعان دستورك بالتوازي ← اتفاق النماذج يُعزَّز الثقة" : "Qwen3-Max + Gemini 2.5 review your constitution in parallel — consensus builds confidence"}
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg border border-indigo-900/40 bg-indigo-950/30 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-5 space-y-5">
          {/* Trigger */}
          {reviews.length === 0 && !loading && (
            <div className="text-center py-10">
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="h-12 w-12 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-2xl">🟠</div>
                <div className="text-gray-500 text-xl font-bold">×</div>
                <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-2xl">🔵</div>
              </div>
              <h3 className="text-white font-bold text-base mb-2">
                {isAr ? "مراجعة بنموذجين ذكاء اصطناعي" : "Dual AI Model Review"}
              </h3>
              <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
                {isAr
                  ? "يراجع Qwen3-Max و Gemini 2.5 Flash دستورك في آنٍ واحد ويصدران حكمًا مشتركًا"
                  : "Qwen3-Max and Gemini 2.5 Flash both review your constitution simultaneously and issue a joint verdict"}
              </p>
              <button
                onClick={runReview}
                className="px-8 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold flex items-center gap-2 mx-auto transition-all cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                {isAr ? "ابدأ المراجعة الثنائية" : "Start Dual Review"}
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-12">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="h-8 w-8 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
                <div className="h-8 w-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" style={{ animationDelay: "0.2s" }} />
              </div>
              <p className="text-gray-400 text-sm">{isAr ? "يراجع النموذجان دستورك بالتوازي…" : "Both models reviewing in parallel…"}</p>
            </div>
          )}

          {/* Consensus Banner */}
          {consensus && (
            <div className={`p-4 rounded-xl border ${VERDICT_COLOR[consensus.verdict] || VERDICT_COLOR.UNKNOWN} flex items-center gap-4`}>
              <div className="text-center shrink-0">
                {consensus.score !== null && <ScoreRing score={consensus.score} size={72} />}
                <div className="text-[10px] text-gray-500 mt-1 font-mono">{isAr ? "اتفاق النماذج" : "Consensus"}</div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded border ${VERDICT_COLOR[consensus.verdict] || ""}`}>{consensus.verdict}</span>
                  {consensus.agreedOnVerdict && (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> {isAr ? "النموذجان متفقان" : "Both models agree"}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-300">
                  {isAr
                    ? `${consensus.modelsUsed} نماذج راجعت الدستور · الدرجة المتوسطة: ${consensus.score ?? "—"}/100`
                    : `${consensus.modelsUsed} models reviewed · Average score: ${consensus.score ?? "—"}/100`}
                </p>
                <p className="text-[10px] text-gray-600 mt-0.5 font-mono">{new Date(consensus.timestamp).toLocaleString()}</p>
              </div>
            </div>
          )}

          {/* Per-model reviews */}
          {reviews.length > 0 && (
            <div>
              {/* Tab bar */}
              <div className="flex gap-2 mb-4">
                {reviews.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedTab(i)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      selectedTab === i
                        ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-300"
                        : "bg-transparent border-gray-800/50 text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    <span>{r.modelIcon || "🤖"}</span>
                    <span className="font-mono">{r.reviewer}</span>
                    {r.error ? <AlertTriangle className="h-3 w-3 text-red-400" /> : r.overallScore !== undefined ? <span className="text-emerald-400">{r.overallScore}</span> : null}
                  </button>
                ))}
              </div>

              {/* Selected review */}
              {reviews[selectedTab] && !reviews[selectedTab].error && (
                <div className="space-y-4">
                  {/* Score row */}
                  <div className="flex items-center gap-4 p-4 bg-[#0d1827]/60 rounded-xl border border-gray-800/50">
                    <ScoreRing score={reviews[selectedTab].overallScore || 0} size={80} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded border ${VERDICT_COLOR[reviews[selectedTab].verdict || "UNKNOWN"]}`}>
                          {reviews[selectedTab].verdict}
                        </span>
                        <span className={`text-xs font-mono ${RISK_COLOR[reviews[selectedTab].riskLevel || "LOW"]}`}>
                          {isAr ? "خطر:" : "Risk:"} {reviews[selectedTab].riskLevel}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300">{reviews[selectedTab].summary}</p>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: isAr ? "اكتمال الدستور" : "Constitutional Completeness", value: reviews[selectedTab].constitutionalCompleteness },
                      { label: isAr ? "قابلية التطبيق" : "Enforceability", value: reviews[selectedTab].enforceability },
                    ].map((m, i) => m.value !== undefined && (
                      <div key={i} className="p-3 bg-[#0d1827]/60 rounded-xl border border-gray-800/50">
                        <div className="text-[10px] text-gray-500 mb-1">{m.label}</div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${m.value}%`, transition: "width 1s ease" }} />
                          </div>
                          <span className="text-xs font-bold text-emerald-400 font-mono">{m.value}%</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Strengths & Weaknesses */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-4 bg-emerald-950/20 rounded-xl border border-emerald-900/30">
                      <div className="text-xs font-bold text-emerald-400 mb-3 flex items-center gap-1.5">
                        <CheckCircle className="h-3.5 w-3.5" /> {isAr ? "نقاط القوة" : "Strengths"}
                      </div>
                      <ul className="space-y-1.5">
                        {(reviews[selectedTab].strengths || []).map((s, i) => (
                          <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                            <span className="text-emerald-500 mt-0.5">•</span> {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 bg-red-950/20 rounded-xl border border-red-900/30">
                      <div className="text-xs font-bold text-red-400 mb-3 flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5" /> {isAr ? "نقاط الضعف" : "Weaknesses"}
                      </div>
                      <ul className="space-y-1.5">
                        {(reviews[selectedTab].weaknesses || []).map((w, i) => (
                          <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                            <span className="text-red-500 mt-0.5">•</span> {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Recommendations */}
                  {(reviews[selectedTab].recommendations || []).length > 0 && (
                    <div className="p-4 bg-indigo-950/20 rounded-xl border border-indigo-900/30">
                      <div className="text-xs font-bold text-indigo-400 mb-3 flex items-center gap-1.5">
                        <TrendingUp className="h-3.5 w-3.5" /> {isAr ? "التوصيات" : "Recommendations"}
                      </div>
                      <ul className="space-y-1.5">
                        {(reviews[selectedTab].recommendations || []).map((rec, i) => (
                          <li key={i} className="text-xs text-gray-300 flex items-start gap-1.5">
                            <span className="text-indigo-400 shrink-0 font-mono">{i+1}.</span> {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {reviews[selectedTab]?.error && (
                <div className="p-4 bg-red-950/20 rounded-xl border border-red-900/30 text-sm text-red-300">
                  <AlertTriangle className="h-4 w-4 inline mr-2" />
                  {reviews[selectedTab].error}
                </div>
              )}
            </div>
          )}

          {/* Re-run button */}
          {reviews.length > 0 && !loading && (
            <div className="text-center pt-2">
              <button
                onClick={runReview}
                className="px-6 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-2 mx-auto"
              >
                <Zap className="h-3.5 w-3.5" />
                {isAr ? "مراجعة جديدة" : "Re-run Review"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
