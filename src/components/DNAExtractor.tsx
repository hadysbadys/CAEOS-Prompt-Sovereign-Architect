import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Github, Dna, Loader2, Copy, Check, AlertTriangle, Zap, ArrowRight } from "lucide-react";

interface DNAExtractorProps {
  locale: "ar" | "en";
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  onClose: () => void;
  onConstitutionExtracted: (constitution: any, intent: string) => void;
}

export function DNAExtractor({ locale, addToast, onClose, onConstitutionExtracted }: DNAExtractorProps) {
  const ar = locale === "ar";
  const [mode, setMode] = useState<"github" | "code">("github");
  const [githubUrl, setGithubUrl] = useState("");
  const [rawCode, setRawCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [progress, setProgress] = useState("");

  const extract = async () => {
    if (mode === "github" && !githubUrl.trim()) return;
    if (mode === "code" && !rawCode.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const steps = ar
        ? ["جارٍ تحليل البنية...", "استخراج الأنماط المعمارية...", "صياغة الدستور الضمني...", "اكتمل الاستخراج ✓"]
        : ["Analyzing structure...", "Extracting architectural patterns...", "Drafting implicit constitution...", "Extraction complete ✓"];

      let step = 0;
      const interval = setInterval(() => {
        if (step < steps.length - 1) setProgress(steps[step++]);
      }, 800);

      const resp = await fetch("/api/ai/extract-dna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          githubUrl: mode === "github" ? githubUrl.trim() : undefined,
          code: mode === "code" ? rawCode.trim() : undefined,
          locale,
        }),
      });

      clearInterval(interval);
      setProgress(steps[steps.length - 1]);

      if (!resp.ok) throw new Error(await resp.text());
      const data = await resp.json();
      setResult(data);
      addToast("success", ar ? "✅ تم استخراج الـ DNA الدستوري" : "✅ Constitutional DNA extracted");
    } catch (err: any) {
      addToast("error", err.message || "Extraction failed");
      setProgress("");
    } finally {
      setLoading(false);
    }
  };

  const apply = () => {
    if (!result) return;
    onConstitutionExtracted(result.constitution, result.detectedIntent);
    addToast("success", ar ? "🏛️ تم تحميل الدستور المستخرَج في خط الأنابيب" : "🏛️ Extracted constitution loaded into pipeline");
    onClose();
  };

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(JSON.stringify(result.constitution, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" dir={ar ? "rtl" : "ltr"}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl bg-[#0c1220] border border-emerald-900/30 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-gradient-to-r from-emerald-600/10 to-teal-600/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex items-center justify-center">
              <Dna className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">{ar ? "مُستخرِج DNA الدستوري" : "Constitutional DNA Extractor"}</h2>
              <p className="text-[10px] text-white/40">{ar ? "حوّل أي كود أو مشروع GitHub إلى دستور هندسي" : "Turn any code or GitHub repo into an engineering constitution"}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Toggle */}
          <div className="flex gap-2 p-1 bg-black/30 rounded-xl border border-white/5">
            {[
              { id: "github", label: ar ? "رابط GitHub" : "GitHub URL", icon: Github },
              { id: "code", label: ar ? "كود مباشر" : "Paste Code", icon: Zap },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setMode(id as any)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  mode === id
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-white/40 hover:text-white/60"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Input */}
          {mode === "github" ? (
            <div className="space-y-2">
              <label className="text-xs text-white/50 font-mono">{ar ? "رابط المستودع" : "Repository URL"}</label>
              <div className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 bg-black/40 border border-white/8 rounded-xl px-4 py-3 focus-within:border-emerald-500/40 transition-all">
                  <Github className="h-4 w-4 text-white/30 shrink-0" />
                  <input
                    value={githubUrl}
                    onChange={e => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/user/repo"
                    className="flex-1 bg-transparent text-sm text-white/80 placeholder-white/20 focus:outline-none font-mono"
                    dir="ltr"
                    onKeyDown={e => e.key === "Enter" && extract()}
                  />
                </div>
              </div>
              <p className="text-[10px] text-white/25">
                {ar
                  ? "مثال: https://github.com/facebook/react — سيُحلِّل README + package.json + بنية المجلدات"
                  : "e.g. https://github.com/facebook/react — analyzes README + package.json + folder structure"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs text-white/50 font-mono">{ar ? "الصق كودك هنا" : "Paste your code here"}</label>
              <textarea
                value={rawCode}
                onChange={e => setRawCode(e.target.value)}
                placeholder={ar ? "// الصق أي كود TypeScript/Python/Go...\n// سيستخرج CAEOS النية الهندسية الكامنة" : "// Paste any TypeScript/Python/Go code...\n// CAEOS will extract the underlying engineering intent"}
                className="w-full h-40 bg-black/40 border border-white/8 rounded-xl px-4 py-3 text-xs text-white/70 placeholder-white/20 focus:outline-none focus:border-emerald-500/40 transition-all font-mono resize-none"
                dir="ltr"
              />
            </div>
          )}

          {/* Extract Button */}
          <motion.button
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
            onClick={extract}
            disabled={loading || (mode === "github" ? !githubUrl.trim() : !rawCode.trim())}
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600/40 to-teal-600/30 hover:from-emerald-600/60 hover:to-teal-600/50 border border-emerald-500/40 text-emerald-200 font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Dna className="h-4 w-4" />}
            {loading ? progress || (ar ? "جارٍ الاستخراج..." : "Extracting...") : (ar ? "استخرج الـ DNA الدستوري" : "Extract Constitutional DNA")}
          </motion.button>

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 border border-emerald-900/30 rounded-xl p-4 bg-emerald-500/5"
              >
                {/* Detected Intent */}
                <div>
                  <span className="text-[10px] text-emerald-400/60 font-mono uppercase">{ar ? "النية المستخرَجة" : "Detected Intent"}</span>
                  <p className="text-sm text-white/80 mt-1 leading-relaxed">{ar ? result.detectedIntentAr : result.detectedIntent}</p>
                </div>

                {/* Confidence */}
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-white/40 font-mono">{ar ? "الثقة:" : "Confidence:"}</span>
                  <div className="flex-1 h-1.5 bg-black/40 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all"
                      style={{ width: `${result.confidence || 80}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-emerald-400">{result.confidence || 80}%</span>
                </div>

                {/* Laws Preview */}
                {result.constitution?.laws?.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-white/40 font-mono uppercase">{ar ? "القوانين المستخرَجة" : "Extracted Laws"}</span>
                    {result.constitution.laws.slice(0, 4).map((law: any, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-white/60">
                        <span className="text-emerald-400 font-bold shrink-0">§{i + 1}</span>
                        <span>{ar ? (law.titleAr || law.titleEn) : (law.titleEn || law.titleAr)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Detected Stack */}
                {result.detectedStack?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {result.detectedStack.map((tech: string) => (
                      <span key={tech} className="text-[9px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 font-mono">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {/* Warning if low confidence */}
                {(result.confidence || 80) < 60 && (
                  <div className="flex items-center gap-2 text-[10px] text-amber-300/70">
                    <AlertTriangle className="h-3 w-3 shrink-0" />
                    <span>{ar ? "ثقة منخفضة — يُنصح بمراجعة الدستور يدوياً" : "Low confidence — review the constitution manually"}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <button onClick={copyResult} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 text-xs transition-all border border-white/8">
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {ar ? "نسخ JSON" : "Copy JSON"}
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={apply}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600/40 to-teal-600/30 hover:from-emerald-600/60 hover:to-teal-600/50 border border-emerald-500/30 text-emerald-200 text-xs font-bold transition-all"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    {ar ? "حمِّل في خط الأنابيب" : "Load into Pipeline"}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
