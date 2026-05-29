import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const STAGES = [
  { en: "Intent Analysis", ar: "تحليل النوايا" },
  { en: "Deep Interrogation", ar: "الاستجواب العميق" },
  { en: "Decision Council", ar: "مجلس القرارات" },
  { en: "Constitutional Laws", ar: "دستور القوانين" },
  { en: "Execution & Audit", ar: "التنفيذ والتدقيق" }
];

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 800), // Stage 1
      setTimeout(() => setPhase(3), 1400), // Stage 2
      setTimeout(() => setPhase(4), 2000), // Stage 3
      setTimeout(() => setPhase(5), 2600), // Stage 4
      setTimeout(() => setPhase(6), 3200), // Stage 5
      setTimeout(() => setPhase(7), 4500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center px-12 z-10"
      initial={{ opacity: 0, x: '10vw' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="w-full max-w-[85vw] flex items-center justify-between">
        
        {/* Left side: Graphics / Connecting nodes */}
        <div className="relative w-[30%] h-[60vh] flex flex-col justify-between py-[2vh]">
          {/* Main vertical line */}
          <motion.div 
            className="absolute left-[3vw] top-0 w-[2px] bg-emerald-900"
            initial={{ height: 0 }}
            animate={{ height: phase >= 2 ? '100%' : 0 }}
            transition={{ duration: 3, ease: 'linear' }}
          />

          {STAGES.map((_, i) => (
            <motion.div
              key={`node-${i}`}
              className="absolute left-[3vw] w-[2vw] h-[2vw] -ml-[1vw] rounded-full border-2 border-emerald-900 bg-[var(--color-brand-bg)]"
              style={{ top: `${(i / (STAGES.length - 1)) * 100}%`, marginTop: '-1vw' }}
              initial={{ scale: 0, borderColor: '#064e3b' }}
              animate={phase >= i + 2 ? { 
                scale: 1, 
                borderColor: 'var(--color-brand-emerald)', 
                backgroundColor: 'var(--color-brand-emerald)',
                boxShadow: '0 0 20px var(--color-brand-emerald)'
              } : {}}
              transition={{ duration: 0.4, type: 'spring' }}
            />
          ))}
        </div>

        {/* Right side: Text list */}
        <div className="w-[65%] flex flex-col gap-[3vh]">
          {STAGES.map((stage, i) => {
            const isActive = phase >= i + 2;
            return (
              <motion.div
                key={`text-${i}`}
                className="flex items-center gap-6"
                initial={{ opacity: 0, x: 50 }}
                animate={isActive ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
                transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
              >
                <div className="text-[2.5vw] font-display font-bold text-gray-500 opacity-50">
                  0{i + 1}
                </div>
                <div className="flex flex-col">
                  <span className="text-[2.5vw] font-arabic font-bold text-white leading-tight drop-shadow-md">
                    {stage.ar}
                  </span>
                  <span className="text-[1.2vw] font-display text-cyan-400 tracking-widest uppercase">
                    {stage.en}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
