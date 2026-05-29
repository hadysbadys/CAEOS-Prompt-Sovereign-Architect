import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg-alt)] z-10"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: '-10vw' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Broken architecture background */}
      <div className="absolute inset-0 opacity-30">
        {Array.from({ length: 15 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute border border-red-500/30 rounded-md"
            style={{
              width: `${5 + Math.random() * 15}vw`,
              height: `${5 + Math.random() * 15}vh`,
              left: `${10 + Math.random() * 80}vw`,
              top: `${10 + Math.random() * 80}vh`,
            }}
            initial={{ rotate: Math.random() * 10 - 5 }}
            animate={{ 
              rotate: (Math.random() * 30 - 15),
              y: Math.random() * 50,
              opacity: [0.3, 0]
            }}
            transition={{ duration: 3, delay: phase >= 2 ? Math.random() * 1 : 0, ease: "easeIn" }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center max-w-[80vw]">
        {phase >= 1 && (
          <motion.h2 
            className="text-[4vw] font-display font-bold text-white uppercase leading-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            Every system built <br />
            <span className="text-red-500">without a constitution</span> fails.
          </motion.h2>
        )}
      </div>
    </motion.div>
  );
}
