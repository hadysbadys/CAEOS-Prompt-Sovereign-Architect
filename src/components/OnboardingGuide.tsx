import React, { useState, useEffect } from "react";
import {
  Shield, Cpu, FileText, CheckCircle, Layers, Code2, Download,
  Mic2, Play, ArrowRight, ArrowLeft, X, Sparkles, GitBranch,
  BookOpen, Zap, Eye, Activity, Star, ChevronRight
} from "lucide-react";

interface OnboardingGuideProps {
  locale: "ar" | "en";
  onClose: () => void;
}

interface Slide {
  icon: React.ReactNode;
  badge: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  cards?: { iconBg: string; icon: React.ReactNode; labelAr: string; labelEn: string }[];
  step?: number;
}

const slides: Slide[] = [
  {
    icon: <Shield className="h-10 w-10 text-emerald-400" />,
    badge: "مرحباً بك",
    titleAr: "مرحباً في CAEOS",
    titleEn: "Welcome to CAEOS",
    descAr: "المعماري السيادي لحوكمة الأنظمة — يحوّل فكرتك الخام إلى دستور هندسي فولاذي وخطة تقنية متكاملة جاهزة للتنفيذ.",
    descEn: "The Sovereign Constitutional Engineering Engine — transforms your raw idea into steel-grade architectural laws and a complete technical blueprint ready for implementation.",
    cards: [
      { iconBg: "bg-emerald-500/15 border-emerald-500/30", icon: <Cpu className="h-4 w-4 text-emerald-400" />, labelAr: "ذكاء اصطناعي", labelEn: "AI Engine" },
      { iconBg: "bg-purple-500/15 border-purple-500/30", icon: <Shield className="h-4 w-4 text-purple-400" />, labelAr: "دستور هندسي", labelEn: "Constitutional Laws" },
      { iconBg: "bg-teal-500/15 border-teal-500/30", icon: <Code2 className="h-4 w-4 text-teal-400" />, labelAr: "توليد كود", labelEn: "Code Generation" },
      { iconBg: "bg-amber-500/15 border-amber-500/30", icon: <Download className="h-4 w-4 text-amber-400" />, labelAr: "تصدير كامل", labelEn: "Full Export" },
    ]
  },
  {
    icon: <Layers className="h-10 w-10 text-purple-400" />,
    badge: "خط الأنابيب",
    titleAr: "5 مراحل إلزامية",
    titleEn: "5 Mandatory Stages",
    descAr: "لا يمكن تجاوز أي مرحلة. كل مرحلة تُغذّي التالية بنتائجها لضمان دستور هندسي متكامل ودقيق.",
    descEn: "No stage can be skipped. Each stage feeds its results to the next, guaranteeing a comprehensive and precise engineering constitution.",
    cards: [
      { iconBg: "bg-blue-500/15 border-blue-500/30", icon: <Eye className="h-4 w-4 text-blue-400" />, labelAr: "١· تحليل النوايا", labelEn: "1· Intent Analysis" },
      { iconBg: "bg-indigo-500/15 border-indigo-500/30", icon: <Activity className="h-4 w-4 text-indigo-400" />, labelAr: "٢· استجواب عميق", labelEn: "2· Deep Interrogation" },
      { iconBg: "bg-violet-500/15 border-violet-500/30", icon: <CheckCircle className="h-4 w-4 text-violet-400" />, labelAr: "٣· مجلس القرارات", labelEn: "3· Decision Council" },
      { iconBg: "bg-emerald-500/15 border-emerald-500/30", icon: <Shield className="h-4 w-4 text-emerald-400" />, labelAr: "٤· الدستور", labelEn: "4· Constitution" },
      { iconBg: "bg-amber-500/15 border-amber-500/30", icon: <Code2 className="h-4 w-4 text-amber-400" />, labelAr: "٥· البلوبرنت", labelEn: "5· Blueprint" },
    ]
  },
  {
    icon: <Sparkles className="h-10 w-10 text-blue-400" />,
    badge: "المرحلة ١",
    titleAr: "أدخل فكرتك",
    titleEn: "Enter Your Idea",
    descAr: "اكتب اسم مشروعك وصف فكرتك بتفاصيل واضحة — من سيستخدم النظام؟ ما المشكلة التي يحلها؟ ما متطلبات الأمان؟ كلما كان وصفك أدق، كان الدستور أكثر شمولاً.",
    descEn: "Write your project name and describe your idea clearly — who will use the system? What problem does it solve? What are the security requirements? The more precise your description, the more comprehensive the constitution.",
    cards: [
      { iconBg: "bg-blue-500/15 border-blue-500/30", icon: <FileText className="h-4 w-4 text-blue-400" />, labelAr: "اسم المشروع", labelEn: "Project Name" },
      { iconBg: "bg-teal-500/15 border-teal-500/30", icon: <Cpu className="h-4 w-4 text-teal-400" />, labelAr: "نوع النظام", labelEn: "System Type" },
      { iconBg: "bg-indigo-500/15 border-indigo-500/30", icon: <Sparkles className="h-4 w-4 text-indigo-400" />, labelAr: "وصف تفصيلي", labelEn: "Detailed Description" },
    ]
  },
  {
    icon: <Activity className="h-10 w-10 text-teal-400" />,
    badge: "المراحل ٢-٣",
    titleAr: "التحليل والاستجواب",
    titleEn: "Analysis & Interrogation",
    descAr: "الذكاء الاصطناعي يستخرج النوايا والمخاطر، ثم يطرح 4 أسئلة تقنية مصيرية مع خيارات مقارنة موصى بها — تحديد قاعدة البيانات، معمارية الـ Backend، وأسلوب الـ Styling.",
    descEn: "The AI extracts intents and risks, then poses 4 critical technical questions with recommended comparison options — determining the Database, Backend architecture, and Styling approach.",
    cards: [
      { iconBg: "bg-emerald-500/15 border-emerald-500/30", icon: <CheckCircle className="h-4 w-4 text-emerald-400" />, labelAr: "توصية ذكية", labelEn: "Smart Recommendation" },
      { iconBg: "bg-blue-500/15 border-blue-500/30", icon: <Activity className="h-4 w-4 text-blue-400" />, labelAr: "مقارنة تقنية", labelEn: "Tech Comparison" },
      { iconBg: "bg-amber-500/15 border-amber-500/30", icon: <Shield className="h-4 w-4 text-amber-400" />, labelAr: "تحليل المخاطر", labelEn: "Risk Analysis" },
    ]
  },
  {
    icon: <Shield className="h-10 w-10 text-amber-400" />,
    badge: "المرحلة ٤",
    titleAr: "الدستور الهندسي",
    titleEn: "Engineering Constitution",
    descAr: "4 قوانين هندسية صارمة غير قابلة للكسر + Constitutional Hash فريد. كل قانون يغطي: البنية، الأمان، الجودة، والحوكمة. يُحفظ تلقائياً بقاعدة البيانات مع نظام versioning كامل.",
    descEn: "4 strict unbreakable engineering laws + unique Constitutional Hash. Each law covers: Structure, Security, Quality, and Governance. Auto-saved to the database with full versioning system.",
    cards: [
      { iconBg: "bg-amber-500/15 border-amber-500/30", icon: <Shield className="h-4 w-4 text-amber-400" />, labelAr: "بنية النظام", labelEn: "System Structure" },
      { iconBg: "bg-red-500/15 border-red-500/30", icon: <Shield className="h-4 w-4 text-red-400" />, labelAr: "أمان الكود", labelEn: "Code Security" },
      { iconBg: "bg-blue-500/15 border-blue-500/30", icon: <CheckCircle className="h-4 w-4 text-blue-400" />, labelAr: "معيار الجودة", labelEn: "Quality Standard" },
      { iconBg: "bg-purple-500/15 border-purple-500/30", icon: <Layers className="h-4 w-4 text-purple-400" />, labelAr: "الحوكمة", labelEn: "Governance" },
    ]
  },
  {
    icon: <Code2 className="h-10 w-10 text-teal-400" />,
    badge: "المرحلة ٥",
    titleAr: "البلوبرنت والتقرير",
    titleEn: "Blueprint & Final Report",
    descAr: "هيكل الملفات الكامل، شيفرة TypeScript جاهزة، تقرير Forecast للصحة المعمارية، مقارنة معمارية (Monolith vs Cloud-Native)، ومدقق أمني Red Team لاختبار الامتثال.",
    descEn: "Complete file structure, ready TypeScript code, architectural health Forecast report, architectural comparison (Monolith vs Cloud-Native), and a Red Team security auditor for compliance testing.",
    cards: [
      { iconBg: "bg-teal-500/15 border-teal-500/30", icon: <Code2 className="h-4 w-4 text-teal-400" />, labelAr: "توليد كود", labelEn: "Code Generator" },
      { iconBg: "bg-emerald-500/15 border-emerald-500/30", icon: <Activity className="h-4 w-4 text-emerald-400" />, labelAr: "تقرير الصحة", labelEn: "Health Forecast" },
      { iconBg: "bg-purple-500/15 border-purple-500/30", icon: <Layers className="h-4 w-4 text-purple-400" />, labelAr: "خريطة D3.js", labelEn: "D3.js Map" },
      { iconBg: "bg-red-500/15 border-red-500/30", icon: <Shield className="h-4 w-4 text-red-400" />, labelAr: "مدقق أمني", labelEn: "Red Team Auditor" },
    ]
  },
  {
    icon: <Download className="h-10 w-10 text-emerald-400" />,
    badge: "التصدير",
    titleAr: "تصدير كامل لمشروعك",
    titleEn: "Full Project Export",
    descAr: "صدّر مشروعك بعدة صيغ: ZIP (كود + CONSTITUTION.md)، PDF احترافي للطباعة، أو أنشئ GitHub Repository كاملاً مع commit في ثوانٍ.",
    descEn: "Export your project in multiple formats: ZIP (code + CONSTITUTION.md), professional print-ready PDF, or create a complete GitHub Repository with a full commit in seconds.",
    cards: [
      { iconBg: "bg-emerald-500/15 border-emerald-500/30", icon: <Download className="h-4 w-4 text-emerald-400" />, labelAr: "تحميل ZIP", labelEn: "Download ZIP" },
      { iconBg: "bg-red-500/15 border-red-500/30", icon: <FileText className="h-4 w-4 text-red-400" />, labelAr: "تقرير PDF", labelEn: "PDF Report" },
      { iconBg: "bg-gray-400/15 border-gray-400/30", icon: <GitBranch className="h-4 w-4 text-gray-300" />, labelAr: "GitHub Repo", labelEn: "GitHub Repo" },
    ]
  },
  {
    icon: <Mic2 className="h-10 w-10 text-rose-400" />,
    badge: "الخبرة الصوتية",
    titleAr: "الراوي الصوتي والموسيقى",
    titleEn: "Voice Narrator & Music",
    descAr: "18 شخصية راوٍ مميزة (سينمائي، دراما، طبيعي...) بلهجة مصرية عامية 95%. محرك موسيقى توليدي بـ5 مقطوعات (بيانو، ماقام، جاز...) يعزز التركيز أثناء العمل.",
    descEn: "18 distinct narrator personas (Cinematic, Drama, Natural...) with 95% Egyptian dialect. Generative music engine with 5 compositions (Piano, Maqam, Jazz...) enhancing focus during work.",
    cards: [
      { iconBg: "bg-rose-500/15 border-rose-500/30", icon: <Mic2 className="h-4 w-4 text-rose-400" />, labelAr: "١٨ شخصية راوٍ", labelEn: "18 Narrator Personas" },
      { iconBg: "bg-purple-500/15 border-purple-500/30", icon: <Play className="h-4 w-4 text-purple-400" />, labelAr: "٥ مقطوعات موسيقية", labelEn: "5 Music Pieces" },
      { iconBg: "bg-teal-500/15 border-teal-500/30", icon: <Zap className="h-4 w-4 text-teal-400" />, labelAr: "Google/ElevenLabs/DashScope", labelEn: "3 TTS Engines" },
    ]
  },
];

