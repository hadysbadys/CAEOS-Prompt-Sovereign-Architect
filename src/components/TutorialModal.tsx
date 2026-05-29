import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Shield, ChevronRight, ChevronLeft, Cpu, FileText,
  MessageSquare, CheckCircle, Code2, Download, Play, Pause,
  RotateCcw, Layers, Zap, Activity, GitBranch, Star
} from "lucide-react";

interface TutorialModalProps {
  onClose: () => void;
  locale?: "ar" | "en";
}

const SCENES = [
  {
    id: "input",
    duration: 7000,
    titleAr: "الخطوة ١: أدخل فكرتك",
    titleEn: "Step 1: Describe Your Idea",
    subAr: "ابدأ بإدخال اسم مشروعك ووصف تفصيلي لفكرتك. كلما كانت التفاصيل أدق، كان الدستور أكثر دقة.",
    subEn: "Start by entering your project name and a detailed description. The more precise the details, the more accurate the constitution.",
    color: "from-blue-600/20 to-indigo-800/20",
    accent: "#3b82f6",
    icon: FileText,
    Visual: InputVisual,
  },
  {
    id: "analyze",
    duration: 7000,
    titleAr: "الخطوة ٢: تحليل الذكاء الاصطناعي",
    titleEn: "Step 2: AI Intent Analysis",
    subAr: "يستخرج الذكاء الاصطناعي النوايا والكيانات والمخاطر والحساسيات من وصفك تلقائياً بثوانٍ.",
    subEn: "The AI automatically extracts intents, entities, risks, and sensitivities from your description in seconds.",
    color: "from-emerald-600/20 to-teal-800/20",
    accent: "#10b981",
    icon: Cpu,
    Visual: AnalyzeVisual,
  },
  {
    id: "interrogate",
    duration: 7000,
    titleAr: "الخطوة ٣: الاستجواب التقني",
    titleEn: "Step 3: Deep Technical Interrogation",
    subAr: "يطرح النظام 4 أسئلة تقنية مصيرية مع مقارنة بين الخيارات. أجب واختَر بوعي.",
    subEn: "The system poses 4 critical technical questions with comparison between options. Answer and choose wisely.",
    color: "from-purple-600/20 to-violet-800/20",
    accent: "#a855f7",
    icon: MessageSquare,
    Visual: InterrogateVisual,
  },
  {
    id: "decision",
    duration: 7000,
    titleAr: "الخطوة ٤: مجلس القرارات",
    titleEn: "Step 4: Decision Council",
    subAr: "يُقيَّم توجّهك ويُصدر النظام توصيات Stack: قاعدة البيانات، معمارية الـ Backend، أسلوب الـ Styling.",
    subEn: "Your direction is evaluated and the system issues Stack recommendations: Database, Backend architecture, Styling approach.",
    color: "from-amber-600/20 to-orange-800/20",
    accent: "#f59e0b",
    icon: CheckCircle,
    Visual: DecisionVisual,
  },
  {
    id: "constitution",
    duration: 7000,
    titleAr: "الخطوة ٥: الدستور الهندسي",
    titleEn: "Step 5: Engineering Constitution",
    subAr: "تُصاغ 4 قوانين هندسية صارمة غير قابلة للكسر + Hash دستوري فريد يُحفظ في قاعدة البيانات.",
    subEn: "4 strict unbreakable engineering laws are drafted + a unique constitutional Hash saved to the database.",
    color: "from-rose-600/20 to-red-800/20",
    accent: "#f43f5e",
    icon: Shield,
    Visual: ConstitutionVisual,
  },
  {
    id: "blueprint",
    duration: 7000,
    titleAr: "الخطوة ٦: البلوبرنت والتصدير",
    titleEn: "Step 6: Blueprint & Export",
    subAr: "هيكل ملفات كامل + كود TypeScript جاهز + تقرير صحة معمارية + تصدير ZIP، PDF، أو GitHub Repo.",
    subEn: "Complete file structure + ready TypeScript code + architectural health report + export as ZIP, PDF, or GitHub Repo.",
    color: "from-teal-600/20 to-cyan-800/20",
    accent: "#14b8a6",
    icon: Download,
    Visual: BlueprintVisual,
  },
];

// ── Scene Visuals ────────────────────────────────────────────────────────────

