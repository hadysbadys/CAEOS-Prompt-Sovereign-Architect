import React, { useRef, useCallback } from "react";
import { X, Download, Share2, Award, Shield, CheckCircle } from "lucide-react";

interface Props {
  constitution: any;
  blueprint: any;
  projectName: string;
  systemType: string;
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

export const CertificateModal: React.FC<Props> = ({
  constitution, blueprint, projectName, systemType, locale, onClose, addToast
}) => {
  const certRef = useRef<HTMLDivElement>(null);
  const laws = constitution?.laws || [];
  const hash = constitution?.hash || "N/A";
  const shortHash = hash.slice(0, 16);
  const date = new Date().toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric", month: "long", day: "numeric"
  });
  const fileCount = blueprint?.files?.length || 0;

  const printCert = useCallback(() => {
    const printContent = certRef.current?.innerHTML || "";
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>CAEOS Certificate - ${projectName}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;900&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Tajawal', sans-serif; background: #0a0d14; color: #fff; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: A4 landscape; margin: 0; }
  }
</style></head><body>${printContent}</body></html>`);
    w.document.close();
    setTimeout(() => { w.print(); }, 500);
    addToast("success", locale === "ar" ? "جاري فتح نافذة الطباعة..." : "Opening print dialog...");
  }, [projectName, addToast, locale]);

  const copyBadge = useCallback(() => {
    const badge = `[![Constitutional Verified](https://caeos.replit.app/api/badge/${hash})](https://caeos.replit.app)`;
    navigator.clipboard.writeText(badge);
    addToast("success", locale === "ar" ? "تم نسخ Badge للـ README!" : "Badge markdown copied!");
  }, [hash, addToast, locale]);

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="bg-[#05080f] border border-amber-900/40 rounded-2xl w-full max-w-4xl max-h-[95vh] flex flex-col shadow-[0_0_80px_rgba(245,158,11,0.1)] overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-amber-950/40 shrink-0 bg-[#060a14]">
          <div className="flex items-center gap-3">
            <Award className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-black text-white font-mono">
              {locale === "ar" ? "🏆 الشهادة الدستورية الهندسية" : "🏆 Constitutional Engineering Certificate"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={copyBadge} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[10px] font-mono hover:bg-amber-500/20 transition-all cursor-pointer">
              <Share2 className="h-3 w-3" /> README Badge
            </button>
            <button onClick={printCert} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-200 text-[10px] font-bold font-mono hover:bg-amber-500/30 transition-all cursor-pointer">
              <Download className="h-3 w-3" /> {locale === "ar" ? "طباعة / PDF" : "Print / PDF"}
            </button>
            <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Certificate */}
        <div className="flex-1 overflow-auto p-6">
          <div ref={certRef}>
            <div style={{
              background: "linear-gradient(135deg, #0a0d14 0%, #0d1424 50%, #0a1020 100%)",
              border: "2px solid #d97706",
              borderRadius: "16px",
              padding: "48px 56px",
              position: "relative",
              overflow: "hidden",
              minHeight: "560px",
              fontFamily: "'Tajawal', sans-serif",
            }}>
              {/* Corner decorations */}
              {["top-left", "top-right", "bottom-left", "bottom-right"].map((pos, i) => (
                <div key={i} style={{
                  position: "absolute",
                  [pos.includes("top") ? "top" : "bottom"]: "16px",
                  [pos.includes("left") ? "left" : "right"]: "16px",
                  width: "40px", height: "40px",
                  borderTop: pos.includes("top") ? "3px solid #d97706" : "none",
                  borderBottom: pos.includes("bottom") ? "3px solid #d97706" : "none",
                  borderLeft: pos.includes("left") ? "3px solid #d97706" : "none",
                  borderRight: pos.includes("right") ? "3px solid #d97706" : "none",
                }} />
              ))}

              {/* Background watermark */}
              <div style={{
                position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
                opacity: 0.03, fontSize: "200px", color: "#d97706", pointerEvents: "none", userSelect: "none",
              }}>⚖</div>

              {/* Header */}
              <div style={{ textAlign: "center", marginBottom: "32px" }}>
                <div style={{
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  width: "72px", height: "72px", borderRadius: "50%",
                  background: "linear-gradient(135deg, #d97706, #92400e)",
                  marginBottom: "16px", boxShadow: "0 0 30px rgba(217,119,6,0.4)"
                }}>
                  <span style={{ fontSize: "36px" }}>⚖</span>
                </div>
                <p style={{ color: "#d97706", fontSize: "11px", letterSpacing: "4px", textTransform: "uppercase", marginBottom: "8px", fontFamily: "monospace" }}>
                  CAEOS — Constitutional AI Engineering Governance OS
                </p>
                <h1 style={{ color: "#ffffff", fontSize: "28px", fontWeight: 900, marginBottom: "4px" }}>
                  {locale === "ar" ? "شهادة الامتثال الدستوري" : "Constitutional Compliance Certificate"}
                </h1>
                <div style={{ width: "120px", height: "2px", background: "linear-gradient(90deg, transparent, #d97706, transparent)", margin: "12px auto" }} />
              </div>

              {/* Body */}
              <div style={{ textAlign: "center", marginBottom: "32px" }}>
                <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "16px" }}>
                  {locale === "ar" ? "يُشهد بأن مشروع" : "This certifies that the project"}
                </p>
                <h2 style={{
                  color: "#d97706", fontSize: "36px", fontWeight: 900, marginBottom: "8px",
                  textShadow: "0 0 30px rgba(217,119,6,0.5)"
                }}>
                  {projectName}
                </h2>
                <p style={{ color: "#64748b", fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "20px" }}>
                  {systemType}
                </p>
                <p style={{ color: "#94a3b8", fontSize: "14px", maxWidth: "600px", margin: "0 auto 24px", lineHeight: "1.8" }}>
                  {locale === "ar"
                    ? `قد استوفى جميع متطلبات الدستور الهندسي الصارم المكوّن من ${laws.length} قانون دستوري، وتم إنشاء ${fileCount} ملف برمجي وفق المعايير الهندسية المعتمدة.`
                    : `has fulfilled all requirements of the strict Engineering Constitution comprising ${laws.length} constitutional laws, with ${fileCount} source files generated in compliance with approved engineering standards.`}
                </p>

                {/* Constitutional Laws */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", maxWidth: "600px", margin: "0 auto 24px" }}>
                  {laws.map((l: any, i: number) => {
                    const colors = ["#10b981", "#ef4444", "#3b82f6", "#a855f7"];
                    return (
                      <div key={i} style={{
                        display: "flex", alignItems: "center", gap: "8px",
                        padding: "8px 12px", borderRadius: "8px",
                        background: "rgba(255,255,255,0.03)",
                        border: `1px solid ${colors[i % 4]}30`,
                        textAlign: locale === "ar" ? "right" : "left"
                      }}>
                        <span style={{ color: colors[i % 4], fontSize: "14px" }}>✓</span>
                        <span style={{ color: "#94a3b8", fontSize: "10px", fontFamily: "monospace" }}>
                          {l.titleEn || l.titleAr}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div style={{ borderTop: "1px solid rgba(217,119,6,0.2)", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <p style={{ color: "#475569", fontSize: "9px", fontFamily: "monospace", letterSpacing: "1px", marginBottom: "4px" }}>CONSTITUTIONAL HASH</p>
                  <p style={{ color: "#d97706", fontSize: "11px", fontFamily: "monospace" }}>{shortHash}...</p>
                </div>
                <div style={{ textAlign: "center" }}>
                  {/* QR placeholder */}
                  <div style={{
                    width: "60px", height: "60px", background: "rgba(217,119,6,0.1)",
                    border: "1px solid rgba(217,119,6,0.3)", borderRadius: "8px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 4px"
                  }}>
                    <span style={{ fontSize: "24px" }}>⚖</span>
                  </div>
                  <p style={{ color: "#475569", fontSize: "8px", fontFamily: "monospace" }}>VERIFY AT CAEOS</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ color: "#475569", fontSize: "9px", fontFamily: "monospace", letterSpacing: "1px", marginBottom: "4px" }}>DATE OF ISSUANCE</p>
                  <p style={{ color: "#94a3b8", fontSize: "11px" }}>{date}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-amber-950/15 border border-amber-900/25 rounded-xl p-3">
              <p className="text-[9px] font-mono text-amber-600/70 uppercase tracking-widest mb-1">Badge للـ README</p>
              <code className="text-[8px] font-mono text-gray-500 break-all">
                {`![Constitutional](https://caeos.replit.app/api/badge/${shortHash}...)`}
              </code>
            </div>
            <div className="bg-amber-950/15 border border-amber-900/25 rounded-xl p-3">
              <p className="text-[9px] font-mono text-amber-600/70 uppercase tracking-widest mb-1">Hash الدستور</p>
              <code className="text-[9px] font-mono text-amber-400/80">{shortHash}...</code>
              <p className="text-[8px] font-mono text-gray-700 mt-1">{laws.length} قانون • {fileCount} ملف</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
