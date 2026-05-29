import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, AlertTriangle, CheckCircle, Code2, Upload, Loader2, ChevronDown, ChevronUp, Shield, X } from "lucide-react";

interface DriftResult {
  score: number;
  violations: { law: string; violation: string; severity: "high" | "medium" | "low" }[];
  compliant: string[];
  summaryAr: string;
  summaryEn: string;
}

interface DriftDetectorProps {
  constitution: any;
  locale: "ar" | "en";
}

export const DriftDetector: React.FC<DriftDetectorProps> = ({ constitution, locale }) => {
  const [expanded, setExpanded] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DriftResult | null>(null);

  const analyze = async () => {
    if (!code.trim() || !constitution?.laws?.length) return;
    setLoading(true);
    setResult(null);

    try {
      const laws = (constitution.laws || []).map((l: any, i: number) =>
        `Law ${i + 1}: ${l.titleAr || l.titleEn} — ${l.bodyAr || l.bodyEn || ""}`
      ).join("\n");

      const res = await fetch("/api/ai/drift", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, laws, locale })
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({
        score: 0,
        violations: [{ law: "—", violation: locale === "ar" ? "خطأ في الاتصال" : "Connection error", severity: "high" }],
        compliant: [],
        summaryAr: "تعذّر التحليل — تحقق من الاتصال.",
        summaryEn: "Analysis failed — check connection.",
      });
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (s: number) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#f43f5e";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#07090f] border border-orange-900/20 rounded-2xl overflow-hidden"
    >
      <div
        className="flex items-center justify-between px-5 py-3.5 border-b border-white/5 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
            <GitBranch className="h-3.5 w-3.5 text-orange-400" />
          </div>
          <span className="text-sm font-bold text-white font-mono">
            {locale === "ar" ? "كاشف الانجراف الدستوري" : "Constitutional Drift Detector"}
          </span>
          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400">
            {locale === "ar" ? "ثوري" : "NEW"}
          </span>
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 text-gray-500" /> : <ChevronDown className="h-4 w-4 text-gray-500" />}
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="p-5 space-y-4"
          >
            <p className="text-xs text-gray-500 font-mono leading-relaxed">
              {locale === "ar"
                ? "الصق أي مقتطف من الكود الفعلي وسيُقارَن تلقائياً بقوانين دستورك لاكتشاف المخالفات."
                : "Paste any real code snippet and it will be automatically compared against your constitutional laws to detect violations."}
            </p>

            <div className="relative">
              <textarea
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder={locale === "ar"
                  ? "// الصق كودك هنا...\nconst password = req.body.password;\nawait db.save({ password: password });"
                  : "// Paste your code here...\nconst password = req.body.password;\nawait db.save({ password: password });"}
                rows={6}
                className="w-full bg-[#04060a] border border-white/8 rounded-xl p-3 text-[11px] font-mono text-gray-300 placeholder-gray-700 resize-none outline-none focus:border-orange-500/30 transition-colors"
                dir="ltr"
              />
              {code && (
                <button
                  onClick={() => { setCode(""); setResult(null); }}
                  className="absolute top-2 right-2 h-5 w-5 rounded bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-600 hover:text-gray-400"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <button
              onClick={analyze}
              disabled={loading || !code.trim() || !constitution?.laws?.length}
              className="w-full py-2.5 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/25 hover:border-orange-500/40 text-orange-300 text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading
                ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />{locale === "ar" ? "جاري الفحص..." : "Scanning..."}</>
                : <><Code2 className="h-3.5 w-3.5" />{locale === "ar" ? "فحص الانجراف الدستوري" : "Scan for Constitutional Drift"}</>
              }
            </button>

            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  {/* Score bar */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                    <Shield className="h-5 w-5 shrink-0" style={{ color: scoreColor(result.score) }} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-mono text-gray-400">
                          {locale === "ar" ? "درجة الامتثال" : "Compliance Score"}
                        </span>
                        <span className="text-sm font-bold font-mono" style={{ color: scoreColor(result.score) }}>
                          {result.score}/100
                        </span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: scoreColor(result.score) }}
                          initial={{ width: 0 }}
                          animate={{ width: `${result.score}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 font-mono leading-relaxed">
                    {locale === "ar" ? result.summaryAr : result.summaryEn}
                  </p>

                  {result.violations.map((v, i) => (
                    <div key={i} className={`flex gap-2.5 p-3 rounded-xl border text-xs ${
                      v.severity === "high"
                        ? "bg-rose-500/5 border-rose-500/20"
                        : v.severity === "medium"
                        ? "bg-amber-500/5 border-amber-500/20"
                        : "bg-blue-500/5 border-blue-500/20"
                    }`}>
                      <AlertTriangle className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${
                        v.severity === "high" ? "text-rose-400" : v.severity === "medium" ? "text-amber-400" : "text-blue-400"
                      }`} />
                      <div>
                        <p className="font-bold font-mono text-white text-[10px]">{v.law}</p>
                        <p className="text-gray-400 font-mono mt-0.5">{v.violation}</p>
                      </div>
                    </div>
                  ))}

                  {result.compliant.map((c, i) => (
                    <div key={i} className="flex gap-2.5 p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-xs">
                      <CheckCircle className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5" />
                      <span className="text-emerald-300 font-mono">{c}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default DriftDetector;
