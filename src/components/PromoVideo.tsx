import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, Cpu, FileText, Code2, Download, Play, Pause,
  Volume2, VolumeX, RotateCcw, Loader2, CheckCircle,
  Zap, Activity, Lock, Globe, Star, ArrowRight
} from "lucide-react";

interface PromoVideoProps {
  locale?: "ar" | "en";
  autoPlay?: boolean;
}

type Lang = "ar" | "en";

const SCRIPT_AR = `كايئوس — نظام حوكمة الذكاء الاصطناعي الدستوري.
هل سبق أن كتبت كوداً رائعاً... ثم اكتشفت أن فريقك كسر كل مبدأ هندسي وضعته؟
مع كايئوس، هذا لن يحدث أبداً.
أدخل فكرتك. يحللها الذكاء الاصطناعي. يستجوبك بأسئلة مصيرية.
يُصدر مجلس القرارات توصياته — قاعدة البيانات، الـ Backend، البنية الكاملة.
ثم يُصاغ دستورك الهندسي — أربعة قوانين فولاذية لا يمكن كسرها.
نظام الملفات يُولَّد. الكود يُكتَب. التقرير يُصدَّر.
كايئوس — حوّل فكرتك إلى دستور هندسي في دقائق.
ابدأ الآن. مجاناً. بلا تسجيل.`;

const SCRIPT_EN = `CAEOS — The Constitutional AI Engineering Governance Operating System.
Have you ever built a great system... only to watch your team silently break every principle you set?
With CAEOS, that never happens again.
Enter your idea. The AI analyzes it. Deep interrogation follows.
The Decision Council issues recommendations — database, backend, full architecture.
Then your Engineering Constitution is forged — four unbreakable steel laws.
File structure generated. Code written. Report exported.
CAEOS — transform your idea into an engineering constitution in minutes.
Start now. Free. No sign-up required.`;

const SCENES_AR = [
  {
    id: "hook",
    duration: 4500,
    titleLine1: "كايئوس",
    titleLine2: "حوكمة الذكاء الاصطناعي الدستورية",
    sub: "النظام الذي يحمي مشروعك من الانهيار المعماري",
    color: "from-emerald-900/30 via-[#04060b] to-[#04060b]",
    accent: "#10b981",
    Visual: HookVisualAr,
  },
  {
    id: "problem",
    duration: 4000,
    titleLine1: "المشكلة",
    titleLine2: "الكود العشوائي يقتل المشاريع",
    sub: "بدون دستور هندسي، كل مطوّر يكتب بأسلوبه — والفوضى تتراكم",
    color: "from-rose-900/20 via-[#04060b] to-[#04060b]",
    accent: "#f43f5e",
    Visual: ProblemVisualAr,
  },
  {
    id: "pipeline",
    duration: 5000,
    titleLine1: "الحل",
    titleLine2: "خط أنابيب ذكي من 5 مراحل",
    sub: "تحليل — استجواب — قرارات — دستور — تنفيذ",
    color: "from-blue-900/20 via-[#04060b] to-[#04060b]",
    accent: "#3b82f6",
    Visual: PipelineVisualAr,
  },
  {
    id: "constitution",
    duration: 4500,
    titleLine1: "الدستور الهندسي",
    titleLine2: "أربعة قوانين فولاذية لا تُكسر",
    sub: "Hash دستوري فريد + حفظ تلقائي في قاعدة البيانات",
    color: "from-purple-900/20 via-[#04060b] to-[#04060b]",
    accent: "#a855f7",
    Visual: ConstitutionVisualAr,
  },
  {
    id: "export",
    duration: 4000,
    titleLine1: "التصدير الكامل",
    titleLine2: "ZIP • PDF • GitHub في ثوانٍ",
    sub: "كود TypeScript حقيقي + تقرير صحة معمارية + Docker جاهز",
    color: "from-teal-900/20 via-[#04060b] to-[#04060b]",
    accent: "#14b8a6",
    Visual: ExportVisualAr,
  },
  {
    id: "cta",
    duration: 4000,
    titleLine1: "ابدأ الآن",
    titleLine2: "مجاناً — بلا تسجيل",
    sub: "حوّل فكرتك إلى دستور هندسي خلال دقائق",
    color: "from-emerald-900/30 via-[#04060b] to-[#04060b]",
    accent: "#10b981",
    Visual: CTAVisualAr,
  },
];

