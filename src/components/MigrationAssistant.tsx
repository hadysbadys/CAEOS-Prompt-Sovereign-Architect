import React, { useState, useCallback } from "react";
import {
  X, Bot, ArrowRight, Copy, Check, Loader2, Code2, RefreshCw,
  GitBranch, Zap, FileCode, AlertCircle, CheckCircle2, Globe
} from "lucide-react";
import { ProjectConstitution } from "../types";

interface Props {
  constitution: ProjectConstitution;
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

const LANGUAGES = [
  { id: "typescript", label: "TypeScript", emoji: "🔷", ext: ".ts" },
  { id: "javascript", label: "JavaScript", emoji: "🟨", ext: ".js" },
  { id: "python", label: "Python", emoji: "🐍", ext: ".py" },
  { id: "go", label: "Go", emoji: "🐹", ext: ".go" },
  { id: "rust", label: "Rust", emoji: "🦀", ext: ".rs" },
  { id: "java", label: "Java", emoji: "☕", ext: ".java" },
];

export const MigrationAssistant: React.FC<Props> = ({ constitution, locale, onClose, addToast }) => {
  const [legacyCode, setLegacyCode] = useState("");
  const [targetLang, setTargetLang] = useState("typescript");
  const [migratedCode, setMigratedCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [complexityBefore, setComplexityBefore] = useState(0);
  const [complexityAfter, setComplexityAfter] = useState(0);

  const migrate = useCallback(async () => {
    if (!legacyCode.trim()) {
      addToast("error", locale === "ar" ? "الرجاء إدخال الكود القديم" : "Please enter legacy code");
      return;
    }
    setLoading(true);
    setMigratedCode("");
    setExplanation("");
    try {
      const res = await fetch("/api/ai/migrate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          legacyCode: legacyCode.slice(0, 6000),
          targetLanguage: targetLang,
          constitution,
          locale
        })
      });
      const data = await res.json();
      setMigratedCode(data.migratedCode || "");
      setExplanation(data.explanation || "");
      setComplexityBefore(data.complexityBefore || 45);
      setComplexityAfter(data.complexityAfter || 22);
    } catch (e: any) {
      addToast("error", e.message);
    } finally {
      setLoading(false);
    }
  }, [legacyCode, targetLang, constitution, locale, addToast]);

  const copyCode = useCallback(() => {
    navigator.clipboard.writeText(migratedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast("success", locale === "ar" ? "تم النسخ!" : "Copied!");
  }, [migratedCode, addToast, locale]);

  const laws = constitution.laws || [];

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="bg-[#05080f] border border-violet-900/40 rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col shadow-[0_0_80px_rgba(139,92,246,0.12)] overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-violet-950/40 shrink-0 bg-[#060a15]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500/25 to-purple-500/10 border border-violet-500/30 flex items-center justify-center">
              <GitBranch className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white font-mono">
                {locale === "ar" ? "مساعد الهجرة الدستورية" : "Constitutional Migration Assistant"}
              </h2>
              <p className="text-[10px] text-violet-500/60 font-mono">
                {locale === "ar" ? "يحوّل الكود القديم ليمتثل للدستور الهندسي" : "Transforms legacy code to comply with constitutional laws"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Constitutional laws summary */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-violet-500/10 border border-violet-500/20 rounded-lg">
              <CheckCircle2 className="h-3 w-3 text-violet-400" />
              <span className="text-[9px] font-mono text-violet-300">{laws.length} {locale === "ar" ? "قانون دستوري" : "constitutional laws"}</span>
            </div>
            <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Target Language Selector */}
        <div className="px-5 py-3 border-b border-violet-950/30 bg-[#040710] flex items-center gap-3 shrink-0">
          <span className="text-[9px] font-mono text-gray-600 uppercase tracking-widest shrink-0">
            {locale === "ar" ? "لغة الهدف" : "Target Language"}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {LANGUAGES.map(lang => (
              <button
                key={lang.id}
                onClick={() => setTargetLang(lang.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-mono border transition-all cursor-pointer ${
                  targetLang === lang.id
                    ? "bg-violet-500/25 border-violet-500/50 text-violet-200"
                    : "bg-black/20 border-white/5 text-gray-600 hover:text-gray-300 hover:border-white/15"
                }`}
              >
                <span>{lang.emoji}</span>
                <span>{lang.label}</span>
              </button>
            ))}
          </div>
          <button
            onClick={migrate}
            disabled={loading || !legacyCode.trim()}
            className="ml-auto flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-purple-500 text-white text-[10px] font-black font-mono disabled:opacity-40 hover:from-violet-400 hover:to-purple-400 transition-all cursor-pointer shadow-[0_0_20px_rgba(139,92,246,0.3)] disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
            {loading
              ? (locale === "ar" ? "جاري الهجرة..." : "Migrating...")
              : (locale === "ar" ? "🚀 ابدأ الهجرة" : "🚀 Migrate Now")}
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Legacy Code */}
          <div className="flex-1 flex flex-col border-r border-violet-950/30">
            <div className="px-4 py-2 border-b border-violet-950/20 flex items-center gap-2 bg-[#04060c] shrink-0">
              <AlertCircle className="h-3 w-3 text-amber-400/70" />
              <span className="text-[9px] font-mono text-amber-400/70 uppercase tracking-widest">
                {locale === "ar" ? "الكود القديم (Legacy)" : "Legacy Code Input"}
              </span>
              {legacyCode && (
                <span className="ml-auto text-[8px] font-mono text-gray-700">
                  {legacyCode.split("\n").length} {locale === "ar" ? "سطر" : "lines"}
                </span>
              )}
            </div>
            <textarea
              value={legacyCode}
              onChange={e => setLegacyCode(e.target.value)}
              placeholder={locale === "ar"
                ? "// الصق الكود القديم هنا...\n// أي لغة برمجة مقبولة\n// سيتم تحليله وهجرته للدستور الهندسي"
                : "// Paste your legacy code here...\n// Any programming language accepted\n// It will be migrated to comply with constitutional laws"}
              className="flex-1 p-4 bg-[#030508] text-gray-300 text-[11px] font-mono resize-none focus:outline-none leading-relaxed placeholder-gray-800"
              dir="ltr"
            />
          </div>

          {/* Right: Migrated Code */}
          <div className="flex-1 flex flex-col">
            <div className="px-4 py-2 border-b border-violet-950/20 flex items-center gap-2 bg-[#04060c] shrink-0">
              <CheckCircle2 className="h-3 w-3 text-emerald-400/70" />
              <span className="text-[9px] font-mono text-emerald-400/70 uppercase tracking-widest">
                {locale === "ar" ? "الكود الدستوري المُهاجَر" : "Constitutional Output"}
              </span>
              {migratedCode && !loading && (
                <div className="ml-auto flex items-center gap-2">
                  {/* Before/After complexity */}
                  {complexityBefore > 0 && (
                    <div className="flex items-center gap-1.5 text-[8px] font-mono">
                      <span className="text-red-400/70">●{complexityBefore}</span>
                      <ArrowRight className="h-2 w-2 text-gray-700" />
                      <span className="text-emerald-400/70">●{complexityAfter}</span>
                      <span className="text-gray-700">complexity</span>
                    </div>
                  )}
                  <button
                    onClick={copyCode}
                    className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 text-[8px] font-mono hover:bg-emerald-500/25 transition-all cursor-pointer"
                  >
                    {copied ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5" />}
                    {copied ? (locale === "ar" ? "تم!" : "Done!") : (locale === "ar" ? "نسخ" : "Copy")}
                  </button>
                </div>
              )}
            </div>
            <div className="flex-1 overflow-auto bg-[#030508]">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full gap-4">
                  <div className="relative">
                    <div className="h-12 w-12 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
                    <GitBranch className="h-5 w-5 text-violet-400 absolute inset-0 m-auto" />
                  </div>
                  <p className="text-xs font-mono text-violet-400/70 animate-pulse">
                    {locale === "ar" ? "يُطبِّق الذكاء الاصطناعي القوانين الدستورية..." : "Applying constitutional laws..."}
                  </p>
                  {laws.slice(0, 3).map((l: any, i: number) => (
                    <p key={i} className="text-[9px] font-mono text-gray-700 animate-pulse" style={{ animationDelay: `${i * 0.3}s` }}>
                      ✓ {l.titleEn || l.titleAr}
                    </p>
                  ))}
                </div>
              ) : migratedCode ? (
                <div>
                  <pre className="p-4 text-[11px] font-mono text-emerald-100 leading-relaxed whitespace-pre overflow-x-auto">
                    {migratedCode}
                  </pre>
                  {explanation && (
                    <div className="mx-4 mb-4 p-3 bg-violet-950/20 border border-violet-900/30 rounded-xl">
                      <p className="text-[9px] font-mono text-gray-600 uppercase tracking-widest mb-2">
                        {locale === "ar" ? "شرح التغييرات الدستورية" : "Constitutional Changes Explained"}
                      </p>
                      <p className="text-[10px] font-mono text-gray-400 leading-relaxed whitespace-pre-wrap">{explanation}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-3 opacity-40">
                  <GitBranch className="h-10 w-10 text-violet-700" />
                  <p className="text-xs font-mono text-gray-600">
                    {locale === "ar" ? "أدخل الكود وانقر هجرة" : "Enter code and click Migrate"}
                  </p>
                  {/* Constitutional laws preview */}
                  <div className="mt-2 space-y-1">
                    {laws.slice(0, 3).map((l: any, i: number) => (
                      <p key={i} className="text-[8px] font-mono text-gray-800">
                        {i + 1}. {l.titleEn || l.titleAr}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="px-5 py-2.5 border-t border-violet-950/30 bg-[#040710] flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-[9px] font-mono text-gray-700">
            <Globe className="h-2.5 w-2.5 text-violet-500/50" />
            <span>Hash: <span className="text-violet-500/50 font-mono">{constitution.hash?.slice(0, 16) || "N/A"}...</span></span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {laws.slice(0, 2).map((l: any, i: number) => (
              <span key={i} className="text-[8px] font-mono text-gray-800 bg-violet-950/20 px-2 py-0.5 rounded border border-violet-900/20">
                {l.titleEn || l.titleAr}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
