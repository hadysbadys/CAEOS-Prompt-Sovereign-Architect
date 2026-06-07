import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale, Shield, AlertTriangle, CheckCircle, X, Upload,
  Loader2, ChevronDown, ChevronRight, Gavel, FileCode, Zap,
  Wrench, Copy, Check
} from "lucide-react";

interface Violation {
  law: string;
  violation: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  suggestion: string;
  lineHint?: string;
}

interface JudgeResult {
  compliant: boolean;
  score: number;
  verdict: string;
  violations: Violation[];
  summary: string;
}

interface RepairResult {
  fixedCode: string;
  changesSummary: string;
  changesEn: string;
}

interface JudgePanelProps {
  constitution: any;
  locale: "ar" | "en";
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  onClose: () => void;
}

const SEV_COLORS: Record<string, string> = {
  CRITICAL: "border-red-500/40 bg-red-500/5 text-red-300",
  HIGH:     "border-orange-500/40 bg-orange-500/5 text-orange-300",
  MEDIUM:   "border-yellow-500/40 bg-yellow-500/5 text-yellow-300",
  LOW:      "border-blue-500/40 bg-blue-500/5 text-blue-300",
};

const SEV_BADGE: Record<string, string> = {
  CRITICAL: "bg-red-500/20 text-red-300 border-red-500/30",
  HIGH:     "bg-orange-500/20 text-orange-300 border-orange-500/30",
  MEDIUM:   "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  LOW:      "bg-blue-500/20 text-blue-300 border-blue-500/30",
};