const SCENES_EN = [
  {
    id: "hook",
    duration: 4500,
    titleLine1: "CAEOS",
    titleLine2: "Constitutional AI Engineering OS",
    sub: "The system that protects your project from architectural collapse",
    color: "from-emerald-900/30 via-[#04060b] to-[#04060b]",
    accent: "#10b981",
    Visual: HookVisualEn,
  },
  {
    id: "problem",
    duration: 4000,
    titleLine1: "The Problem",
    titleLine2: "Random code kills projects",
    sub: "Without an engineering constitution, every dev writes their own way — chaos accumulates",
    color: "from-rose-900/20 via-[#04060b] to-[#04060b]",
    accent: "#f43f5e",
    Visual: ProblemVisualEn,
  },
  {
    id: "pipeline",
    duration: 5000,
    titleLine1: "The Solution",
    titleLine2: "5-Stage Intelligent Pipeline",
    sub: "Analysis → Interrogation → Decisions → Constitution → Implementation",
    color: "from-blue-900/20 via-[#04060b] to-[#04060b]",
    accent: "#3b82f6",
    Visual: PipelineVisualEn,
  },
  {
    id: "constitution",
    duration: 4500,
    titleLine1: "Engineering Constitution",
    titleLine2: "Four Unbreakable Steel Laws",
    sub: "Unique constitutional hash + automatic database persistence",
    color: "from-purple-900/20 via-[#04060b] to-[#04060b]",
    accent: "#a855f7",
    Visual: ConstitutionVisualEn,
  },
  {
    id: "export",
    duration: 4000,
    titleLine1: "Full Export",
    titleLine2: "ZIP • PDF • GitHub in seconds",
    sub: "Real TypeScript code + architectural health report + Docker-ready",
    color: "from-teal-900/20 via-[#04060b] to-[#04060b]",
    accent: "#14b8a6",
    Visual: ExportVisualEn,
  },
  {
    id: "cta",
    duration: 4000,
    titleLine1: "Start Now",
    titleLine2: "Free — No Sign-Up Required",
    sub: "Transform your idea into an engineering constitution in minutes",
    color: "from-emerald-900/30 via-[#04060b] to-[#04060b]",
    accent: "#10b981",
    Visual: CTAVisualEn,
  },
];

// ── Scene Visuals ────────────────────────────────────────────────────────────

function HookVisualAr() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <motion.div
        animate={{ scale: [1, 1.08, 1], rotate: [0, 3, -3, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="h-20 w-20 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.25)]"
      >
        <Shield className="h-10 w-10 text-emerald-400" />
      </motion.div>
      <div className="flex gap-2 flex-wrap justify-center">
        {["دستور", "ذكاء اصطناعي", "Blueprint", "أمان"].map((t, i) => (
          <motion.span
            key={t}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.3 }}
            className="px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
          >
            {t}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
function HookVisualEn() { return <HookVisualAr />; }

function ProblemVisualAr() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % 4), 900);
    return () => clearInterval(t);
  }, []);
  const devs = ["مطوّر A يكتب بـ Mongoose", "مطوّر B يستخدم raw SQL", "مطوّر C لا يُشفّر الـ passwords", "النتيجة: فوضى معمارية كاملة"];
  return (
    <div className="w-full max-w-xs space-y-2">
      {devs.map((d, i) => (
        <motion.div
          key={i}
          animate={{ opacity: step >= i ? 1 : 0.15, x: step === i ? [0, -4, 4, 0] : 0 }}
          transition={{ duration: 0.3 }}
          className={`px-3 py-2 rounded-lg border text-xs font-mono ${
            i === 3
              ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
              : step >= i
              ? "bg-rose-500/5 border-rose-900/30 text-gray-400"
              : "bg-white/[0.02] border-white/5 text-gray-600"
          }`}
        >
          {i < 3 ? `⚠ ${d}` : `💥 ${d}`}
        </motion.div>
      ))}
    </div>
  );
}
function ProblemVisualEn() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % 4), 900);
    return () => clearInterval(t);
  }, []);
  const devs = ["Dev A uses Mongoose ORM", "Dev B writes raw SQL queries", "Dev C stores plain-text passwords", "Result: complete architectural chaos"];
  return (
    <div className="w-full max-w-xs space-y-2">
      {devs.map((d, i) => (
        <motion.div
          key={i}
          animate={{ opacity: step >= i ? 1 : 0.15, x: step === i ? [0, -4, 4, 0] : 0 }}
          transition={{ duration: 0.3 }}
          className={`px-3 py-2 rounded-lg border text-xs font-mono ${
            i === 3
              ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
              : step >= i
              ? "bg-rose-500/5 border-rose-900/30 text-gray-400"
              : "bg-white/[0.02] border-white/5 text-gray-600"
          }`}
        >
          {i < 3 ? `⚠ ${d}` : `💥 ${d}`}
        </motion.div>
      ))}
    </div>
  );
}

