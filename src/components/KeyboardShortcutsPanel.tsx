import React from "react";
import { X, Keyboard } from "lucide-react";

interface KeyboardShortcutsPanelProps {
  locale: "ar" | "en";
  onClose: () => void;
}

const SHORTCUTS = [
  { key: "K", descAr: "فتح/إغلاق لوحة الاختصارات", descEn: "Toggle Shortcuts Panel" },
  { key: "S", descAr: "فتح الإعدادات", descEn: "Open Settings" },
  { key: "M", descAr: "الانتقال لمتجر الدساتير", descEn: "Go to Marketplace" },
  { key: "B", descAr: "فتح البناء الذاتي (AI Builder)", descEn: "Open Autonomous Builder" },
  { key: "J", descAr: "فتح المحكّم الدستوري", descEn: "Open Constitutional Judge" },
  { key: "E", descAr: "فتح مركز التصدير", descEn: "Open Export Center" },
  { key: "R", descAr: "مراجعة متعددة النماذج (Qwen+Gemini)", descEn: "Multi-Model Review (Qwen+Gemini)" },
  { key: "C", descAr: "لوحة الامتثال الدستوري", descEn: "Constitutional Compliance Dashboard" },
  { key: "G", descAr: "وضع الألعاب (يحتاج Blueprint)", descEn: "Game Mode (needs Blueprint)" },
  { key: "O", descAr: "المدرّب الدستوري التفاعلي 🎓", descEn: "Constitution Coach 🎓" },
  { key: "I", descAr: "استيراد الدستور من ESLint/cursorrules", descEn: "Import Constitution from ESLint/.cursorrules" },
  { key: "T", descAr: "مكتبة قوالب القوانين (16 قانون)", descEn: "Law Template Library (16 laws)" },
  { key: "D", descAr: "بادج الدستور الهندسي SVG", descEn: "Constitutional Badge SVG" },
  { key: "Esc", descAr: "إغلاق جميع النوافذ المنبثقة", descEn: "Close all modals" },
];

const PIPELINE_SHORTCUTS = [
  { key: "Stage 1→", descAr: "تحليل النية — أدخل النص واضغط تحليل", descEn: "Intent Analysis — enter text and click Analyze" },
  { key: "Stage 2→", descAr: "اختر إجاباتك للأسئلة الأربعة", descEn: "Answer the 4 interrogation questions" },
  { key: "Stage 3→", descAr: "مجلس القرارات — تقييم تلقائي", descEn: "Decision Council — auto evaluation" },
  { key: "Stage 4→", descAr: "صادق على الدستور واختم", descEn: "Ratify the Constitution" },
  { key: "Stage 5→", descAr: "بلوبرنت + توقعات + تدقيق", descEn: "Blueprint + Forecast + Audit" },
];

const EXPORT_SHORTCUTS = [
  { key: "ZIP", descAr: "تحميل الملفات كـ ZIP archive", descEn: "Download project as ZIP archive" },
  { key: "PDF", descAr: "تقرير HTML جاهز للطباعة", descEn: "Print-ready HTML report" },
  { key: "MD", descAr: "تصدير الدستور كـ Markdown", descEn: "Export constitution as Markdown" },
  { key: "GitHub", descAr: "رفع المشروع على GitHub", descEn: "Push project to GitHub" },
  { key: "⚡ Code", descAr: "توليد كود TypeScript حقيقي", descEn: "Generate real TypeScript code" },
];

export const KeyboardShortcutsPanel: React.FC<KeyboardShortcutsPanelProps> = ({ locale, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-emerald-500/20 shadow-2xl overflow-hidden"
        style={{ background: "linear-gradient(145deg,#0b1422,#080d18)" }}
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-950/40">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Keyboard className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-mono">
                {locale === "ar" ? "اختصارات لوحة المفاتيح" : "Keyboard Shortcuts"}
              </h2>
              <p className="text-[10px] text-gray-500 font-mono">
                {locale === "ar" ? "اضغط K مرة أخرى للإغلاق" : "Press K again to close"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">

          {/* Global Shortcuts */}
          <section>
            <h3 className="text-[10px] font-bold font-mono text-emerald-400 uppercase tracking-widest mb-3">
              {locale === "ar" ? "اختصارات عامة" : "Global"}
            </h3>
            <div className="space-y-2">
              {SHORTCUTS.map(s => (
                <div key={s.key} className="flex items-center justify-between gap-3">
                  <kbd className="px-2.5 py-1 rounded-md bg-[#0d1526] border border-emerald-900/60 text-emerald-300 font-mono text-[11px] font-bold min-w-[48px] text-center shadow-[inset_0_-2px_0_rgba(0,0,0,0.4)]">
                    {s.key}
                  </kbd>
                  <span className="text-xs text-gray-400 flex-1">
                    {locale === "ar" ? s.descAr : s.descEn}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Pipeline Flow */}
          <section>
            <h3 className="text-[10px] font-bold font-mono text-blue-400 uppercase tracking-widest mb-3">
              {locale === "ar" ? "تدفق خط الأنابيب" : "Pipeline Flow"}
            </h3>
            <div className="space-y-2">
              {PIPELINE_SHORTCUTS.map(s => (
                <div key={s.key} className="flex items-center justify-between gap-3">
                  <kbd className="px-2.5 py-1 rounded-md bg-[#0d1526] border border-blue-900/60 text-blue-300 font-mono text-[10px] font-bold min-w-[60px] text-center shadow-[inset_0_-2px_0_rgba(0,0,0,0.4)] whitespace-nowrap">
                    {s.key}
                  </kbd>
                  <span className="text-xs text-gray-400 flex-1">
                    {locale === "ar" ? s.descAr : s.descEn}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Export Options */}
          <section>
            <h3 className="text-[10px] font-bold font-mono text-purple-400 uppercase tracking-widest mb-3">
              {locale === "ar" ? "خيارات التصدير" : "Export Options"}
            </h3>
            <div className="space-y-2">
              {EXPORT_SHORTCUTS.map(s => (
                <div key={s.key} className="flex items-center justify-between gap-3">
                  <kbd className="px-2.5 py-1 rounded-md bg-[#0d1526] border border-purple-900/60 text-purple-300 font-mono text-[10px] font-bold min-w-[48px] text-center shadow-[inset_0_-2px_0_rgba(0,0,0,0.4)]">
                    {s.key}
                  </kbd>
                  <span className="text-xs text-gray-400 flex-1">
                    {locale === "ar" ? s.descAr : s.descEn}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Tips */}
          <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/15 text-[10px] text-emerald-400/70 font-mono">
            {locale === "ar"
              ? "💡 تلميح: الاختصارات تعمل فقط خارج حقول الإدخال"
              : "💡 Tip: Shortcuts work only when not focused on input fields"}
          </div>
        </div>
      </div>
    </div>
  );
};
