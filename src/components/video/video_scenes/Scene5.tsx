import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 600),
      setTimeout(() => setPhase(3), 1000),
      setTimeout(() => setPhase(4), 1400),
      setTimeout(() => setPhase(5), 1800),
      setTimeout(() => setPhase(6), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const features = [
    { title: "Architecture Graph", subtitle: "D3.js Topology Mapping", color: "border-cyan-500", phaseReq: 2 },
    { title: "Blueprint Generator", subtitle: "Auto-generated TypeScript", color: "border-emerald-500", phaseReq: 3 },
    { title: "Cost Estimator", subtitle: "AWS/GCP Resource Forecasting", color: "border-purple-500", phaseReq: 4 },
    { title: "Versioning & Export", subtitle: "Git-like diff & GitHub Sync", color: "border-[var(--color-brand-gold)]", phaseReq: 5 }
  ];

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[var(--color-brand-bg-alt)]"
      initial={{ opacity: 0, y: '100vh' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        className="w-full px-[10vw] mb-[5vh]"
        initial={{ opacity: 0, x: -50 }}
        animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-[2.5vw] font-display text-white tracking-[0.2em] uppercase">
          Sovereign Capabilities
        </h2>
        <div className="h-[2px] w-[15vw] bg-emerald-500 mt-[2vh]" />
      </motion.div>

      <div className="grid grid-cols-2 gap-[3vw] w-[80vw]">
        {features.map((f, i) => (
          <motion.div
            key={i}
            className={`bg-[#0a0510]/80 backdrop-blur-md border border-white/5 p-[3vw] rounded-xl border-l-[4px] ${f.color} relative overflow-hidden`}
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={phase >= f.phaseReq ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 30 }}
            transition={{ duration: 0.4, type: "spring", stiffness: 200, damping: 20 }}
          >
            {/* Quick flash effect on enter */}
            {phase === f.phaseReq && (
              <motion.div 
                className={`absolute inset-0 bg-white opacity-20`}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            )}
            <h4 className="text-[2.2vw] font-display font-bold text-white mb-[1vh]">{f.title}</h4>
            <p className="text-[1.2vw] font-display text-gray-400 tracking-wide uppercase">{f.subtitle}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