function PipelineVisualAr() {
  const [active, setActive] = useState(0);
  const stages = ["تحليل النوايا", "استجواب عميق", "مجلس القرارات", "الدستور", "التنفيذ"];
  const icons = [Cpu, Activity, CheckCircle, Shield, Code2];
  const colors = ["#3b82f6", "#8b5cf6", "#f59e0b", "#f43f5e", "#10b981"];
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % stages.length), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex flex-col gap-2 w-full max-w-[200px]">
      {stages.map((s, i) => {
        const Icon = icons[i];
        return (
          <motion.div
            key={i}
            animate={{
              opacity: active >= i ? 1 : 0.2,
              scale: active === i ? 1.04 : 1,
              borderColor: active === i ? colors[i] + "80" : colors[i] + "20",
            }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-white/[0.02] text-xs font-mono"
          >
            <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: colors[i] }} />
            <span className="text-gray-300">{i + 1}. {s}</span>
            {active > i && <CheckCircle className="h-3 w-3 text-emerald-400 mr-auto" />}
          </motion.div>
        );
      })}
    </div>
  );
}
function PipelineVisualEn() {
  const [active, setActive] = useState(0);
  const stages = ["Intent Analysis", "Deep Interrogation", "Decision Council", "Constitution", "Implementation"];
  const icons = [Cpu, Activity, CheckCircle, Shield, Code2];
  const colors = ["#3b82f6", "#8b5cf6", "#f59e0b", "#f43f5e", "#10b981"];
  useEffect(() => {
    const t = setInterval(() => setActive(a => (a + 1) % stages.length), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex flex-col gap-2 w-full max-w-[220px]">
      {stages.map((s, i) => {
        const Icon = icons[i];
        return (
          <motion.div
            key={i}
            animate={{
              opacity: active >= i ? 1 : 0.2,
              scale: active === i ? 1.04 : 1,
              borderColor: active === i ? colors[i] + "80" : colors[i] + "20",
            }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-white/[0.02] text-xs font-mono"
          >
            <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: colors[i] }} />
            <span className="text-gray-300">{i + 1}. {s}</span>
            {active > i && <CheckCircle className="h-3 w-3 text-emerald-400 mr-auto" />}
          </motion.div>
        );
      })}
    </div>
  );
}

function ConstitutionVisualAr() {
  const laws = [
    "لا endpoint بدون مصادقة",
    "bcrypt للكلمات السرية فقط",
    "ACID لكل العمليات المالية",
    "RFC 7807 لكل الأخطاء",
  ];
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setVisible(v => Math.min(v + 1, laws.length)), 800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="w-full max-w-xs space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="h-4 w-4 text-purple-400" />
        <span className="text-[10px] font-mono text-purple-400/70 uppercase tracking-widest">الدستور الهندسي</span>
      </div>
      {laws.map((law, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: i < visible ? 1 : 0.1, x: 0 }}
          transition={{ duration: 0.4 }}
          className={`flex gap-2 px-3 py-2 rounded-lg border text-[10px] font-mono ${
            i < visible ? "bg-purple-500/8 border-purple-500/25 text-gray-300" : "bg-white/[0.02] border-white/5 text-gray-600"
          }`}
        >
          <Lock className="h-3 w-3 text-purple-400 shrink-0 mt-0.5" />
          <span>{law}</span>
        </motion.div>
      ))}
      {visible >= 4 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 pt-1"
        >
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
          <span className="text-[9px] font-mono text-purple-400/60">HASH: A9F3-B2C1-7E4D</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
        </motion.div>
      )}
    </div>
  );
}
function ConstitutionVisualEn() {
  const laws = [
    "No endpoint without auth middleware",
    "bcrypt only for passwords",
    "ACID for all financial operations",
    "RFC 7807 for all error responses",
  ];
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setVisible(v => Math.min(v + 1, laws.length)), 800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="w-full max-w-xs space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="h-4 w-4 text-purple-400" />
        <span className="text-[10px] font-mono text-purple-400/70 uppercase tracking-widest">Engineering Constitution</span>
      </div>
      {laws.map((law, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: i < visible ? 1 : 0.1, x: 0 }}
          transition={{ duration: 0.4 }}
          className={`flex gap-2 px-3 py-2 rounded-lg border text-[10px] font-mono ${
            i < visible ? "bg-purple-500/8 border-purple-500/25 text-gray-300" : "bg-white/[0.02] border-white/5 text-gray-600"
          }`}
        >
          <Lock className="h-3 w-3 text-purple-400 shrink-0 mt-0.5" />
          <span>{law}</span>
        </motion.div>
      ))}
      {visible >= 4 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 pt-1">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
          <span className="text-[9px] font-mono text-purple-400/60">HASH: A9F3-B2C1-7E4D</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />
        </motion.div>
      )}
    </div>
  );
}