function InputVisual() {
  const [cursor, setCursor] = useState(0);
  const text = "منصة إدارة العقارات الذكية بالذكاء الاصطناعي";
  useEffect(() => {
    if (cursor < text.length) {
      const t = setTimeout(() => setCursor(c => c + 1), 60);
      return () => clearTimeout(t);
    }
  }, [cursor]);
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="bg-[#0a1020] border border-blue-500/20 rounded-xl p-3 space-y-2">
        <p className="text-[10px] font-mono text-blue-400/60 uppercase tracking-widest">اسم المشروع</p>
        <div className="bg-[#050810] border border-blue-500/20 rounded-lg px-3 py-2 text-xs text-blue-300 font-mono">
          PropAI Platform
        </div>
        <p className="text-[10px] font-mono text-blue-400/60 uppercase tracking-widest mt-2">وصف المشروع</p>
        <div className="bg-[#050810] border border-blue-500/30 rounded-lg px-3 py-2 text-xs text-gray-300 font-mono min-h-[50px] relative">
          <span>{text.slice(0, cursor)}</span>
          <span className="animate-pulse text-blue-400">|</span>
        </div>
      </div>
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: cursor > 10 ? 1 : 0, y: cursor > 10 ? 0 : 10 }}
        className="w-full py-2 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-300 text-[11px] font-mono font-bold flex items-center justify-center gap-2"
      >
        <Zap className="h-3 w-3" />
        ابدأ التحليل الدستوري
      </motion.button>
    </div>
  );
}

function AnalyzeVisual() {
  const items = ["استخراج النوايا الرئيسية", "كشف الكيانات التقنية", "تقييم مستوى الخطر", "تحليل حساسية البيانات"];
  const [done, setDone] = useState(0);
  useEffect(() => {
    if (done < items.length) {
      const t = setTimeout(() => setDone(d => d + 1), 900);
      return () => clearTimeout(t);
    }
  }, [done]);
  return (
    <div className="w-full max-w-xs space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-6 w-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
          <Cpu className="h-3 w-3 text-emerald-400" />
        </div>
        <div className="h-1.5 flex-1 bg-[#0a1020] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${(done / items.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <span className="text-[10px] font-mono text-emerald-400">{Math.round((done / items.length) * 100)}%</span>
      </div>
      {items.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: i < done ? 1 : 0.2, x: 0 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
          className="flex items-center gap-2 bg-[#0a1020] border border-emerald-900/30 rounded-lg px-3 py-2"
        >
          <div className={`h-4 w-4 rounded-full flex items-center justify-center ${i < done ? "bg-emerald-500/20 border border-emerald-500/40" : "border border-gray-700"}`}>
            {i < done && <CheckCircle className="h-2.5 w-2.5 text-emerald-400" />}
          </div>
          <span className="text-[11px] text-gray-300 font-mono">{item}</span>
        </motion.div>
      ))}
    </div>
  );
}

function InterrogateVisual() {
  const [selected, setSelected] = useState<number | null>(null);
  const options = [
    { label: "PostgreSQL", rec: true, score: "95/100" },
    { label: "MongoDB", rec: false, score: "72/100" },
    { label: "MySQL", rec: false, score: "68/100" },
  ];
  useEffect(() => {
    const t = setTimeout(() => setSelected(0), 2000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="w-full max-w-xs space-y-2">
      <p className="text-[10px] font-mono text-purple-400/70 uppercase tracking-widest mb-2">السؤال ١/٤ — قاعدة البيانات</p>
      <p className="text-xs text-gray-300 font-mono mb-3">ما قاعدة البيانات المناسبة لمنصة عقارية متعددة المستأجرين؟</p>
      {options.map((opt, i) => (
        <motion.button
          key={i}
          onClick={() => setSelected(i)}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.2 }}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-[11px] font-mono transition-all ${
            selected === i
              ? "bg-purple-500/15 border-purple-500/50 text-purple-200"
              : "bg-[#0a1020] border-purple-900/30 text-gray-400 hover:border-purple-500/30"
          }`}
        >
          <span>{opt.label}</span>
          <div className="flex items-center gap-2">
            {opt.rec && <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30">موصى به</span>}
            <span className={selected === i ? "text-purple-300" : "text-gray-600"}>{opt.score}</span>
          </div>
        </motion.button>
      ))}
    </div>
  );
}

function DecisionVisual() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 800);
    const t2 = setTimeout(() => setPhase(2), 2000);
    const t3 = setTimeout(() => setPhase(3), 3200);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, []);
  const recs = [
    { label: "قاعدة البيانات", value: "PostgreSQL 16", icon: "🗃️" },
    { label: "الـ Backend", value: "Node.js + Express", icon: "⚙️" },
    { label: "الـ Styling", value: "Tailwind CSS", icon: "🎨" },
  ];
  return (
    <div className="w-full max-w-xs space-y-3">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-3"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25">
          <Activity className="h-3 w-3 text-amber-400" />
          <span className="text-[10px] font-mono text-amber-400">مجلس القرارات يعمل...</span>
        </div>
      </motion.div>
      {recs.map((rec, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: phase > i ? 1 : 0.15, scale: phase > i ? 1 : 0.95 }}
          transition={{ duration: 0.5, type: "spring" }}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border ${phase > i ? "bg-amber-500/8 border-amber-500/30" : "bg-[#0a1020] border-amber-900/20"}`}
        >
          <span className="text-lg">{rec.icon}</span>
          <div>
            <p className="text-[9px] font-mono text-amber-400/60 uppercase">{rec.label}</p>
            <p className="text-[12px] font-bold text-white font-mono">{rec.value}</p>
          </div>
          {phase > i && <CheckCircle className="h-4 w-4 text-amber-400 mr-auto shrink-0" />}
        </motion.div>
      ))}
    </div>
  );
}

