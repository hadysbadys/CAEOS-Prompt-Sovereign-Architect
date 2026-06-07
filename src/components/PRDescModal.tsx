import React, { useState, useCallback } from "react";
import { X, GitPullRequest, Copy, Check, Loader2, Zap } from "lucide-react";

interface Props {
  constitution: any;
  blueprint: any;
  projectName: string;
  systemType: string;
  decisions: any[];
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

export const PRDescModal: React.FC<Props> = ({
  constitution, blueprint, projectName, systemType, decisions, locale, onClose, addToast
}) => {
  const [loading, setLoading] = useState(false);
  const [prText, setPrText] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = useCallback(async () => {
    setLoading(true);
    setPrText("");
    try {
      const res = await fetch("/api/ai/pr-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, blueprint, projectName, systemType, decisions, locale })
      });
      const data = await res.json();
      setPrText(data.prDescription || "");
    } catch (e: any) {
      addToast("error", e.message);
    } finally {
      setLoading(false);
    }
  }, [constitution, blueprint, projectName, systemType, decisions, locale, addToast]);

  const copy = useCallback(() => {
    navigator.clipboard.writeText(prText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast("success", locale === "ar" ? "تم النسخ!" : "Copied!");
  }, [prText, addToast, locale]);

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="bg-[#05080f] border border-pink-900/40 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[0_0_60px_rgba(236,72,153,0.08)] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-pink-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center">
              <GitPullRequest className="h-4 w-4 text-pink-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white font-mono">
                {locale === "ar" ? "📋 مولّد وصف الـ Pull Request" : "📋 Pull Request Description Generator"}
              </h3>
              <p className="text-[10px] text-pink-500/50 font-mono">{projectName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {prText && (
              <button onClick={copy} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-500/15 border border-pink-500/25 text-pink-300 text-[10px] font-mono hover:bg-pink-500/25 transition-all cursor-pointer">
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? (locale === "ar" ? "تم!" : "Done!") : (locale === "ar" ? "نسخ" : "Copy")}
              </button>
            )}
            <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 space-y-4">
          {!prText && !loading && (
            <div className="text-center py-8 space-y-4">
              <GitPullRequest className="h-12 w-12 text-pink-400/30 mx-auto" />
              <p className="text-xs font-mono text-gray-600">
                {locale === "ar"
                  ? "سيولّد الذكاء الاصطناعي وصفاً احترافياً لـ Pull Request يشمل التغييرات والقرارات الدستورية"
                  : "AI will generate a professional PR description including changes and constitutional decisions"}
              </p>
              <button onClick={generate} className="mx-auto flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-black text-sm hover:opacity-90 transition-all shadow-[0_0_20px_rgba(236,72,153,0.3)] cursor-pointer">
                <Zap className="h-4 w-4" />
                {locale === "ar" ? "⚡ ولّد الوصف" : "⚡ Generate PR Description"}
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-8 space-y-3">
              <Loader2 className="h-10 w-10 text-pink-500 animate-spin mx-auto" />
              <p className="text-sm font-mono text-pink-400/70 animate-pulse">
                {locale === "ar" ? "يصيغ وصف الـ PR..." : "Drafting PR description..."}
              </p>
            </div>
          )}

          {prText && (
            <div className="bg-[#030508] border border-white/5 rounded-xl p-4">
              <pre className="text-[11px] font-mono text-gray-300 leading-relaxed whitespace-pre-wrap">{prText}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
