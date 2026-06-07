import React, { useState, useCallback } from "react";
import { X, FileText, Copy, Check, Loader2, Download, Eye, Code2 } from "lucide-react";

interface Props {
  constitution: any;
  blueprint: any;
  decisions: any[];
  projectName: string;
  systemType: string;
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

export const READMEModal: React.FC<Props> = ({
  constitution, blueprint, decisions, projectName, systemType, locale, onClose, addToast
}) => {
  const [loading, setLoading] = useState(false);
  const [readmeText, setReadmeText] = useState("");
  const [viewMode, setViewMode] = useState<"raw" | "preview">("raw");
  const [copied, setCopied] = useState(false);

  const generate = useCallback(async () => {
    setLoading(true);
    setReadmeText("");
    try {
      const res = await fetch("/api/ai/readme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, blueprint, decisions, projectName, systemType, locale })
      });
      const data = await res.json();
      setReadmeText(data.readme || "");
    } catch (e: any) {
      addToast("error", e.message);
    } finally {
      setLoading(false);
    }
  }, [constitution, blueprint, decisions, projectName, systemType, locale, addToast]);

  const copy = useCallback(() => {
    navigator.clipboard.writeText(readmeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast("success", locale === "ar" ? "تم نسخ README!" : "README copied!");
  }, [readmeText, addToast, locale]);

  const download = useCallback(() => {
    const blob = new Blob([readmeText], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    a.click();
    URL.revokeObjectURL(url);
    addToast("success", locale === "ar" ? "تم تحميل README.md" : "README.md downloaded!");
  }, [readmeText, addToast, locale]);

  // Simple markdown to HTML preview
  const renderMarkdown = (md: string) => {
    return md
      .replace(/^# (.+)$/gm, '<h1 style="color:#10b981;font-size:1.4em;font-weight:900;margin:16px 0 8px">$1</h1>')
      .replace(/^## (.+)$/gm, '<h2 style="color:#a855f7;font-size:1.1em;font-weight:700;margin:12px 0 6px">$1</h2>')
      .replace(/^### (.+)$/gm, '<h3 style="color:#06b6d4;font-size:1em;font-weight:600;margin:8px 0 4px">$3</h3>'.replace('$3','$1'))
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#e2e8f0">$1</strong>')
      .replace(/`([^`]+)`/g, '<code style="background:#0f172a;color:#10b981;padding:1px 4px;border-radius:3px;font-size:0.85em">$1</code>')
      .replace(/^- (.+)$/gm, '<li style="color:#94a3b8;margin:2px 0;padding-left:16px;list-style:disc">$1</li>')
      .replace(/^> (.+)$/gm, '<blockquote style="border-left:3px solid #475569;padding-left:12px;color:#64748b;margin:8px 0">$1</blockquote>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" style="max-width:100%;border-radius:6px" />')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#06b6d4;text-decoration:underline">$1</a>');
  };

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="bg-[#05080f] border border-teal-900/40 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-[0_0_60px_rgba(20,184,166,0.08)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-teal-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center">
              <FileText className="h-4 w-4 text-teal-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white font-mono">
                {locale === "ar" ? "📝 مولّد README الاحترافي" : "📝 Professional README Generator"}
              </h3>
              <p className="text-[10px] text-teal-500/50 font-mono">{projectName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {readmeText && (
              <>
                <div className="flex items-center bg-black/30 border border-white/5 rounded-lg p-0.5">
                  <button onClick={() => setViewMode("raw")} className={`flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono transition-all cursor-pointer ${viewMode === "raw" ? "bg-teal-500/20 text-teal-300" : "text-gray-600 hover:text-gray-400"}`}>
                    <Code2 className="h-2.5 w-2.5" /> Raw
                  </button>
                  <button onClick={() => setViewMode("preview")} className={`flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono transition-all cursor-pointer ${viewMode === "preview" ? "bg-teal-500/20 text-teal-300" : "text-gray-600 hover:text-gray-400"}`}>
                    <Eye className="h-2.5 w-2.5" /> Preview
                  </button>
                </div>
                <button onClick={copy} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-500/15 border border-teal-500/25 text-teal-300 text-[10px] font-mono hover:bg-teal-500/25 transition-all cursor-pointer">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? (locale === "ar" ? "✓" : "✓") : (locale === "ar" ? "نسخ" : "Copy")}
                </button>
                <button onClick={download} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-200 text-[10px] font-bold font-mono hover:bg-teal-500/30 transition-all cursor-pointer">
                  <Download className="h-3 w-3" /> README.md
                </button>
              </>
            )}
            <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5">
          {!readmeText && !loading && (
            <div className="text-center py-10 space-y-4">
              <FileText className="h-12 w-12 text-teal-400/30 mx-auto" />
              <p className="text-xs font-mono text-gray-600 max-w-sm mx-auto">
                {locale === "ar"
                  ? "سيولّد الذكاء الاصطناعي ملف README.md احترافياً مع badges، تعليمات التثبيت، الـ API docs، والقوانين الدستورية"
                  : "AI will generate a professional README.md with badges, installation instructions, API docs, and constitutional laws"}
              </p>
              <button onClick={generate} className="mx-auto flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-black font-black text-sm hover:opacity-90 transition-all shadow-[0_0_20px_rgba(20,184,166,0.3)] cursor-pointer">
                <FileText className="h-4 w-4" />
                {locale === "ar" ? "📝 ولّد README" : "📝 Generate README"}
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-10 space-y-3">
              <Loader2 className="h-10 w-10 text-teal-500 animate-spin mx-auto" />
              <p className="text-sm font-mono text-teal-400/70 animate-pulse">
                {locale === "ar" ? "يكتب README الاحترافي..." : "Writing professional README..."}
              </p>
            </div>
          )}

          {readmeText && viewMode === "raw" && (
            <pre className="text-[11px] font-mono text-gray-300 leading-relaxed whitespace-pre-wrap bg-[#030508] border border-white/5 rounded-xl p-4">{readmeText}</pre>
          )}

          {readmeText && viewMode === "preview" && (
            <div
              className="prose prose-sm max-w-none bg-[#030508] border border-white/5 rounded-xl p-6 text-gray-300 text-[12px] leading-relaxed"
              dir={locale === "ar" ? "rtl" : "ltr"}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(readmeText) }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