function ExportVisualAr() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);
    const t2 = setTimeout(() => setPhase(2), 1400);
    const t3 = setTimeout(() => setPhase(3), 2200);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, []);
  const items = [
    { icon: "📦", label: "ZIP + كود", color: "text-teal-400", border: "border-teal-500/30" },
    { icon: "📄", label: "PDF احترافي", color: "text-red-400", border: "border-red-500/30" },
    { icon: "🐙", label: "GitHub Repo", color: "text-gray-300", border: "border-gray-500/30" },
    { icon: "🚀", label: "Docker جاهز", color: "text-blue-400", border: "border-blue-500/30" },
  ];
  return (
    <div className="flex flex-wrap gap-2 justify-center max-w-xs">
      {items.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: phase >= i ? 1 : 0.1, scale: phase >= i ? 1 : 0.8 }}
          transition={{ duration: 0.4, type: "spring" }}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#0a1020] border ${item.border} ${item.color} text-[11px] font-mono`}
        >
          <span className="text-base">{item.icon}</span>
          <span>{item.label}</span>
          {phase >= i + 1 && <CheckCircle className="h-3 w-3 text-emerald-400" />}
        </motion.div>
      ))}
    </div>
  );
}
function ExportVisualEn() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);
    const t2 = setTimeout(() => setPhase(2), 1400);
    const t3 = setTimeout(() => setPhase(3), 2200);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, []);
  const items = [
    { icon: "📦", label: "ZIP + Code", color: "text-teal-400", border: "border-teal-500/30" },
    { icon: "📄", label: "PDF Report", color: "text-red-400", border: "border-red-500/30" },
    { icon: "🐙", label: "GitHub Repo", color: "text-gray-300", border: "border-gray-500/30" },
    { icon: "🚀", label: "Docker-ready", color: "text-blue-400", border: "border-blue-500/30" },
  ];
  return (
    <div className="flex flex-wrap gap-2 justify-center max-w-xs">
      {items.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: phase >= i ? 1 : 0.1, scale: phase >= i ? 1 : 0.8 }}
          transition={{ duration: 0.4, type: "spring" }}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#0a1020] border ${item.border} ${item.color} text-[11px] font-mono`}
        >
          <span className="text-base">{item.icon}</span>
          <span>{item.label}</span>
          {phase >= i + 1 && <CheckCircle className="h-3 w-3 text-emerald-400" />}
        </motion.div>
      ))}
    </div>
  );
}

