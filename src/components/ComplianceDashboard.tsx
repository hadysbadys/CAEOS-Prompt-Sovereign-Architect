import React, { useState } from "react";
import { X, Shield, CheckCircle, AlertTriangle, XCircle, Upload, FileCode, BarChart3, TrendingUp } from "lucide-react";

interface ComplianceResult {
  filename: string;
  compliant: boolean;
  score: number;
  verdict: string;
  violations: Array<{ law: string; severity: string; message: string }>;
  summary: string;
}

interface Props {
  constitution: any;
  projectName?: string;
  locale?: string;
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

const SEVERITY_COLOR: Record<string, string> = {
  critical: "text-red-400 bg-red-500/10 border-red-500/30",
  high: "text-orange-400 bg-orange-500/10 border-orange-500/30",
  medium: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  low: "text-blue-400 bg-blue-500/10 border-blue-500/30",
};

export default function ComplianceDashboard({ constitution, projectName, locale, onClose, addToast }: Props) {
  const isAr = locale === "ar";
  const [files, setFiles] = useState<Array<{ name: string; content: string }>>([]);
  const [results, setResults] = useState<ComplianceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [pastedCode, setPastedCode] = useState("");
  const [pastedName, setPastedName] = useState("code-snippet.ts");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = Array.from(e.target.files || []);
    const readers = uploadedFiles.map(file => new Promise<{ name: string; content: string }>(resolve => {
      const reader = new FileReader();
      reader.onload = ev => resolve({ name: file.name, content: ev.target?.result as string || "" });
      reader.readAsText(file);
    }));
    Promise.all(readers).then(loaded => {
      setFiles(prev => [...prev, ...loaded]);
    });
  };

  const addPasted = () => {
    if (!pastedCode.trim()) return;
    setFiles(prev => [...prev, { name: pastedName || "snippet.ts", content: pastedCode }]);
    setPastedCode("");
    setPastedName("code-snippet.ts");
  };

  const runCompliance = async () => {
    if (files.length === 0) {
      addToast("error", isAr ? "أضف ملفاً واحداً على الأقل" : "Add at least one file");
      return;
    }
    setLoading(true);
    setResults([]);
    const newResults: ComplianceResult[] = [];

    for (const file of files) {
      try {
        const res = await fetch("/api/ai/judge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: file.content, constitution, locale }),
        });
        if (!res.ok) throw new Error("Judge failed");
        const data = await res.json();
        newResults.push({
          filename: file.name,
          compliant: data.compliant ?? false,
          score: data.score ?? 0,
          verdict: data.verdict ?? "UNKNOWN",
          violations: data.violations || [],
          summary: data.summary || "",
        });
      } catch {
        newResults.push({ filename: file.name, compliant: false, score: 0, verdict: "ERROR", violations: [], summary: "Failed to analyze" });
      }
    }

