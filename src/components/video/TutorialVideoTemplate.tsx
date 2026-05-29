import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '../../lib/video/hooks';

const SCENE_DURATIONS = {
  hook:        2500,
  input:       6000,
  analyze:     6000,
  interrogate: 6000,
  constitution:6000,
  blueprint:   6000,
  outro:       3000,
};

// ── Scene 1: HOOK ────────────────────────────────────────────────────────────
function TutScene1() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const ts = [100, 700, 1400, 2000].map((t, i) => setTimeout(() => setP(i + 1), t));
    return () => ts.forEach(clearTimeout);
  }, []);
  const steps = ['أدخل فكرتك', 'تحليل الذكاء', 'الاستجواب', 'الدستور', 'البلوبرنت'];
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--color-brand-bg)] z-10"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_50%,rgba(16,185,129,0.06),transparent)]" />
      {p >= 1 && (
        <motion.div className="text-center z-10 px-8"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="text-[2vw] font-mono text-emerald-400/70 uppercase tracking-[0.4em] mb-4">
            دليل الاستخدام الكامل
          </div>
          <h1 className="text-[9vw] font-black text-white leading-none tracking-tight"
            style={{ textShadow: '0 0 60px rgba(16,185,129,0.3)' }}>
            CAEOS
          </h1>
        </motion.div>
      )}
      {p >= 2 && (
        <motion.div className="flex items-center gap-3 mt-8 z-10"
          initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {steps.map((s, i) => (
            <motion.div key={i} className="flex items-center gap-2"
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}>
              <div className="flex items-center justify-center h-[2.2vw] w-[2.2vw] rounded-full border-2 border-emerald-500/60 bg-emerald-500/10 text-emerald-400 text-[1vw] font-bold font-mono">
                {i + 1}
              </div>
              <span className="text-[1.2vw] text-gray-300 font-arabic">{s}</span>
              {i < steps.length - 1 && <div className="w-[3vw] h-px bg-emerald-900/60 mx-1" />}
            </motion.div>
          ))}
        </motion.div>
      )}
      {p >= 3 && (
        <motion.div className="mt-6 text-[1.3vw] text-gray-500 font-mono z-10"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          ← استخدم الأزرار للتنقل بين الخطوات
        </motion.div>
      )}
    </motion.div>
  );
}

