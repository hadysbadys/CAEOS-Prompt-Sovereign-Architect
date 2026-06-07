import React, { useState } from "react";
import { X, Upload, FileCode, Wand2, CheckCircle, AlertTriangle } from "lucide-react";

interface ImportedLaw {
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  category: string;
}

interface Props {
  locale?: string;
  onApply: (laws: ImportedLaw[]) => void;
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

type ImportType = "eslint" | "cursorrules" | "adr" | "paste";

const IMPORT_TYPES: { id: ImportType; label: string; ext: string; desc: string }[] = [
  { id: "eslint", label: ".eslintrc", ext: ".eslintrc,.eslintrc.json,.eslintrc.js,.eslintrc.cjs", desc: "ESLint config → constitutional laws" },
  { id: "cursorrules", label: ".cursorrules", ext: ".cursorrules,.mdc", desc: "Cursor AI rules → constitutional laws" },
  { id: "adr", label: "ADR", ext: ".md,.txt", desc: "Architecture Decision Records → constitutional laws" },
  { id: "paste", label: "Paste Text", ext: "", desc: "Paste any structured rules or guidelines" },
];

export default function ImportConstitution({ locale, onApply, onClose, addToast }: Props) {
  const isAr = locale === "ar";
  const [importType, setImportType] = useState<ImportType>("eslint");
  const [pastedText, setPastedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [importedLaws, setImportedLaws] = useState<ImportedLaw[]>([]);
  const [step, setStep] = useState<"input" | "preview">("input");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setPastedText(text);
  };

  const runImport = async () => {
    if (!pastedText.trim()) return;
    setLoading(true);
    try {
      const endpoint = importType === "eslint" ? "/api/import/eslint"
        : importType === "cursorrules" ? "/api/import/cursorrules"
        : "/api/import/text";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: pastedText, locale }),
      });
      if (!res.ok) throw new Error("Import failed");
      const data = await res.json();
      if (!data.laws || data.laws.length === 0) {
        addToast("error", isAr ? "لم يُستخرَج أي قانون" : "No laws extracted");
        return;
      }
      setImportedLaws(data.laws);
      setStep("preview");
    } catch (err: any) {
      addToast("error", err.message || "Import failed");
    } finally {
      setLoading(false);
    }
  };

  const applyLaws = () => {
    onApply(importedLaws);
    addToast("success", isAr ? `✅ تم استيراد ${importedLaws.length} قوانين للدستور` : `✅ ${importedLaws.length} laws imported to constitution`);
    onClose();
  };

  const categoryColor: Record<string, string> = {
    security: "text-red-400 bg-red-500/10 border-red-500/30",
    quality: "text-blue-400 bg-blue-500/10 border-blue-500/30",
    architecture: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    governance: "text-purple-400 bg-purple-500/10 border-purple-500/30",
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#070f1d] border border-amber-900/50 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_60px_rgba(245,158,11,0.08)]"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: "Tajawal,sans-serif" }}
        dir={isAr ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-amber-900/30 shrink-0">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileCode className="h-4 w-4 text-amber-400" />
              {isAr ? "استيراد الدستور" : "Import Constitution"}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {isAr ? "حوّل قواعد الكود الموجودة إلى قوانين دستورية" : "Convert existing code rules into constitutional laws"}
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg border border-amber-900/40 bg-amber-950/30 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          {step === "input" && (
            <>
              {/* Type selector */}
              <div className="grid grid-cols-2 gap-2">
                {IMPORT_TYPES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setImportType(t.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      importType === t.id
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                        : "bg-transparent border-gray-800/50 text-gray-500 hover:text-gray-300"
                    }`}
                    style={{ textAlign: isAr ? "right" : "left" }}
                  >
                    <div className="text-xs font-bold font-mono">{t.label}</div>
                    <div className="text-[10px] mt-0.5 opacity-70">{t.desc}</div>
                  </button>
                ))}
              </div>

              {/* File upload */}
              {importType !== "paste" && (
                <label className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-amber-900/40 hover:border-amber-500/40 cursor-pointer transition-all">
                  <Upload className="h-5 w-5 text-amber-500/60" />
                  <span className="text-xs text-gray-500">
                    {isAr ? "ارفع الملف أو الصق المحتوى أدناه" : "Upload file or paste content below"}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept={IMPORT_TYPES.find(t => t.id === importType)?.ext || "*"}
                    onChange={handleFile}
                  />
                </label>
              )}

              {/* Paste area */}
              <div>
                <div className="text-[10px] text-gray-500 mb-1.5 uppercase font-mono tracking-wider">
                  {isAr ? "أو الصق المحتوى مباشرةً" : "Or paste content directly"}
                </div>
                <textarea
                  value={pastedText}
                  onChange={e => setPastedText(e.target.value)}
                  placeholder={
                    importType === "eslint" ? '{ "rules": { "no-eval": "error", ... } }'
                    : importType === "cursorrules" ? "You are an expert...\n- Rule 1: Always..."
                    : "# Architecture Decision Record\n## Decision: ..."
                  }
                  rows={8}
                  className="w-full px-3 py-2 rounded-xl bg-[#0d1827] border border-gray-800/50 text-xs text-gray-300 font-mono focus:outline-none focus:border-amber-500/50 resize-none"
                />
              </div>

              <button
                onClick={runImport}
                disabled={!pastedText.trim() || loading}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                {loading ? <div className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Wand2 className="h-4 w-4" />}
                {loading
                  ? (isAr ? "جارٍ الاستخراج…" : "Extracting…")
                  : (isAr ? "استخرج القوانين الدستورية" : "Extract Constitutional Laws")}
              </button>
            </>
          )}

          {step === "preview" && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-bold text-white">
                  {isAr ? `تم استخراج ${importedLaws.length} قوانين` : `${importedLaws.length} laws extracted`}
                </span>
                <button
                  onClick={() => setStep("input")}
                  className="ml-auto text-[11px] text-gray-500 hover:text-gray-300 underline cursor-pointer"
                >
                  {isAr ? "تعديل المدخل" : "Edit input"}
                </button>
              </div>

              <div className="space-y-3">
                {importedLaws.map((law, i) => (
                  <div key={i} className="p-3 bg-[#0d1827]/60 rounded-xl border border-gray-800/50 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-600 font-mono shrink-0">#{i+1}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${categoryColor[law.category] || categoryColor.governance}`}>
                        {law.category}
                      </span>
                      <span className="text-xs font-bold text-white">{law.titleAr || law.titleEn}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">{law.bodyAr || law.bodyEn}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep("input")}
                  className="flex-1 py-2.5 rounded-xl border border-gray-800/50 text-gray-400 hover:text-white text-sm font-bold cursor-pointer transition-all"
                >
                  {isAr ? "رجوع" : "Back"}
                </button>
                <button
                  onClick={applyLaws}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  {isAr ? "تطبيق على الدستور" : "Apply to Constitution"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
