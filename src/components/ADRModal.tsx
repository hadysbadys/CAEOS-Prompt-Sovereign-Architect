import React, { useState, useCallback } from "react";
import { X, BookOpen, Copy, Check, Loader2, Download, ChevronDown, ChevronRight } from "lucide-react";

interface Props {
  constitution: any;
  blueprint: any;
  decisions: any[];
  projectName: string;
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

interface ADREntry {
  id: string;
  title: string;
  status: "accepted" | "proposed" | "deprecated";
  context: string;
  decision: string;
  consequences: string;
  related_laws: string[];
}

export const ADRModal: React.FC<Props> = ({
  constitution, blueprint, decisions, projectName, locale, onClose, addToast
}) => {
  const [loading, setLoading] = useState(false);
  const [adrs, setAdrs] = useState<ADREntry[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setLoading(true);
    setAdrs([]);
    try {
      const res = await fetch("/api/ai/adr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, blueprint, decisions, projectName, locale })
      });
      const data = await res.json();
      setAdrs(data.adrs || []);
    } catch (e: any) {
      addToast("error", e.message);
    } finally {
      setLoading(false);
    }
  }, [constitution, blueprint, decisions, projectName, locale, addToast]);

  const copyADR = useCallback((adr: ADREntry) => {
    const md = `# ${adr.id}: ${adr.title}\n\n**Status:** ${adr.status}\n\n## Context\n${adr.context}\n\n## Decision\n${adr.decision}\n\n## Consequences\n${adr.consequences}\n\n## Related Constitutional Laws\n${adr.related_laws.map(l => `- ${l}`).join("\n")}`;
    navigator.clipboard.writeText(md);
    setCopied(adr.id);
    setTimeout(() => setCopied(null), 2000);
    addToast("success", locale === "ar" ? "تم نسخ ADR!" : "ADR copied!");
  }, [addToast, locale]);

  const downloadAll = useCallback(() => {
    const allMd = adrs.map(adr =>
      `# ${adr.id}: ${adr.title}\n\n**Status:** ${adr.status}\n\n## Context\n${adr.context}\n\n## Decision\n${adr.decision}\n\n## Consequences\n${adr.consequences}\n\n## Related Constitutional Laws\n${adr.related_laws.map(l => `- ${l}`).join("\n")}\n\n---\n`
    ).join("\n");
    const blob = new Blob([allMd], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, "-")}-ADRs.md`;
    a.click();
    URL.revokeObjectURL(url);
    addToast("success", locale === "ar" ? "تم تحميل ملف ADRs.md" : "ADRs.md downloaded!");
  }, [adrs, projectName, addToast, locale]);

  const STATUS_CONFIG = {
    accepted: { color: "#10b981", label: "✅ Accepted" },
    proposed: { color: "#f59e0b", label: "🔄 Proposed" },
    deprecated: { color: "#ef4444", label: "❌ Deprecated" },
  };

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="bg-[#05080f] border border-cyan-900/40 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[0_0_60px_rgba(6,182,212,0.08)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-cyan-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white font-mono">
                {locale === "ar" ? "📖 سجلات القرارات المعمارية (ADR)" : "📖 Architectural Decision Records (ADR)"}
              </h3>
              <p className="text-[10px] text-cyan-500/50 font-mono">{projectName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {adrs.length > 0 && (
              <button onClick={downloadAll} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono hover:bg-cyan-500/25 transition-all cursor-pointer">
                <Download className="h-3 w-3" />
                {locale === "ar" ? "تحميل MD" : "Download MD"}
              </button>
            )}
            <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 space-y-3">
          {!adrs.length && !loading && (
            <div className="text-center py-8 space-y-4">
              <BookOpen className="h-12 w-12 text-cyan-400/30 mx-auto" />
              <p className="text-xs font-mono text-gray-600">
                {locale === "ar"
                  ? "سيولّد الذكاء الاصطناعي سجلات القرارات المعمارية بناءً على الدستور الهندسي والقرارات"
                  : "AI will generate ADRs based on your engineering constitution and architectural decisions"}
              </p>
              <button onClick={generate} className="mx-auto flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-black font-black text-sm hover:opacity-90 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] cursor-pointer">
                <BookOpen className="h-4 w-4" />
                {locale === "ar" ? "📖 ولّد ADRs" : "📖 Generate ADRs"}
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-8 space-y-3">
              <Loader2 className="h-10 w-10 text-cyan-500 animate-spin mx-auto" />
              <p className="text-sm font-mono text-cyan-400/70 animate-pulse">
                {locale === "ar" ? "يكتب سجلات القرارات..." : "Writing architectural decision records..."}
              </p>
            </div>
          )}

          {adrs.map((adr) => {
            const isOpen = expanded === adr.id;
            const cfg = STATUS_CONFIG[adr.status] || STATUS_CONFIG.proposed;
            return (
              <div key={adr.id} className="bg-black/30 border border-cyan-900/20 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpanded(isOpen ? null : adr.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/3 transition-all cursor-pointer"
                >
                  {isOpen ? <ChevronDown className="h-3.5 w-3.5 text-gray-600 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 text-gray-600 shrink-0" />}
                  <span className="text-[9px] font-bold font-mono text-cyan-500/70 shrink-0">{adr.id}</span>
                  <span className="text-[11px] font-bold text-white flex-1 truncate">{adr.title}</span>
                  <span className="text-[8px] font-mono shrink-0" style={{ color: cfg.color }}>{cfg.label}</span>
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 space-y-3 border-t border-cyan-900/15">
                    {[
                      { label: locale === "ar" ? "السياق" : "Context", value: adr.context },
                      { label: locale === "ar" ? "القرار" : "Decision", value: adr.decision },
                      { label: locale === "ar" ? "العواقب" : "Consequences", value: adr.consequences },
                    ].map((s, i) => (
                      <div key={i} className="pt-2">
                        <p className="text-[8px] font-mono text-cyan-500/50 uppercase tracking-widest mb-1">{s.label}</p>
                        <p className="text-[10px] font-mono text-gray-400 leading-relaxed">{s.value}</p>
                      </div>
                    ))}
                    {adr.related_laws?.length > 0 && (
                      <div>
                        <p className="text-[8px] font-mono text-cyan-500/50 uppercase tracking-widest mb-1">
                          {locale === "ar" ? "القوانين الدستورية المرتبطة" : "Related Constitutional Laws"}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {adr.related_laws.map((l, i) => (
                            <span key={i} className="text-[8px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400/70">{l}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    <button onClick={() => copyADR(adr)} className="flex items-center gap-1.5 text-[9px] font-mono text-gray-700 hover:text-gray-400 transition-all cursor-pointer">
                      {copied === adr.id ? <Check className="h-2.5 w-2.5 text-emerald-500" /> : <Copy className="h-2.5 w-2.5" />}
                      {copied === adr.id ? (locale === "ar" ? "تم النسخ" : "Copied") : (locale === "ar" ? "نسخ كـ Markdown" : "Copy as Markdown")}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