// ── Scene 2: INPUT ────────────────────────────────────────────────────────────
function TutScene2() {
  const [p, setP] = useState(0);
  const [cursor, setCursor] = useState(0);
  const typeText = 'منصة إدارة العقارات الذكية بالذكاء الاصطناعي';
  useEffect(() => {
    const ts = [
      setTimeout(() => setP(1), 300),
      setTimeout(() => setP(2), 1000),
      setTimeout(() => setP(3), 2000),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (p >= 2 && cursor < typeText.length) {
      const t = setTimeout(() => setCursor(c => c + 1), 55);
      return () => clearTimeout(t);
    }
  }, [p, cursor]);
  const systemTypes = ['SaaS', 'E-Commerce', 'Healthcare', 'Fintech'];
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg-alt)] z-10"
      initial={{ opacity: 0, x: '5vw' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '-5vw' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:3vw_3vw]" />
      <div className="relative z-10 w-[70vw] max-w-3xl flex gap-[4vw] items-center">
        {/* Left label */}
        <div className="w-[30%]">
          {p >= 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="text-[5vw] font-black text-emerald-400 font-mono leading-none mb-2">01</div>
              <div className="text-[2.5vw] font-arabic font-bold text-white mb-3">أدخل فكرتك</div>
              <div className="text-[1.2vw] text-gray-500 leading-relaxed">
                صف مشروعك بتفاصيل واضحة — الهدف، المستخدمون، المتطلبات
              </div>
            </motion.div>
          )}
        </div>
        {/* Right form */}
        <div className="w-[65%]">
          {p >= 1 && (
            <motion.div className="bg-[#080d1a] border border-emerald-900/40 rounded-2xl p-[2vw] space-y-[1.5vw]"
              initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6 }}>
              {/* Name field */}
              <div>
                <div className="text-[1vw] font-mono text-emerald-400/60 uppercase tracking-widest mb-1">اسم المشروع</div>
                <div className="bg-[#050810] border border-emerald-900/50 rounded-lg px-[1.2vw] py-[0.7vw] text-[1.3vw] text-emerald-300 font-mono">
                  PropAI Platform
                </div>
              </div>
              {/* System type */}
              {p >= 2 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="text-[1vw] font-mono text-emerald-400/60 uppercase tracking-widest mb-2">نوع النظام</div>
                  <div className="grid grid-cols-4 gap-2">
                    {systemTypes.map((t, i) => (
                      <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className={`rounded-lg border px-2 py-1.5 text-center text-[1vw] font-mono cursor-pointer transition-all ${i === 0 ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300' : 'bg-transparent border-emerald-900/30 text-gray-500'}`}>
                        {t}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
              {/* Description */}
              {p >= 2 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="text-[1vw] font-mono text-emerald-400/60 uppercase tracking-widest mb-1">وصف المشروع</div>
                  <div className="bg-[#050810] border border-emerald-500/30 rounded-lg px-[1.2vw] py-[0.8vw] text-[1.1vw] text-gray-300 font-mono min-h-[5vw] shadow-[0_0_20px_rgba(16,185,129,0.05)]">
                    {typeText.slice(0, cursor)}
                    <span className="animate-pulse text-emerald-400">|</span>
                  </div>
                </motion.div>
              )}
              {/* Launch button */}
              {cursor > 20 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="flex justify-end">
                  <div className="flex items-center gap-2 px-[1.5vw] py-[0.7vw] rounded-xl bg-emerald-500 text-black text-[1.1vw] font-bold font-mono cursor-pointer shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                    ⚡ ابدأ التحليل الدستوري
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Scene 3: AI ANALYZE ───────────────────────────────────────────────────────
function TutScene3() {
  const [p, setP] = useState(0);
  const [prog, setProg] = useState(0);
  const items = [
    { icon: '🎯', ar: 'النوايا الرئيسية', val: 'إدارة عقارات، تقييم ذكي، متعدد المستأجرين' },
    { icon: '⚙️', ar: 'الكيانات التقنية', val: 'Property, Tenant, Contract, Payment, AI Engine' },
    { icon: '⚠️', ar: 'مستوى الخطر', val: 'مرتفع — بيانات مالية + شخصية حساسة' },
    { icon: '🔒', ar: 'حساسية البيانات', val: 'PII + Financial + Geolocation data' },
  ];
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    const ts = [
      setTimeout(() => setP(1), 200),
      setTimeout(() => setP(2), 800),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (p >= 2) {
      const interval = setInterval(() => setProg(v => {
        if (v >= 100) { clearInterval(interval); return 100; }
        return v + 2;
      }), 40);
      return () => clearInterval(interval);
    }
  }, [p]);
  useEffect(() => {
    if (prog >= 30) setVisible(1);
    if (prog >= 55) setVisible(2);
    if (prog >= 75) setVisible(3);
    if (prog >= 92) setVisible(4);
  }, [prog]);
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg)] z-10"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.6 }}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(16,185,129,0.04),transparent)]" />
      <div className="relative z-10 w-[72vw] max-w-4xl flex gap-[5vw] items-start pt-[4vh]">
        <div className="w-[28%]">
          {p >= 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="text-[5vw] font-black text-emerald-400 font-mono leading-none mb-2">02</div>
              <div className="text-[2.5vw] font-arabic font-bold text-white mb-3">تحليل الذكاء</div>
              <div className="text-[1.2vw] text-gray-500 mb-4">الذكاء الاصطناعي يستخرج النوايا والمخاطر تلقائياً</div>
              {p >= 2 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                  <div className="flex items-center justify-between text-[1vw] font-mono">
                    <span className="text-emerald-400/70">التحليل</span>
                    <span className="text-emerald-300 font-bold">{prog}%</span>
                  </div>
                  <div className="h-1.5 bg-[#0a1020] rounded-full overflow-hidden">
                    <motion.div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                      animate={{ width: `${prog}%` }} transition={{ duration: 0.1 }} />
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
        <div className="flex-1 space-y-[1.5vw]">
          {items.map((item, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: i < visible ? 1 : 0.1, x: i < visible ? 0 : 30 }}
              transition={{ duration: 0.5 }}
              className={`flex items-start gap-3 p-[1.2vw] rounded-xl border transition-all ${i < visible ? 'bg-emerald-500/5 border-emerald-500/25' : 'bg-[#080d1a] border-emerald-900/20'}`}>
              <span className="text-[1.8vw] leading-none mt-1">{item.icon}</span>
              <div>
                <div className="text-[1.1vw] font-mono text-emerald-400/80 uppercase tracking-widest mb-1">{item.ar}</div>
                <div className="text-[1.2vw] text-white font-arabic">{item.val}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Scene 4: INTERROGATION ────────────────────────────────────────────────────
function TutScene4() {
  const [p, setP] = useState(0);
  const [selectedQ, setSelectedQ] = useState(0);
  const questions = [
    { q: 'ما قاعدة البيانات المناسبة؟', opts: ['PostgreSQL ✓', 'MongoDB', 'MySQL'], rec: 0 },
    { q: 'معمارية الـ Backend؟', opts: ['Monolith', 'Microservices ✓', 'Serverless'], rec: 1 },
    { q: 'أسلوب الـ Frontend؟', opts: ['Next.js ✓', 'React SPA', 'Vue.js'], rec: 0 },
    { q: 'استراتيجية المصادقة؟', opts: ['JWT ✓', 'Sessions', 'OAuth Only'], rec: 0 },
  ];
  useEffect(() => {
    const ts = [
      setTimeout(() => setP(1), 300),
      setTimeout(() => setP(2), 1200),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (p >= 2) {
      const interval = setInterval(() => {
        setSelectedQ(q => { if (q >= questions.length - 1) { clearInterval(interval); return q; } return q + 1; });
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [p]);
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg-alt)] z-10"
      initial={{ opacity: 0, x: '5vw' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '-5vw' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(168,85,247,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.02)_1px,transparent_1px)] bg-[size:3vw_3vw]" />
      <div className="relative z-10 w-[72vw] max-w-4xl flex gap-[5vw] items-start pt-[2vh]">
        <div className="w-[28%]">
          {p >= 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="text-[5vw] font-black text-purple-400 font-mono leading-none mb-2">03</div>
              <div className="text-[2.5vw] font-arabic font-bold text-white mb-3">الاستجواب</div>
              <div className="text-[1.2vw] text-gray-500 mb-4">٤ أسئلة تقنية مصيرية مع توصية ذكية</div>
              <div className="flex items-center gap-2">
                {questions.map((_, i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= selectedQ ? 'bg-purple-500' : 'bg-purple-900/30'}`} />
                ))}
              </div>
              <div className="text-[1vw] font-mono text-purple-400/60 mt-2">
                السؤال {selectedQ + 1} من {questions.length}
              </div>
            </motion.div>
          )}
        </div>
        <div className="flex-1">
          {p >= 2 && (
            <AnimatePresence mode="wait">
              <motion.div key={selectedQ}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="bg-[#080d1a] border border-purple-900/40 rounded-2xl p-[2vw] space-y-[1.5vw]">
                <div className="text-[1.5vw] font-arabic font-bold text-white">
                  {questions[selectedQ].q}
                </div>
                <div className="space-y-[0.8vw]">
                  {questions[selectedQ].opts.map((opt, oi) => (
                    <motion.div key={oi} initial={{ opacity: 0, x: 15 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: oi * 0.1 }}
                      className={`flex items-center justify-between px-[1.5vw] py-[0.9vw] rounded-xl border text-[1.2vw] font-mono transition-all ${
                        oi === questions[selectedQ].rec
                          ? 'bg-purple-500/15 border-purple-500/50 text-purple-200'
                          : 'bg-[#05080f] border-purple-900/25 text-gray-500'
                      }`}>
                      <span>{opt}</span>
                      {oi === questions[selectedQ].rec && (
                        <span className="text-[0.9vw] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                          موصى به
                        </span>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Scene 5: CONSTITUTION ─────────────────────────────────────────────────────
function TutScene5() {
  const [p, setP] = useState(0);
  const [lawsVisible, setLawsVisible] = useState(0);
  const laws = [
    'كل endpoint يستلزم middleware مصادقة JWT مُحقَّق',
    'جداول DB تحمل created_at + updated_at إلزامياً',
    'كلمات المرور: bcrypt cost=12 — لا نص صريح أبداً',
    'الأخطاء تُعاد بـ RFC 7807 ProblemDetails فقط',
  ];
  useEffect(() => {
    const ts = [
      setTimeout(() => setP(1), 200),
      setTimeout(() => setP(2), 900),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (p >= 2) {
      const interval = setInterval(() => setLawsVisible(v => {
        if (v >= laws.length) { clearInterval(interval); return v; }
        return v + 1;
      }), 1000);
      return () => clearInterval(interval);
    }
  }, [p]);
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg)] z-10"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.05, filter: 'blur(8px)' }}
      transition={{ duration: 0.6 }}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_50%_50%,rgba(244,63,94,0.04),transparent)]" />
      <div className="relative z-10 w-[72vw] max-w-4xl flex gap-[5vw] items-start pt-[2vh]">
        <div className="w-[28%]">
          {p >= 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="text-[5vw] font-black text-rose-400 font-mono leading-none mb-2">04</div>
              <div className="text-[2.5vw] font-arabic font-bold text-white mb-3">الدستور</div>
              <div className="text-[1.2vw] text-gray-500 mb-4">٤ قوانين هندسية صارمة غير قابلة للكسر</div>
              {lawsVisible >= 4 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-rose-500/8 border border-rose-500/25 rounded-xl p-[1.2vw] space-y-1">
                  <div className="text-[0.9vw] font-mono text-rose-400/60 uppercase tracking-widest">Constitutional Hash</div>
                  <div className="text-[1.1vw] font-mono text-rose-300 font-bold">A9F3-B2C1-7E4D-F820</div>
                  <div className="flex items-center gap-1 text-[0.9vw] text-emerald-400">
                    <span>✓</span><span>محفوظ في قاعدة البيانات</span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
        <div className="flex-1 space-y-[1.2vw]">
          {laws.map((law, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: i < lawsVisible ? 1 : 0.08, x: i < lawsVisible ? 0 : 30 }}
              transition={{ duration: 0.5 }}
              className={`flex gap-3 p-[1.2vw] rounded-xl border ${i < lawsVisible ? 'bg-rose-500/6 border-rose-500/25' : 'bg-[#080d1a] border-rose-900/15'}`}>
              <span className="text-rose-500 font-black font-mono text-[1.3vw] shrink-0">Q{i + 1}</span>
              <span className="text-[1.2vw] text-white font-arabic leading-snug">{law}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Scene 6: BLUEPRINT ────────────────────────────────────────────────────────
function TutScene6() {
  const [p, setP] = useState(0);
  const files = [
    'src/',
    '  controllers/',
    '    auth.controller.ts',
    '    property.controller.ts',
    '  models/',
    '    Property.model.ts',
    '    Tenant.model.ts',
    '  middleware/',
    '    auth.middleware.ts',
    '  routes/',
    '    api.routes.ts',
  ];
  const [filesVisible, setFilesVisible] = useState(0);
  useEffect(() => {
    const ts = [
      setTimeout(() => setP(1), 200),
      setTimeout(() => setP(2), 1000),
      setTimeout(() => setP(3), 3500),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (p >= 2) {
      const interval = setInterval(() => setFilesVisible(v => {
        if (v >= files.length) { clearInterval(interval); return v; }
        return v + 1;
      }), 200);
      return () => clearInterval(interval);
    }
  }, [p]);
  const exports = [
    { icon: '📦', label: 'ZIP Export', col: 'text-teal-400', border: 'border-teal-500/30' },
    { icon: '📄', label: 'PDF Report', col: 'text-red-400', border: 'border-red-500/30' },
    { icon: '🐙', label: 'GitHub Repo', col: 'text-gray-300', border: 'border-gray-500/25' },
  ];
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg-alt)] z-10"
      initial={{ opacity: 0, x: '5vw' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '-5vw' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(20,184,166,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(20,184,166,0.02)_1px,transparent_1px)] bg-[size:3vw_3vw]" />
      <div className="relative z-10 w-[72vw] max-w-4xl flex gap-[5vw] items-start pt-[2vh]">
        <div className="w-[28%]">
          {p >= 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="text-[5vw] font-black text-teal-400 font-mono leading-none mb-2">05</div>
              <div className="text-[2.5vw] font-arabic font-bold text-white mb-3">البلوبرنت</div>
              <div className="text-[1.2vw] text-gray-500 mb-5">هيكل الملفات الكامل + كود TypeScript جاهز</div>
              {p >= 3 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-[0.8vw]">
                  {exports.map((e, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.15 }}
                      className={`flex items-center gap-2 px-[1.2vw] py-[0.7vw] rounded-xl bg-[#080d1a] border ${e.border} ${e.col} text-[1.1vw] font-mono cursor-pointer hover:scale-105 transition-transform`}>
                      <span className="text-[1.4vw]">{e.icon}</span>
                      <span>{e.label}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          )}
        </div>
        <div className="flex-1">
          {p >= 2 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-[#080d1a] border border-teal-900/40 rounded-2xl p-[1.8vw]">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-[0.8vw] w-[0.8vw] rounded-full bg-red-500/70" />
                <div className="h-[0.8vw] w-[0.8vw] rounded-full bg-amber-500/70" />
                <div className="h-[0.8vw] w-[0.8vw] rounded-full bg-emerald-500/70" />
                <span className="text-[0.9vw] font-mono text-gray-600 ml-2">هيكل المشروع</span>
              </div>
              <div className="space-y-[0.3vw]">
                {files.map((f, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: i < filesVisible ? 1 : 0, x: i < filesVisible ? 0 : 10 }}
                    transition={{ duration: 0.2 }}
                    className={`text-[1.1vw] font-mono leading-snug ${
                      f.startsWith('src/') ? 'text-teal-400' :
                      f.includes('.ts') ? 'text-gray-300' : 'text-blue-400'
                    }`}>
                    {f}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Scene 7: OUTRO ────────────────────────────────────────────────────────────
function TutScene7() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const ts = [200, 900, 1600].map((t, i) => setTimeout(() => setP(i + 1), t));
    return () => ts.forEach(clearTimeout);
  }, []);
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--color-brand-bg)] z-10"
      initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_50%_50%,rgba(16,185,129,0.08),transparent)]" />
      {p >= 1 && (
        <motion.div className="text-[6vw] font-black text-white font-mono leading-none z-10"
          initial={{ opacity: 0, y: 30, filter: 'blur(20px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, type: 'spring' }}
          style={{ textShadow: '0 0 60px rgba(16,185,129,0.5)' }}>
          CAEOS
        </motion.div>
      )}
      {p >= 2 && (
        <motion.div className="text-[3vw] font-arabic font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 mt-4 z-10"
          initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
          الآن دورك — ابنِ نظامك بدستور فولاذي
        </motion.div>
      )}
      {p >= 3 && (
        <motion.div className="flex items-center gap-4 mt-8 z-10"
          initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="h-px w-[8vw] bg-gradient-to-r from-transparent to-emerald-500/50" />
          <div className="px-[2vw] py-[0.8vw] rounded-xl bg-emerald-500 text-black text-[1.3vw] font-bold font-mono shadow-[0_0_30px_rgba(16,185,129,0.5)] cursor-pointer">
            ابدأ الآن ←
          </div>
          <div className="h-px w-[8vw] bg-gradient-to-l from-transparent to-emerald-500/50" />
        </motion.div>
      )}
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function TutorialVideoTemplate() {
  const { currentScene } = useVideoPlayer({ durations: SCENE_DURATIONS });

  return (
    <div className="relative w-full h-full overflow-hidden bg-[var(--color-brand-bg)] font-body">
      {/* Global background blobs */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <motion.div className="absolute w-[60vw] h-[60vw] rounded-full blur-[120px] opacity-[0.06] mix-blend-screen"
          style={{ background: 'radial-gradient(circle, #10b981, transparent)', left: '-20%', top: '-20%' }}
          animate={{ x: [0, 80, 0], y: [0, 40, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }} />
        <motion.div className="absolute w-[50vw] h-[50vw] rounded-full blur-[120px] opacity-[0.05] mix-blend-screen right-0 bottom-0"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }}
          animate={{ x: [0, -60, 0], y: [0, -30, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }} />
      </div>

      <AnimatePresence mode="popLayout">
        {currentScene === 0 && <TutScene1 key="t1" />}
        {currentScene === 1 && <TutScene2 key="t2" />}
        {currentScene === 2 && <TutScene3 key="t3" />}
        {currentScene === 3 && <TutScene4 key="t4" />}
        {currentScene === 4 && <TutScene5 key="t5" />}
        {currentScene === 5 && <TutScene6 key="t6" />}
        {currentScene === 6 && <TutScene7 key="t7" />}
      </AnimatePresence>
    </div>
  );
}
