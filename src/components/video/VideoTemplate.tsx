import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video/hooks';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';
import { Scene6 } from './video_scenes/Scene6';

const SCENE_DURATIONS = {
  hook: 3000,
  problem: 4000,
  pipeline: 5000,
  constitution: 5000,
  features: 4000,
  close: 3000
};

export default function VideoTemplate() {
  const { currentScene } = useVideoPlayer({ durations: SCENE_DURATIONS });

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[var(--color-brand-bg)] font-body">
      {/* Background Video / Global effects */}
      {currentScene < 6 && (
        <video
          className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-screen"
          src={`${import.meta.env.BASE_URL}videos/bg-network.mp4`}
          autoPlay
          loop
          muted
          playsInline
        />
      )}
      
      {/* Global persistent layers */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <motion.div
          className="absolute w-[80vw] h-[80vw] md:w-[40vw] md:h-[40vw] rounded-full blur-[100px] opacity-10 mix-blend-screen"
          style={{ background: 'radial-gradient(circle, var(--color-brand-emerald), transparent)' }}
          animate={{
            x: ['-20%', '80%', '20%', '-20%'],
            y: ['-20%', '20%', '80%', '-20%'],
            scale: [1, 1.2, 0.8, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute w-[70vw] h-[70vw] md:w-[35vw] md:h-[35vw] rounded-full blur-[100px] opacity-10 mix-blend-screen right-0 bottom-0"
          style={{ background: 'radial-gradient(circle, var(--color-brand-purple), transparent)' }}
          animate={{
            x: ['20%', '-80%', '-20%', '20%'],
            y: ['20%', '-20%', '-80%', '20%'],
            scale: [0.8, 1.2, 1, 0.8]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        />
        
        {/* Subtle grid pattern for technocracy feel */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4vw_4vw] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_20%,transparent_100%)]" />
      </div>

      <AnimatePresence mode="popLayout">
        {currentScene === 0 && <Scene1 key="scene1" />}
        {currentScene === 1 && <Scene2 key="scene2" />}
        {currentScene === 2 && <Scene3 key="scene3" />}
        {currentScene === 3 && <Scene4 key="scene4" />}
        {currentScene === 4 && <Scene5 key="scene5" />}
        {currentScene === 5 && <Scene6 key="scene6" />}
      </AnimatePresence>
    </div>
  );
}