export function JudgePanel({ constitution, locale, addToast, onClose }: JudgePanelProps) {
  const [code, setCode]               = useState("");
  const [judging, setJudging]         = useState(false);
  const [result, setResult]           = useState<JudgeResult | null>(null);
  const [expanded, setExpanded]       = useState<Set<number>>(new Set([0]));
  const [repairing, setRepairing]     = useState<number | null>(null);
  const [repairs, setRepairs]         = useState<Record<number, RepairResult>>({});
  const [showRepair, setShowRepair]   = useState<number | null>(null);
  const [copied, setCopied]           = useState(false);
  const ar = locale === "ar";

  const handleJudge = useCallback(async () => {
    if (!code.trim()) { addToast("error", ar ? "الصق كوداً أولاً" : "Paste code first"); return; }
    if (!constitution) { addToast("error", ar ? "لا يوجد دستور — أكمل المرحلة 4 أولاً" : "No constitution — complete Stage 4 first"); return; }
    setJudging(true);
    setResult(null);
    setRepairs({});
    setShowRepair(null);
    try {
      const res = await fetch("/api/ai/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, constitution }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setResult(data);
      if (data.compliant) {
        addToast("success", ar ? "✅ الكود متوافق دستورياً!" : "✅ Code is constitutionally compliant!");
      } else {
        addToast("warn", ar ? `⚠️ ${data.violations?.length || 0} انتهاك دستوري` : `⚠️ ${data.violations?.length || 0} constitutional violation(s)`);
      }
    } catch (err: any) {
      addToast("error", ar ? "فشل المحكّم — حاول مجدداً" : "Judge failed — try again");
    } finally { setJudging(false); }
  }, [code, constitution, ar, addToast]);

  const handleAutoRepair = useCallback(async (violation: Violation, idx: number) => {
    setRepairing(idx);
    try {
      const res = await fetch("/api/ai/auto-repair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, violation, constitution }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data: RepairResult = await res.json();
      setRepairs(prev => ({ ...prev, [idx]: data }));
      setShowRepair(idx);
      addToast("success", ar ? "✅ تم إصلاح الكود تلقائياً!" : "✅ Code auto-repaired!");
    } catch {
      addToast("error", ar ? "فشل الإصلاح التلقائي" : "Auto-repair failed");
    } finally { setRepairing(null); }
  }, [code, constitution, ar, addToast]);

  const applyRepair = (idx: number) => {
    const r = repairs[idx];
    if (r) {
      setCode(r.fixedCode);
      setShowRepair(null);
      addToast("info", ar ? "تم تطبيق الإصلاح على الكود" : "Repair applied to code");
    }
  };

  const copyRepair = async (idx: number) => {
    const r = repairs[idx];
    if (r) {
      await navigator.clipboard.writeText(r.fixedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const toggleExpand = (i: number) => {
    setExpanded(prev => { const s = new Set(prev); s.has(i) ? s.delete(i) : s.add(i); return s; });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#0a0f1a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        dir={ar ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600/20 to-indigo-600/20 border-b border-white/10 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Scale className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-mono">
                {ar ? "المحكّم الدستوري + الإصلاح التلقائي" : "Constitutional Judge + Auto-Repair"}
              </h2>
              <p className="text-[11px] text-violet-400/70">
                {ar ? "يحكم على الكود ويُصلح الانتهاكات تلقائياً" : "Judges & auto-repairs constitutional violations"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white/80 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Constitution badge */}
          {constitution && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-violet-500/5 border border-violet-500/20">
              <Shield className="h-4 w-4 text-violet-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-xs text-violet-300 font-mono font-bold">
                  {ar ? "الدستور المُرجعي:" : "Reference Constitution:"}
                </span>
                <span className="text-xs text-white/50 ml-2 font-mono truncate">{constitution.hash}</span>
              </div>
              <span className="text-[10px] text-violet-400/60 font-mono shrink-0">
                {(constitution.laws || []).length} {ar ? "قوانين" : "laws"}
              </span>
            </div>
          )}

          {/* Code input */}
          <div>
            <label className="flex items-center gap-1.5 text-xs text-white/60 mb-2">
              <FileCode className="h-3.5 w-3.5" />
              {ar ? "الصق الكود المراد محاكمته:" : "Paste code to judge:"}
            </label>
            <div className="relative">
              <textarea
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder={ar
                  ? "// الصق هنا أي كود TypeScript / Python / SQL ...\n// المحكّم سيُحدِّد إذا كان يُخالف قوانين دستورك\n// ثم يُصلحه تلقائياً بنقرة واحدة ⚡"
                  : "// Paste any TypeScript / Python / SQL code here...\n// The Judge will determine constitutional compliance\n// Then auto-repair violations with one click ⚡"}
                rows={10}
                className="w-full bg-[#050a14] border border-white/8 rounded-xl px-4 py-3 text-sm text-emerald-300 font-mono placeholder-white/20 focus:outline-none focus:border-violet-500/40 transition-all resize-none leading-relaxed"
                spellCheck={false}
                dir="ltr"
              />
              {code && (
                <button
                  onClick={() => setCode("")}
                  className={`absolute top-2 ${ar ? "left-2" : "right-2"} text-white/20 hover:text-white/60 transition-colors`}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-[10px] text-white/20 mt-1 font-mono">
              {code.split("\n").length} {ar ? "سطر" : "lines"} · {code.length} {ar ? "حرف" : "chars"}
            </p>
          </div>

          {/* Judge button */}
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={handleJudge}
            disabled={judging || !code.trim() || !constitution}
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold transition-all disabled:opacity-40 shadow-lg shadow-violet-500/15"
          >
            {judging ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {ar ? "جارٍ المراجعة الدستورية..." : "Constitutional review in progress..."}
              </>
            ) : (
              <>
                <Gavel className="h-4 w-4" />
                {ar ? "احكم على هذا الكود" : "Judge This Code"}
              </>
            )}
          </motion.button>

          {/* Results */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Verdict card */}
                <div className={`p-4 rounded-xl border flex items-center gap-4 ${
                  result.compliant
                    ? "bg-emerald-500/5 border-emerald-500/30"
                    : "bg-red-500/5 border-red-500/30"
                }`}>
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0 font-mono font-black ${
                    result.compliant ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"
                  }`}>
                    {result.score}
                  </div>
                  <div className="flex-1">
                    <div className={`flex items-center gap-1.5 text-sm font-bold mb-0.5 ${result.compliant ? "text-emerald-300" : "text-red-300"}`}>
                      {result.compliant ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                      {result.compliant
                        ? (ar ? "متوافق دستورياً ✅" : "Constitutionally Compliant ✅")
                        : (ar ? "انتهاكات دستورية ⚠️" : "Constitutional Violations ⚠️")
                      }
                    </div>
                    <p className="text-xs text-white/60 leading-relaxed">{result.verdict || result.summary}</p>
                  </div>
                  <div className="shrink-0 text-[10px] font-mono text-white/30">
                    {(result.violations || []).length} {ar ? "انتهاك" : "violations"}
                  </div>
                </div>

                {/* Violations with Auto-Repair */}
                {(result.violations || []).length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-white/60 uppercase tracking-widest font-mono flex items-center gap-2">
                      {ar ? "تفاصيل الانتهاكات" : "Violation Details"}
                      <span className="text-[9px] text-emerald-400/50 normal-case font-normal">
                        {ar ? "← كل انتهاك قابل للإصلاح التلقائي" : "← each violation can be auto-repaired"}
                      </span>
                    </h3>
                    {result.violations.map((v, i) => (
                      <div key={i} className={`rounded-xl border overflow-hidden ${SEV_COLORS[v.severity] || SEV_COLORS.LOW}`}>
                        <button
                          onClick={() => toggleExpand(i)}
                          className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/3 transition-colors"
                        >
                          <span className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold shrink-0 ${SEV_BADGE[v.severity] || SEV_BADGE.LOW}`}>
                            {v.severity}
                          </span>
                          <span className="text-sm font-bold flex-1 truncate">{v.law}</span>
                          {repairs[i] && (
                            <span className="text-[10px] text-emerald-400 font-mono shrink-0 flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />{ar ? "تم الإصلاح" : "Repaired"}
                            </span>
                          )}
                          {expanded.has(i) ? <ChevronDown className="h-3.5 w-3.5 text-white/40 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 text-white/40 shrink-0" />}
                        </button>
                        <AnimatePresence>
                          {expanded.has(i) && (
                            <motion.div
                              initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                                <div>
                                  <span className="text-[10px] text-white/40 uppercase font-mono">{ar ? "الانتهاك:" : "Violation:"}</span>
                                  <p className="text-xs text-white/70 mt-0.5">{v.violation}</p>
                                </div>
                                {v.lineHint && (
                                  <div className="font-mono text-[11px] text-white/40 bg-black/20 px-2 py-1 rounded">{v.lineHint}</div>
                                )}
                                <div>
                                  <span className="text-[10px] text-emerald-400/60 uppercase font-mono">{ar ? "الاقتراح:" : "Suggestion:"}</span>
                                  <p className="text-xs text-emerald-300/80 mt-0.5">{v.suggestion}</p>
                                </div>

                                {/* Auto-Repair Button */}
                                {!repairs[i] ? (
                                  <motion.button
                                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                    onClick={() => handleAutoRepair(v, i)}
                                    disabled={repairing !== null}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 transition-all disabled:opacity-40"
                                  >
                                    {repairing === i ? (
                                      <><Loader2 className="h-3 w-3 animate-spin" />{ar ? "جارٍ الإصلاح..." : "Repairing..."}</>
                                    ) : (
                                      <><Wrench className="h-3 w-3" /><Zap className="h-3 w-3 text-yellow-400" />{ar ? "أصلح الكود تلقائياً" : "Auto-Repair Code"}</>
                                    )}
                                  </motion.button>
                                ) : (
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                                      <span className="text-xs text-emerald-300 font-bold">{ar ? "الكود المُصلَح جاهز!" : "Repaired code ready!"}</span>
                                    </div>
                                    <p className="text-[11px] text-white/50 leading-relaxed">
                                      {ar ? repairs[i].changesSummary : repairs[i].changesEn}
                                    </p>
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => applyRepair(i)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 transition-all"
                                      >
                                        <Zap className="h-3 w-3" />{ar ? "طبّق الإصلاح" : "Apply Fix"}
                                      </button>
                                      <button
                                        onClick={() => copyRepair(i)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 text-xs hover:bg-white/10 transition-all"
                                      >
                                        {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                                        {ar ? "نسخ" : "Copy"}
                                      </button>
                                      <button
                                        onClick={() => setShowRepair(showRepair === i ? null : i)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 text-xs hover:bg-white/10 transition-all"
                                      >
                                        <FileCode className="h-3 w-3" />
                                        {showRepair === i ? (ar ? "إخفاء الكود" : "Hide") : (ar ? "عرض الكود" : "View")}
                                      </button>
                                    </div>
                                    <AnimatePresence>
                                      {showRepair === i && (
                                        <motion.pre
                                          initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                          className="text-[11px] text-emerald-300 font-mono bg-black/30 border border-emerald-500/15 rounded-lg p-3 overflow-x-auto max-h-48 overflow-y-auto"
                                          dir="ltr"
                                        >
                                          {repairs[i].fixedCode}
                                        </motion.pre>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                )}

                {/* Summary */}
                {result.summary && result.summary !== result.verdict && (
                  <div className="p-3 rounded-xl bg-white/3 border border-white/8">
                    <p className="text-xs text-white/50 leading-relaxed">{result.summary}</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
