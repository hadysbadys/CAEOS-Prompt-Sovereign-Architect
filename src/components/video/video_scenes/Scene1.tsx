import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 100),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 2800),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-[var(--color-brand-bg)] z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.2, filter: 'blur(10px)' }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <div className="absolute inset-0 overflow-hidden mix-blend-screen">
        {/* Simulating chaos of unplanned code */}
        {phase < 2 && Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-red-500/40 w-[15vw] h-[1px]"
            style={{
              left: `${Math.random() * 100}vw`,
              top: `${Math.random() * 100}vh`,
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
            animate={{
              opacity: [0, 1, 0],
              scaleX: [0, 1, 0],
              x: (Math.random() - 0.5) * 400,
              y: (Math.random() - 0.5) * 400,
            }}
            transition={{
              duration: 0.1 + Math.random() * 0.3,
              repeat: Infinity,
              repeatType: "mirror"
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center flex flex-col items-center">
        {phase >= 2 && (
          <motion.h1 
            className="text-[14vw] font-display font-black text-white tracking-tighter uppercase drop-shadow-[0_0_30px_var(--color-brand-emerald)]"
            initial={{ scale: 2.5, opacity: 0, filter: 'blur(30px)', letterSpacing: "-0.1em" }}
            animate={{ scale: 1, opacity: 1, filter: 'blur(0px)', letterSpacing: "0em" }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            CAEOS
          </motion.h1>
        )}
      </div>
    </motion.div>
  );
}