    setResults(newResults);
    setSelectedFile(newResults[0]?.filename || null);
    const passing = newResults.filter(r => r.compliant).length;
    addToast(passing === newResults.length ? "success" : "error",
      isAr ? `${passing}/${newResults.length} ملفات مطابقة` : `${passing}/${newResults.length} files compliant`);
    setLoading(false);
  };

  const overallScore = results.length > 0 ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : null;
  const passingCount = results.filter(r => r.compliant).length;
  const selectedResult = results.find(r => r.filename === selectedFile);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#070f1d] border border-emerald-900/50 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_80px_rgba(16,185,129,0.08)]"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: "Tajawal,sans-serif" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-emerald-900/30">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              {isAr ? "لوحة الامتثال الدستوري" : "Constitutional Compliance Dashboard"}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {isAr ? "افحص ملفاتك ضد الدستور الهندسي — نتائج فورية لكل ملف" : "Check your files against the engineering constitution — instant results per file"}
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg border border-emerald-900/40 bg-emerald-950/30 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left panel: file management + overall stats */}
          <div className="w-64 border-r border-emerald-900/20 flex flex-col">
            <div className="p-4 space-y-3 overflow-y-auto flex-1">
              {/* Upload */}
              <label className="flex flex-col items-center gap-2 p-3 rounded-xl border-2 border-dashed border-emerald-900/40 hover:border-emerald-500/40 cursor-pointer transition-all bg-emerald-500/3">
                <Upload className="h-5 w-5 text-emerald-500/60" />
                <span className="text-[11px] text-gray-500">{isAr ? "ارفع ملفات الكود" : "Upload code files"}</span>
                <input type="file" multiple accept=".ts,.tsx,.js,.jsx,.py,.go,.rs" className="hidden" onChange={handleFileUpload} />
              </label>

              {/* Paste */}
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={pastedName}
                  onChange={e => setPastedName(e.target.value)}
                  placeholder="filename.ts"
                  className="w-full px-2 py-1.5 rounded-lg bg-[#0d1827] border border-gray-800/50 text-xs text-gray-300 focus:outline-none focus:border-emerald-500/50 font-mono"
                />
                <textarea
                  value={pastedCode}
                  onChange={e => setPastedCode(e.target.value)}
                  placeholder={isAr ? "أو الصق كودًا هنا…" : "Or paste code here…"}
                  rows={4}
                  className="w-full px-2 py-1.5 rounded-lg bg-[#0d1827] border border-gray-800/50 text-[11px] text-gray-300 font-mono focus:outline-none focus:border-emerald-500/50 resize-none"
                />
                <button
                  onClick={addPasted}
                  disabled={!pastedCode.trim()}
                  className="w-full py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold disabled:opacity-40 cursor-pointer hover:bg-emerald-500/20 transition-all"
                >
                  {isAr ? "إضافة" : "Add"}
                </button>
              </div>

              {/* File list */}
              {files.length > 0 && (
                <div className="space-y-1">
                  {files.map((f, i) => {
                    const result = results.find(r => r.filename === f.name);
                    return (
                      <div
                        key={i}
                        onClick={() => result && setSelectedFile(f.name)}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] cursor-pointer transition-all border ${
                          selectedFile === f.name
                            ? "bg-emerald-500/10 border-emerald-500/30 text-white"
                            : "border-transparent hover:bg-[#0d1827] text-gray-400"
                        }`}
                      >
                        <FileCode className="h-3.5 w-3.5 shrink-0 text-gray-500" />
                        <span className="flex-1 truncate font-mono">{f.name}</span>
                        {result && (
                          result.compliant
                            ? <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                            : <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />
                        )}
                        <button
                          onClick={ev => { ev.stopPropagation(); setFiles(prev => prev.filter((_, fi) => fi !== i)); }}
                          className="text-gray-600 hover:text-red-400 transition-colors ml-1"
                        >×</button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Run button */}
              {files.length > 0 && (
                <button
                  onClick={runCompliance}
                  disabled={loading}
                  className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  {loading ? <div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Shield className="h-3.5 w-3.5" />}
                  {loading ? (isAr ? "جارٍ الفحص…" : "Checking…") : (isAr ? "فحص الامتثال" : "Check Compliance")}
                </button>
              )}

              {/* Overall stats */}
              {results.length > 0 && (
                <div className="p-3 bg-[#0d1827]/60 rounded-xl border border-gray-800/50 space-y-2">
                  <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1">
                    <BarChart3 className="h-3 w-3" /> {isAr ? "الملخص" : "Summary"}
                  </div>
                  <div className="text-center">
                    <div className={`text-3xl font-bold font-mono ${(overallScore || 0) >= 80 ? "text-emerald-400" : (overallScore || 0) >= 60 ? "text-yellow-400" : "text-red-400"}`}>
                      {overallScore}%
                    </div>
                    <div className="text-[10px] text-gray-600">{isAr ? "متوسط الامتثال" : "Avg compliance"}</div>
                  </div>
                  <div className="text-xs text-center">
                    <span className="text-emerald-400 font-bold">{passingCount}</span>
                    <span className="text-gray-600">/{results.length} </span>
                    <span className="text-gray-500">{isAr ? "مطابق" : "passing"}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right panel: file detail */}
          <div className="flex-1 overflow-y-auto p-5">
            {!selectedResult && results.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
                <Shield className="h-12 w-12 text-emerald-500/30 mb-4" />
                <p className="text-gray-500 text-sm">
                  {isAr ? "أضف ملفاتك وابدأ الفحص" : "Add your files and start checking"}
                </p>
                <p className="text-gray-600 text-xs mt-2">
                  {isAr ? `الدستور النشط: ${(constitution?.laws || []).length} قوانين` : `Active constitution: ${(constitution?.laws || []).length} laws`}
                </p>
              </div>
            )}

            {selectedResult && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FileCode className="h-5 w-5 text-gray-400" />
                  <div>
                    <div className="text-sm font-bold text-white font-mono">{selectedResult.filename}</div>
                    <div className="text-[10px] text-gray-500">{selectedResult.violations.length} {isAr ? "مخالفة" : "violations"}</div>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className={`text-2xl font-bold font-mono ${selectedResult.score >= 80 ? "text-emerald-400" : selectedResult.score >= 60 ? "text-yellow-400" : "text-red-400"}`}>
                      {selectedResult.score}
                    </div>
                    <span className="text-gray-600 text-xs">/100</span>
                    {selectedResult.compliant
                      ? <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">{isAr ? "مطابق" : "COMPLIANT"}</span>
                      : <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-bold">{isAr ? "مخالف" : "VIOLATION"}</span>
                    }
                  </div>
                </div>

                {selectedResult.summary && (
                  <div className="p-3 bg-[#0d1827]/60 rounded-xl border border-gray-800/50">
                    <p className="text-xs text-gray-300">{selectedResult.summary}</p>
                  </div>
                )}

                {selectedResult.violations.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {isAr ? "المخالفات الدستورية" : "Constitutional Violations"}
                    </div>
                    {selectedResult.violations.map((v, i) => (
                      <div key={i} className={`p-3 rounded-xl border ${SEVERITY_COLOR[v.severity?.toLowerCase()] || SEVERITY_COLOR.medium}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border border-current">{v.severity}</span>
                          <span className="text-[10px] font-mono text-gray-400">{v.law}</span>
                        </div>
                        <p className="text-xs text-gray-300">{v.message}</p>
                      </div>
                    ))}
                  </div>
                )}

                {selectedResult.compliant && selectedResult.violations.length === 0 && (
                  <div className="p-4 bg-emerald-950/20 rounded-xl border border-emerald-900/30 flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
                    <p className="text-sm text-emerald-300">
                      {isAr ? "هذا الملف يمتثل بالكامل لجميع القوانين الدستورية" : "This file fully complies with all constitutional laws"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
