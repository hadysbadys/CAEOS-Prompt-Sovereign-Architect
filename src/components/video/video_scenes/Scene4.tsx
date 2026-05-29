/// <reference types="vite/client" />
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 300),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 3000),
      setTimeout(() => setPhase(4), 4500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center z-10"
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: '-100vh' }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.img
        src={`${import.meta.env.BASE_URL}images/constitution-art.png`}
        className="absolute inset-0 w-full h-full object-cover mix-blend-lighten"
        initial={{ opacity: 0, scale: 1.2 }}
        animate={{ opacity: phase >= 1 ? 0.4 : 0, scale: 1 }}
        transition={{ duration: 4, ease: 'easeOut' }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <motion.div
          className="text-center mb-[8vh]"
          initial={{ opacity: 0, y: -30 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-[5vw] font-arabic font-black text-[var(--color-brand-gold)] drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]">
            دستور القوانين
          </h2>
          <h3 className="text-[2vw] font-display text-white tracking-[0.3em] uppercase">
            Constitutional Laws
          </h3>
        </motion.div>

        <motion.div 
          className="bg-[#050208]/90 backdrop-blur-xl border border-[var(--color-brand-gold)]/40 p-[4vw] rounded-2xl max-w-[70vw] relative overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.1)]"
          initial={{ opacity: 0, scaleY: 0 }}
          animate={phase >= 3 ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-[var(--color-brand-gold)] to-transparent" />
          
          <motion.div
            className="text-[1.5vw] font-display text-emerald-400/80 mb-[3vh] flex justify-between tracking-widest border-b border-emerald-900/50 pb-[1vh]"
            initial={{ opacity: 0 }}
            animate={phase >= 4 ? { opacity: 1 } : { opacity: 0 }}
          >
            <span>CRYPTOGRAPHIC HASH</span>
            <span className="text-[var(--color-brand-gold)]">0x9A4F...E1B2</span>
          </motion.div>

          <motion.div
            className="text-[2.2vw] font-body text-white leading-relaxed text-center font-light"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            Immutable engineering rules forged like digital steel. 
            <br/><span className="text-emerald-400 font-medium">Once ratified, the architecture cannot be bypassed.</span>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