function ConstitutionVisual() {
  const laws = [
    "لا يُنشأ أي endpoint دون middleware للمصادقة",
    "كل جدول يحمل created_at + updated_at إلزامياً",
    "لا يُحفظ رمز مرور بنص صريح — bcrypt فقط",
    "كل API يُعيد RFC 7807 Problem Details عند الخطأ",
  ];
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setVisible(v => Math.min(v + 1, laws.length)), 1200);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="w-full max-w-sm space-y-2">
      <div className="flex items-center gap-2 mb-3">
        <Shield className="h-4 w-4 text-rose-400" />
        <span className="text-[10px] font-mono text-rose-400/70 uppercase tracking-widest">الدستور الهندسي — ٤ قوانين</span>
      </div>
      {laws.map((law, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: i < visible ? 1 : 0.1, x: 0 }}
          transition={{ duration: 0.5 }}
          className={`flex gap-2 px-3 py-2 rounded-lg border text-[10px] font-mono ${
            i < visible
              ? "bg-rose-500/8 border-rose-500/25 text-gray-300"
              : "bg-[#0a1020] border-rose-900/20 text-gray-600"
          }`}
        >
          <span className="text-rose-500 shrink-0 font-bold">Q{i + 1}.</span>
          <span>{law}</span>
        </motion.div>
      ))}
      {visible >= 4 && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 pt-1"
        >
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />
          <span className="text-[9px] font-mono text-rose-400/60">HASH: A9F3-B2C1-7E4D</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />
        </motion.div>
      )}
    </div>
  );
}

