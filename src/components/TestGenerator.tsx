import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FlaskConical, Download, Copy, Check, Loader2, X,
  FileCode, ChevronDown, ChevronRight, Play, Shield,
  Zap, Terminal
} from "lucide-react";

interface TestFile {
  filename: string;
  description: string;
  descriptionAr: string;
  code: string;
  lawsCovered: string[];
}

interface TestResult {
  testFiles: TestFile[];
  totalTests: number;
  coverageTarget: string;
  summaryAr: string;
  summaryEn: string;
  runCommand: string;
  setupInstructions: string;
  isBackupMode?: boolean;
}

interface TestGeneratorProps {
  constitution: any;
  blueprint?: any;
  locale: "ar" | "en";
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  onClose: () => void;
}

export function TestGenerator({ constitution, blueprint, locale, addToast, onClose }: TestGeneratorProps) {
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState<TestResult | null>(null);
  const [expanded, setExpanded]   = useState<Set<number>>(new Set([0]));
  const [copied, setCopied]       = useState<number | null>(null);
  const ar = locale === "ar";

  const generate = useCallback(async () => {
    if (!constitution) { addToast("error", ar ? "لا يوجد دستور — أكمل المرحلة 4 أولاً" : "No constitution — complete Stage 4 first"); return; }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/ai/generate-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, blueprint, locale }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data: TestResult = await res.json();
      setResult(data);
      addToast("success", ar ? `✅ ${data.totalTests} اختبار جاهز للتشغيل!` : `✅ ${data.totalTests} tests generated!`);
    } catch (err: any) {
      addToast("error", ar ? "فشل توليد الاختبارات" : "Test generation failed");
    } finally { setLoading(false); }
  }, [constitution, blueprint, locale, ar, addToast]);

  const downloadFile = (file: TestFile) => {
    const blob = new Blob([file.code], { type: "text/typescript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = file.filename; a.click();
    URL.revokeObjectURL(url);
    addToast("success", ar ? `تم تنزيل ${file.filename}` : `Downloaded ${file.filename}`);
  };

  const downloadAll = () => {
    result?.testFiles.forEach((f, i) => setTimeout(() => downloadFile(f), i * 300));
    addToast("success", ar ? "تم تنزيل جميع الاختبارات!" : "All test files downloaded!");
  };

  const copyCode = async (code: string, idx: number) => {
    await navigator.clipboard.writeText(code);
    setCopied(idx); setTimeout(() => setCopied(null), 2000);
  };

  const toggle = (i: number) => {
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
        <div className="bg-gradient-to-r from-emerald-600/20 to-teal-600/20 border-b border-white/10 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <FlaskConical className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-mono">
                {ar ? "مولِّد الاختبارات الدستورية" : "Constitutional Test Generator"}
              </h2>
              <p className="text-[11px] text-emerald-400/70">
                {ar ? "يُولِّد اختبارات Vitest/Jest تُثبت امتثال كودك للدستور" : "Generates Vitest/Jest tests proving code constitutional compliance"}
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
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <Shield className="h-4 w-4 text-emerald-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-xs text-emerald-300 font-mono font-bold">
                  {ar ? "الدستور المُرجعي:" : "Reference Constitution:"}
                </span>
                <span className="text-xs text-white/50 ml-2 font-mono truncate">{constitution.hash}</span>
              </div>
              <span className="text-[10px] text-emerald-400/60 font-mono shrink-0">
                {(constitution.laws || []).length} {ar ? "قوانين" : "laws"}
              </span>
            </div>
          )}

          {/* Info box */}
          <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 text-xs text-blue-300/80 leading-relaxed">
            <div className="flex items-center gap-2 font-bold mb-1 text-blue-300">
              <FlaskConical className="h-3.5 w-3.5" />
              {ar ? "كيف يعمل؟" : "How it works?"}
            </div>
            {ar
              ? "المحرك يُحلِّل قوانين دستورك ويُولِّد اختبارات Vitest/Jest تُثبت أن كودك يلتزم بها. كل قانون يحصل على اختبار نجاح واختبار كشف انتهاك."
              : "The engine analyzes your constitutional laws and generates Vitest/Jest tests proving your code complies. Each law gets a passing test and a violation detection test."}
          </div>

          {/* Generate button */}
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={generate}
            disabled={loading || !constitution}
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold transition-all disabled:opacity-40 shadow-lg shadow-emerald-500/15"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" />{ar ? "جارٍ توليد الاختبارات..." : "Generating tests..."}</>
            ) : (
              <><Zap className="h-4 w-4" />{ar ? "ولِّد اختبارات الامتثال الدستوري" : "Generate Constitutional Tests"}</>
            )}
          </motion.button>

          {/* Results */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Summary card */}
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/30 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <FlaskConical className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-emerald-300 mb-0.5">
                      {result.totalTests} {ar ? "اختبار في" : "tests in"} {result.testFiles?.length} {ar ? "ملفات" : "files"} · {result.coverageTarget} {ar ? "تغطية مستهدفة" : "coverage target"}
                    </div>
                    <p className="text-xs text-white/50">{ar ? result.summaryAr : result.summaryEn}</p>
                  </div>
                  <button
                    onClick={downloadAll}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 transition-all shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {ar ? "تنزيل الكل" : "Download All"}
                  </button>
                </div>

                {/* Run command */}
                <div className="flex items-center gap-2 p-3 rounded-xl bg-black/30 border border-white/8">
                  <Terminal className="h-4 w-4 text-white/40 shrink-0" />
                  <code className="text-[11px] text-emerald-400 font-mono flex-1">{result.runCommand}</code>
                  <button
                    onClick={() => copyCode(result.runCommand, -1)}
                    className="text-white/30 hover:text-white/70 transition-colors"
                  >
                    {copied === -1 ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {/* Test files */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-white/60 uppercase tracking-widest font-mono">
                    {ar ? "ملفات الاختبار" : "Test Files"}
                  </h3>
                  {(result.testFiles || []).map((file, i) => (
                    <div key={i} className="rounded-xl border border-white/8 overflow-hidden">
                      <button
                        onClick={() => toggle(i)}
                        className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/3 transition-colors"
                      >
                        <FileCode className="h-4 w-4 text-emerald-400 shrink-0" />
                        <div className="flex-1 min-w-0 text-left">
                          <div className="text-sm font-bold text-white font-mono truncate">{file.filename}</div>
                          <div className="text-[11px] text-white/40 truncate">{ar ? file.descriptionAr : file.description}</div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-emerald-400/60 font-mono">
                            {file.lawsCovered?.length || 0} {ar ? "قوانين" : "laws"}
                          </span>
                          {expanded.has(i) ? <ChevronDown className="h-3.5 w-3.5 text-white/40" /> : <ChevronRight className="h-3.5 w-3.5 text-white/40" />}
                        </div>
                      </button>

                      <AnimatePresence>
                        {expanded.has(i) && (
                          <motion.div
                            initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                            className="overflow-hidden border-t border-white/5"
                          >
                            <div className="p-3 space-y-3">
                              {/* Laws covered */}
                              <div className="flex flex-wrap gap-1">
                                {(file.lawsCovered || []).map((law, li) => (
                                  <span key={li} className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-300 font-mono">
                                    {law}
                                  </span>
                                ))}
                              </div>

                              {/* Actions */}
                              <div className="flex gap-2">
                                <button
                                  onClick={() => downloadFile(file)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 transition-all"
                                >
                                  <Download className="h-3 w-3" />
                                  {ar ? "تنزيل" : "Download"}
                                </button>
                                <button
                                  onClick={() => copyCode(file.code, i)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 text-xs hover:bg-white/10 transition-all"
                                >
                                  {copied === i ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                                  {ar ? "نسخ" : "Copy"}
                                </button>
                              </div>

                              {/* Code preview */}
                              <pre
                                className="text-[10px] text-emerald-300 font-mono bg-black/30 border border-white/5 rounded-lg p-3 overflow-x-auto max-h-52 overflow-y-auto leading-relaxed"
                                dir="ltr"
                              >
                                {file.code}
                              </pre>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>

                {/* Setup instructions */}
                {result.setupInstructions && (
                  <div className="p-3 rounded-xl bg-white/3 border border-white/8 flex items-start gap-2">
                    <Play className="h-3.5 w-3.5 text-white/30 mt-0.5 shrink-0" />
                    <code className="text-[11px] text-white/50 font-mono">{result.setupInstructions}</code>
                  </div>
                )}

                {result.isBackupMode && (
                  <div className="text-center text-[10px] text-yellow-400/50 font-mono">
                    ⚠️ {ar ? "وضع المحاكاة — اتصل بالذكاء الاصطناعي لاختبارات حقيقية" : "Simulation mode — connect AI for real tests"}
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