function CTAVisualAr() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.15, type: "spring" }}
          >
            <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
          </motion.div>
        ))}
      </div>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="px-6 py-3 rounded-full bg-emerald-500 text-black font-bold text-sm flex items-center gap-2 shadow-[0_0_30px_rgba(16,185,129,0.4)]"
      >
        <Zap className="h-4 w-4" />
        ابدأ التحليل الدستوري
        <ArrowRight className="h-4 w-4" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="text-xs font-mono text-gray-500"
      >
        مجاناً • بلا تسجيل • فوري
      </motion.p>
    </div>
  );
}
function CTAVisualEn() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.15, type: "spring" }}
          >
            <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
          </motion.div>
        ))}
      </div>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="px-6 py-3 rounded-full bg-emerald-500 text-black font-bold text-sm flex items-center gap-2 shadow-[0_0_30px_rgba(16,185,129,0.4)]"
      >
        <Zap className="h-4 w-4" />
        Start Constitutional Analysis
        <ArrowRight className="h-4 w-4" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="text-xs font-mono text-gray-500"
      >
        Free • No Sign-up • Instant
      </motion.p>
    </div>
  );
}

// ── Module-level audio cache — persists between modal open/close ──────────────
// Key: language ("ar" | "en") → blob URL (already decoded, ready to assign to <audio>)
const _promoBlobCache: Record<string, string> = {};

function _sessionKey(lang: string) { return `caeos_promo_audio_${lang}`; }

function _loadFromSession(lang: string): string | null {
  try {
    const raw = sessionStorage.getItem(_sessionKey(lang));
    if (!raw) return null;
    const { base64, mimeType, ts } = JSON.parse(raw);
    // Expire after 12 hours
    if (Date.now() - ts > 12 * 60 * 60 * 1000) { sessionStorage.removeItem(_sessionKey(lang)); return null; }
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: mimeType || "audio/mpeg" });
    return URL.createObjectURL(blob);
  } catch { return null; }
}

function _saveToSession(lang: string, base64: string, mimeType: string) {
  try { sessionStorage.setItem(_sessionKey(lang), JSON.stringify({ base64, mimeType, ts: Date.now() })); }
  catch { /* sessionStorage full — skip */ }
}

// ── Main PromoVideo Component ────────────────────────────────────────────────

