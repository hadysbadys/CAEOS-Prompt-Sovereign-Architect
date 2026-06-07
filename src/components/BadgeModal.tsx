import React, { useState, useEffect } from "react";
import { X, Copy, Check, ExternalLink, Shield, Code2 } from "lucide-react";

interface Props {
  constitution: any;
  projectName?: string;
  locale?: string;
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

type BadgeStyle = "flat" | "for-the-badge" | "plastic";

const STYLES: { id: BadgeStyle; label: string }[] = [
  { id: "flat", label: "Flat" },
  { id: "for-the-badge", label: "For The Badge" },
  { id: "plastic", label: "Plastic" },
];

export default function BadgeModal({ constitution, projectName, locale, onClose, addToast }: Props) {
  const isAr = locale === "ar";
  const hash = constitution?.hash || "unknown";
  const shortHash = hash.slice(0, 8);
  const [style, setStyle] = useState<BadgeStyle>("flat");
  const [copied, setCopied] = useState<string | null>(null);
  const [svgContent, setSvgContent] = useState<string>("");

  const badgeUrl = `/api/badge/${hash}?style=${style}`;
  const absoluteUrl = `${window.location.origin}/api/badge/${hash}?style=${style}`;

  const markdownCode = `[![CAEOS Constitutional](${absoluteUrl})](${window.location.origin})`;
  const htmlCode = `<a href="${window.location.origin}"><img src="${absoluteUrl}" alt="CAEOS Constitutional" /></a>`;
  const urlCode = absoluteUrl;

  useEffect(() => {
    fetch(badgeUrl)
      .then(r => r.text())
      .then(setSvgContent)
      .catch(() => setSvgContent(""));
  }, [badgeUrl]);

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      addToast("success", isAr ? `✅ تم نسخ ${label}` : `✅ Copied ${label}`);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      addToast("error", isAr ? "فشل النسخ" : "Copy failed");
    }
  };

  const snippets = [
    { id: "markdown", label: "Markdown", code: markdownCode, color: "text-blue-400 border-blue-900/30 bg-blue-500/5" },
    { id: "html", label: "HTML", code: htmlCode, color: "text-orange-400 border-orange-900/30 bg-orange-500/5" },
    { id: "url", label: "Direct URL", code: urlCode, color: "text-emerald-400 border-emerald-900/30 bg-emerald-500/5" },
  ];

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#070f1d] border border-emerald-900/50 rounded-2xl w-full max-w-md shadow-[0_0_60px_rgba(16,185,129,0.1)] overflow-hidden"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: "Tajawal,sans-serif" }}
        dir={isAr ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-emerald-900/30">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              {isAr ? "بادج الدستور الهندسي" : "Constitutional Badge"}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5 font-mono">
              {isAr ? `Hash: ${shortHash}…` : `Hash: ${shortHash}…`}
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg border border-emerald-900/40 bg-emerald-950/30 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Badge Preview */}
          <div className="flex flex-col items-center gap-3 p-5 bg-[#0d1827]/60 rounded-xl border border-gray-800/50">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">{isAr ? "معاينة البادج" : "Badge Preview"}</div>
            {svgContent ? (
              <div dangerouslySetInnerHTML={{ __html: svgContent }} className="scale-150 my-2" />
            ) : (
              <div className="h-8 w-48 bg-gray-800 rounded animate-pulse" />
            )}
            <div className="text-[10px] text-gray-600 font-mono">{projectName || "CAEOS Project"}</div>
          </div>

          {/* Style selector */}
          <div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider font-mono mb-2">{isAr ? "النمط" : "Style"}</div>
            <div className="flex gap-2">
              {STYLES.map(s => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    style === s.id
                      ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                      : "bg-transparent border-gray-800/50 text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Code snippets */}
          <div className="space-y-2">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">{isAr ? "كود المشاركة" : "Embed Code"}</div>
            {snippets.map(s => (
              <div key={s.id} className={`rounded-xl border p-3 ${s.color}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider font-mono">{s.label}</span>
                  <button
                    onClick={() => copyText(s.code, s.label)}
                    className="h-6 w-6 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all cursor-pointer"
                  >
                    {copied === s.label ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 text-gray-400" />}
                  </button>
                </div>
                <code className="text-[10px] text-gray-400 font-mono break-all leading-relaxed block">{s.code}</code>
              </div>
            ))}
          </div>

          {/* Direct link */}
          <a
            href={badgeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2 rounded-xl border border-gray-800/50 text-gray-500 hover:text-gray-300 text-xs transition-all hover:bg-gray-800/20 cursor-pointer"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {isAr ? "فتح البادج مباشرة" : "Open badge directly"}
          </a>
        </div>
      </div>
    </div>
  );
}