export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({ locale, onClose }) => {
  const [step, setStep] = useState(0);
  const [dontShow, setDontShow] = useState(false);
  const [exiting, setExiting] = useState(false);

  const current = slides[step];
  const isLast = step === slides.length - 1;
  const isFirst = step === 0;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        if (!isLast) setStep(s => s + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        if (!isFirst) setStep(s => s - 1);
      } else if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [step, isLast, isFirst]);

  const handleClose = () => {
    if (dontShow) localStorage.setItem("caeos_onboarding_done", "true");
    setExiting(true);
    setTimeout(onClose, 300);
  };

  const handleStart = () => {
    localStorage.setItem("caeos_onboarding_done", "true");
    setExiting(true);
    setTimeout(onClose, 300);
  };

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-300 ${exiting ? "opacity-0 scale-95" : "opacity-100 scale-100"}`}>
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#020508]/90 backdrop-blur-md"
        onClick={handleClose}
      />

      {/* Card */}
      <div className="relative w-full max-w-2xl bg-[#080d1a] border border-emerald-900/30 rounded-2xl shadow-[0_0_80px_rgba(16,185,129,0.08)] overflow-hidden">
        {/* Top accent line */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

        {/* Header bar */}
        <div className="flex items-center justify-between px-5 pt-4 pb-0">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-400 shrink-0" />
            <span className="text-[11px] font-mono font-bold text-emerald-400/70 tracking-widest uppercase">CAEOS</span>
            <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">GUIDE</span>
          </div>
          <button
            onClick={handleClose}
            className="h-6 w-6 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-gray-300 transition-all"
          >
            <X className="h-3 w-3" />
          </button>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-1.5 pt-3 pb-1">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`rounded-full transition-all duration-300 ${
                i === step
                  ? "w-5 h-1.5 bg-emerald-400"
                  : i < step
                    ? "w-1.5 h-1.5 bg-emerald-600/60"
                    : "w-1.5 h-1.5 bg-white/10"
              }`}
            />
          ))}
          <span className="text-[9px] font-mono text-gray-600 mr-2 ml-2">{step + 1}/{slides.length}</span>
        </div>

        {/* Slide content */}
        <div className="px-8 pt-5 pb-4 min-h-[340px] flex flex-col items-center text-center">
          {/* Icon with glow */}
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-white/5 to-white/0 border border-white/8 flex items-center justify-center mb-4 shadow-[0_8px_32px_rgba(16,185,129,0.1)]">
            {current.icon}
          </div>

          {/* Badge */}
          <span className="text-[10px] font-mono font-bold text-emerald-400/60 uppercase tracking-widest mb-2">
            {current.badge}
          </span>

          {/* Title */}
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-tight">
            {locale === "ar" ? current.titleAr : current.titleEn}
          </h2>

          {/* Description */}
          <p className="text-sm text-gray-400 leading-relaxed max-w-lg mb-5">
            {locale === "ar" ? current.descAr : current.descEn}
          </p>

          {/* Feature Cards */}
          {current.cards && (
            <div className={`grid gap-2 w-full max-w-lg ${
              current.cards.length === 5 ? "grid-cols-5" :
              current.cards.length === 4 ? "grid-cols-2 sm:grid-cols-4" :
              current.cards.length === 3 ? "grid-cols-3" : "grid-cols-2"
            }`}>
              {current.cards.map((card, ci) => (
                <div
                  key={ci}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border bg-transparent ${card.iconBg} transition-all`}
                >
                  <div className="h-7 w-7 rounded-lg bg-black/30 flex items-center justify-center">
                    {card.icon}
                  </div>
                  <span className="text-[9.5px] font-medium text-gray-300 text-center leading-tight">
                    {locale === "ar" ? card.labelAr : card.labelEn}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer navigation */}
        <div className="flex items-center justify-between px-6 pb-5 pt-2 border-t border-white/5">
          {/* Don't show again */}
          <label className="flex items-center gap-2 cursor-pointer group">
            <div
              onClick={() => setDontShow(!dontShow)}
              className={`h-4 w-4 rounded border transition-all ${dontShow ? "bg-emerald-500 border-emerald-500" : "bg-transparent border-gray-600 group-hover:border-gray-400"} flex items-center justify-center`}
            >
              {dontShow && <CheckCircle className="h-3 w-3 text-black" />}
            </div>
            <span className="text-[10px] text-gray-500 group-hover:text-gray-400 transition-colors select-none">
              {locale === "ar" ? "لا تعرض هذا مجدداً" : "Don't show again"}
            </span>
          </label>

          {/* Nav buttons */}
          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="h-8 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 hover:text-white text-[11px] font-mono transition-all flex items-center gap-1.5 active:scale-95"
              >
                <ArrowLeft className="h-3 w-3" />
                {locale === "ar" ? "السابق" : "Back"}
              </button>
            )}

            {isFirst && (
              <button
                onClick={handleClose}
                className="h-8 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-500 text-[11px] font-mono transition-all active:scale-95"
              >
                {locale === "ar" ? "تخطّي" : "Skip"}
              </button>
            )}

            {!isLast ? (
              <button
                onClick={() => setStep(s => s + 1)}
                className="h-8 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-bold font-mono transition-all flex items-center gap-1.5 active:scale-95 shadow-[0_0_16px_rgba(16,185,129,0.3)]"
              >
                {locale === "ar" ? "التالي" : "Next"}
                <ArrowRight className="h-3 w-3" />
              </button>
            ) : (
              <button
                onClick={handleStart}
                className="h-8 px-5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-bold font-mono transition-all flex items-center gap-1.5 active:scale-95 shadow-[0_0_20px_rgba(16,185,129,0.4)]"
              >
                <Star className="h-3 w-3 fill-current" />
                {locale === "ar" ? "ابدأ البناء!" : "Start Building!"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingGuide;