export const PromoVideo: React.FC<PromoVideoProps> = ({ locale = "ar", autoPlay = false }) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<Lang>(locale);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef<NodeJS.Timeout | null>(null);

  const SCENES = activeLang === "ar" ? SCENES_AR : SCENES_EN;
  const scene = SCENES[sceneIdx];
  const isLast = sceneIdx === SCENES.length - 1;

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (progressRef.current) clearInterval(progressRef.current);
  };

  const startScene = (idx: number) => {
    clearTimers();
    setElapsed(0);
    setSceneIdx(idx);
  };

  const goNext = () => {
    if (!isLast) startScene(sceneIdx + 1);
    else { startScene(0); }
  };

  const goPrev = () => {
    if (sceneIdx > 0) startScene(sceneIdx - 1);
  };

  useEffect(() => {
    if (!playing) return;
    timerRef.current = setTimeout(goNext, scene.duration);
    progressRef.current = setInterval(() => setElapsed(e => e + 100), 100);
    return clearTimers;
  }, [sceneIdx, playing, activeLang]);

  // Apply a cached blob URL to the audio element and mark ready
  const _applyBlobUrl = (url: string, autostart: boolean) => {
    if (!audioRef.current) return;
    audioRef.current.src = url;
    audioRef.current.load();
    setAudioReady(true);
    if (autostart && !muted) {
      audioRef.current.play().catch(() => {});
      setPlaying(true);
    }
  };

  // Load audio — checks module cache → sessionStorage → server
  const loadAudio = async (autostart = false) => {
    if (audioLoading) return;

    // 1. Module-level cache (fastest — no decode)
    if (_promoBlobCache[activeLang]) {
      _applyBlobUrl(_promoBlobCache[activeLang], autostart);
      return;
    }

    // 2. sessionStorage cache
    const sessionUrl = _loadFromSession(activeLang);
    if (sessionUrl) {
      _promoBlobCache[activeLang] = sessionUrl;
      _applyBlobUrl(sessionUrl, autostart);
      return;
    }

    // 3. Fetch from server
    setAudioLoading(true);
    setAudioError(null);
    try {
      const script = activeLang === "ar" ? SCRIPT_AR : SCRIPT_EN;
      const res = await fetch("/api/tts/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: script, lang: activeLang })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data.audioBase64) throw new Error("No audio data in response");

      // Save to sessionStorage for future mounts
      _saveToSession(activeLang, data.audioBase64, data.mimeType || "audio/mpeg");

      // Decode blob + cache in module
      const bytes = Uint8Array.from(atob(data.audioBase64), c => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: data.mimeType || "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      _promoBlobCache[activeLang] = url;

      _applyBlobUrl(url, autostart);
    } catch (e: any) {
      console.warn("[PromoVideo] Audio load failed:", e);
      setAudioError(e.message || "TTS error");
    } finally {
      setAudioLoading(false);
    }
  };

  // Auto-load audio silently on mount so it's ready when user hits play
  useEffect(() => {
    loadAudio(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLang]);

  const togglePlay = () => {
    if (!audioReady && !audioLoading) {
      loadAudio(true);
      return;
    }
    setPlaying(p => {
      const next = !p;
      if (audioRef.current) {
        if (next && !muted) audioRef.current.play().catch(() => {});
        else audioRef.current.pause();
      }
      return next;
    });
  };

  const toggleMute = () => {
    setMuted(m => {
      if (audioRef.current) audioRef.current.muted = !m;
      return !m;
    });
  };

  const handleLangSwitch = (lang: Lang) => {
    setActiveLang(lang);
    setSceneIdx(0);
    setElapsed(0);
    setAudioReady(false);
    setAudioLoading(false);
    setAudioError(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
  };

  const progressPct = Math.min((elapsed / scene.duration) * 100, 100);
  const SceneVisual = scene.Visual;

  return (
    <div className="w-full h-full bg-[#04060b] relative overflow-hidden flex flex-col">
      <audio ref={audioRef} preload="none" />

      {/* Background subtle grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* Gradient overlay per scene */}
      <motion.div
        key={scene.id + "-bg"}
        className={`absolute inset-0 bg-gradient-to-br ${scene.color} pointer-events-none`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      />

      {/* Progress bars */}
      <div className="relative z-20 flex gap-1 px-4 pt-3">
        {SCENES.map((s, i) => (
          <button
            key={i}
            onClick={() => startScene(i)}
            className="flex-1 h-0.5 rounded-full overflow-hidden bg-white/10 cursor-pointer"
          >
            <motion.div
              className="h-full rounded-full"
              style={{ background: scene.accent }}
              animate={{
                width: i < sceneIdx ? "100%" : i === sceneIdx ? `${progressPct}%` : "0%"
              }}
              transition={{ duration: 0.1 }}
            />
          </button>
        ))}
      </div>

      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-400" />
          <span className="text-[11px] font-mono font-bold text-emerald-400/80 tracking-widest uppercase">CAEOS</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Language switcher */}
          <div className="flex gap-1 bg-white/5 rounded-lg p-0.5 border border-white/10">
            {(["ar", "en"] as Lang[]).map(lang => (
              <button
                key={lang}
                onClick={() => handleLangSwitch(lang)}
                className={`text-[10px] font-mono px-2 py-1 rounded-md transition-all ${
                  activeLang === lang
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {lang === "ar" ? "عربي" : "EN"}
              </button>
            ))}
          </div>

          <button
            onClick={toggleMute}
            className="h-7 w-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all"
          >
            {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
          </button>

          <button
            onClick={() => startScene(0)}
            className="h-7 w-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Main scene content */}
      <div className="flex-1 relative z-10 flex flex-col md:flex-row items-center justify-center gap-8 px-6 pb-4 min-h-0">
        {/* Left — text */}
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneIdx + activeLang + "-text"}
            initial={{ opacity: 0, x: activeLang === "ar" ? 30 : -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: activeLang === "ar" ? -30 : 30 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col justify-center space-y-3 text-center md:text-right"
            dir={activeLang === "ar" ? "rtl" : "ltr"}
          >
            <motion.div
              className="text-[10px] font-mono uppercase tracking-[0.2em] font-bold"
              style={{ color: scene.accent + "cc" }}
            >
              {`0${sceneIdx + 1} / 0${SCENES.length}`}
            </motion.div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white leading-tight">
              {scene.titleLine1}
              <span className="block mt-0.5" style={{ color: scene.accent }}>
                {scene.titleLine2}
              </span>
            </h2>

            <p className="text-sm text-gray-400 leading-relaxed max-w-md">
              {scene.sub}
            </p>

            {/* Nav dots */}
            <div className={`flex gap-2 pt-1 ${activeLang === "ar" ? "" : "justify-start"}`}>
              {SCENES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => startScene(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === sceneIdx ? 24 : 6,
                    height: 6,
                    background: i === sceneIdx
                      ? scene.accent
                      : i < sceneIdx
                      ? scene.accent + "50"
                      : "rgba(255,255,255,0.1)"
                  }}
                />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Right — visual */}
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneIdx + activeLang + "-visual"}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -20 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex-shrink-0 flex items-center justify-center"
            style={{ minWidth: 220, minHeight: 200 }}
          >
            <SceneVisual />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom controls */}
      <div className="relative z-20 flex items-center justify-between px-4 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={goPrev}
            disabled={sceneIdx === 0}
            className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all disabled:opacity-30"
          >
            <span className="text-xs font-mono">{"‹"}</span>
          </button>

          <button
            onClick={togglePlay}
            className="h-8 w-8 rounded-full flex items-center justify-center transition-all shadow-lg"
            style={{
              background: scene.accent,
              boxShadow: `0 0 20px ${scene.accent}50`
            }}
          >
            {audioLoading
              ? <Loader2 className="h-3.5 w-3.5 text-black animate-spin" />
              : playing
              ? <Pause className="h-3.5 w-3.5 text-black" />
              : <Play className="h-3.5 w-3.5 text-black fill-black translate-x-0.5" />
            }
          </button>

          <button
            onClick={goNext}
            disabled={isLast}
            className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all disabled:opacity-30"
          >
            <span className="text-xs font-mono">{"›"}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono text-gray-600">
          {audioLoading && (
            <span className="text-emerald-400/60 flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              {activeLang === "ar" ? "تحميل الصوت..." : "Loading audio..."}
            </span>
          )}
          {audioReady && !audioLoading && (
            <span className="text-emerald-400/60 flex items-center gap-1">
              <Volume2 className="h-3 w-3" />
              {activeLang === "ar" ? "صوت جاهز" : "Audio ready"}
            </span>
          )}
          {audioError && !audioLoading && (
            <span
              className="text-rose-400/70 flex items-center gap-1 cursor-pointer hover:text-rose-300 transition-colors"
              title={audioError}
              onClick={() => { setAudioError(null); loadAudio(false); }}
            >
              <VolumeX className="h-3 w-3" />
              {activeLang === "ar" ? "إعادة محاولة" : "Retry audio"}
            </span>
          )}
          <span>{sceneIdx + 1}/{SCENES.length}</span>
        </div>
      </div>

      {/* Accent corner decoration */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: scene.accent }}
      />
      <div
        className="absolute bottom-0 left-0 w-24 h-24 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: scene.accent }}
      />
    </div>
  );
};

export default PromoVideo;