function BlueprintVisual() {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);
    const t2 = setTimeout(() => setPhase(2), 2000);
    const t3 = setTimeout(() => setPhase(3), 3500);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, []);
  const files = ["src/", "├── controllers/", "│   ├── auth.ts", "│   └── properties.ts", "├── models/", "│   └── Property.ts", "└── middleware/", "    └── auth.ts"];
  const exports = [
    { icon: "📦", label: "ZIP Export", color: "text-teal-400", borderColor: "border-teal-500/30" },
    { icon: "📄", label: "PDF Report", color: "text-red-400", borderColor: "border-red-500/30" },
    { icon: "🐙", label: "GitHub Repo", color: "text-gray-300", borderColor: "border-gray-500/30" },
  ];
  return (
    <div className="w-full max-w-sm flex gap-3">
      {/* File tree */}
      <motion.div
        initial={{ opacity: 0, x: -15 }}
        animate={{ opacity: phase >= 1 ? 1 : 0, x: 0 }}
        className="flex-1 bg-[#0a1020] border border-teal-900/30 rounded-xl p-3"
      >
        <p className="text-[9px] font-mono text-teal-400/60 uppercase tracking-widest mb-2">هيكل الملفات</p>
        {files.map((f, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: phase >= 1 ? 1 : 0 }}
            transition={{ delay: i * 0.08 }}
            className="text-[9px] font-mono text-gray-400 leading-relaxed"
          >
            {f}
          </motion.p>
        ))}
      </motion.div>
      {/* Exports */}
      <div className="flex flex-col gap-2 justify-center">
        {exports.map((exp, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: phase >= i + 1 ? 1 : 0.2, x: 0 }}
            transition={{ duration: 0.4, delay: i * 0.3 }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0a1020] border ${exp.borderColor} ${exp.color} text-[10px] font-mono cursor-pointer hover:scale-105 transition-transform`}
          >
            <span>{exp.icon}</span>
            <span>{exp.label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Main Modal ────────────────────────────────────────────────────────────────

export const TutorialModal: React.FC<TutorialModalProps> = ({ onClose, locale = "ar" }) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef<NodeJS.Timeout | null>(null);

  const scene = SCENES[sceneIdx];
  const isLast = sceneIdx === SCENES.length - 1;
  const isFirst = sceneIdx === 0;

  const clearTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (progressRef.current) clearInterval(progressRef.current);
  };

  const startScene = (idx: number) => {
    clearTimers();
    setElapsed(0);
    setSceneIdx(idx);
    setPlaying(true);
  };

  const goNext = () => {
    if (!isLast) startScene(sceneIdx + 1);
    else startScene(0);
  };

  const goPrev = () => {
    if (!isFirst) startScene(sceneIdx - 1);
  };

  // Auto-advance
  useEffect(() => {
    if (!playing) return;
    timerRef.current = setTimeout(() => {
      goNext();
    }, scene.duration);
    progressRef.current = setInterval(() => {
      setElapsed(e => e + 100);
    }, 100);
    return clearTimers;
  }, [sceneIdx, playing]);

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === " ") { e.preventDefault(); setPlaying(p => !p); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [sceneIdx]);

  const progressPct = Math.min((elapsed / scene.duration) * 100, 100);
  const SceneIcon = scene.icon;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/95 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-3xl mx-4 bg-[#06090f] rounded-2xl overflow-hidden border border-emerald-900/25 shadow-[0_0_80px_rgba(16,185,129,0.1)]"
        onClick={(e) => e.stopPropagation()}
        style={{ minHeight: 480 }}
      >
        {/* Top accent */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />

        {/* Progress bars (one per scene) */}
        <div className="flex gap-1 px-4 pt-4">
          {SCENES.map((s, i) => (
            <button key={i} onClick={() => startScene(i)} className="flex-1 h-0.5 rounded-full overflow-hidden bg-white/10">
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
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-400" />
            <span className="text-[11px] font-mono font-bold text-emerald-400/70 tracking-widest uppercase">CAEOS</span>
            <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
              {locale === "ar" ? "دليل الاستخدام" : "HOW TO USE"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-gray-500">
            <span>{sceneIdx + 1}/{SCENES.length}</span>
            <button
              onClick={() => setPlaying(p => !p)}
              className="h-6 w-6 rounded bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all"
            >
              {playing ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
            </button>
            <button
              onClick={() => startScene(0)}
              className="h-6 w-6 rounded bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all"
            >
              <RotateCcw className="h-2.5 w-2.5" />
            </button>
            <button
              onClick={onClose}
              className="h-6 w-6 rounded bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Scene content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={sceneIdx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={`relative overflow-hidden rounded-xl mx-4 mb-4 bg-gradient-to-br ${scene.color} border`}
            style={{ borderColor: scene.accent + "30", minHeight: 340 }}
          >
            {/* Background grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px]" />

            {/* Content layout */}
            <div className="relative z-10 flex flex-col md:flex-row gap-6 p-6 h-full">
              {/* Left — text */}
              <div className="flex-1 flex flex-col justify-center space-y-3">
                <div className="flex items-center gap-2">
                  <div
                    className="h-8 w-8 rounded-xl flex items-center justify-center"
                    style={{ background: scene.accent + "20", border: `1px solid ${scene.accent}40` }}
                  >
                    <SceneIcon className="h-4 w-4" style={{ color: scene.accent }} />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: scene.accent + "aa" }}>
                    {locale === "ar" ? scene.titleAr.split(":")[0] : scene.titleEn.split(":")[0]}
                  </span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white leading-snug">
                  {locale === "ar"
                    ? scene.titleAr.replace(/الخطوة \d+: /, "")
                    : scene.titleEn.replace(/Step \d+: /, "")}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {locale === "ar" ? scene.subAr : scene.subEn}
                </p>

                {/* Nav dots */}
                <div className="flex items-center gap-1.5 pt-2">
                  {SCENES.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => startScene(i)}
                      className="rounded-full transition-all duration-300"
                      style={{
                        width: i === sceneIdx ? 20 : 6,
                        height: 6,
                        background: i === sceneIdx ? scene.accent : i < sceneIdx ? scene.accent + "60" : "rgba(255,255,255,0.1)"
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Right — visual */}
              <div className="flex-1 flex items-center justify-center">
                <scene.Visual />
              </div>
            </div>

            {/* Nav arrows */}
            <div className="absolute bottom-3 right-3 flex gap-1.5">
              <button
                onClick={goPrev}
                disabled={isFirst}
                className="h-8 w-8 rounded-lg flex items-center justify-center transition-all disabled:opacity-30"
                style={{ background: scene.accent + "20", border: `1px solid ${scene.accent}30` }}
              >
                <ChevronLeft className="h-4 w-4 text-white" />
              </button>
              <button
                onClick={goNext}
                className="h-8 px-3 rounded-lg flex items-center gap-1.5 text-[11px] font-mono font-bold text-black transition-all active:scale-95"
                style={{ background: scene.accent }}
              >
                {isLast
                  ? (locale === "ar" ? "إعادة" : "Replay")
                  : (locale === "ar" ? "التالي" : "Next")}
                {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
                {isLast && <RotateCcw className="h-3 w-3" />}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Keyboard hint */}
        <div className="px-4 pb-3 text-center">
          <p className="text-[9px] font-mono text-gray-700">
            {locale === "ar"
              ? "← → للتنقل • Space للإيقاف/التشغيل • Escape للإغلاق"
              : "← → Navigate • Space Pause/Play • Escape to close"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TutorialModal;
