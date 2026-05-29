import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function Scene6() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg)] z-10"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      transition={{ duration: 0.8 }}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Subtle grid background for the lockup */}
        <div className="w-[60vw] h-[60vw] bg-[radial-gradient(circle,rgba(16,185,129,0.05)_0%,transparent_60%)] absolute" />
      </div>

      <div className="text-center z-10 flex flex-col items-center">
        <motion.div
          className="text-[8vw] font-display font-black text-white tracking-[0.2em] uppercase leading-none drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
          animate={phase >= 1 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 40, filter: 'blur(10px)' }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
        >
          CAEOS <span className="text-[4vw] text-emerald-400 tracking-normal ml-[1vw] align-top">V1.0</span>
        </motion.div>

        <motion.div
          className="text-[3.5vw] font-arabic font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mt-[4vh] mb-[4vh]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={phase >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          صن الأكواد المليونية من الانهيار
        </motion.div>

        <motion.div
          className="h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent"
          initial={{ width: 0, opacity: 0 }}
          animate={phase >= 3 ? { width: '40vw', opacity: 1 } : { width: 0, opacity: 0 }}
          transition={{ duration: 1, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
}
