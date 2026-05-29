import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Play, Square, Headphones, HelpCircle, Sun, Activity } from "lucide-react";

interface ZenAudioEngineProps {
  locale: "ar" | "en";
}

type SoundPreset = "theta" | "cosmic" | "ocean";

export const ZenAudioEngine: React.FC<ZenAudioEngineProps> = ({ locale }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [preset, setPreset] = useState<SoundPreset>("theta");
  const [volume, setVolume] = useState<number>(0.35); // Default safety volume
  const [showTooltip, setShowTooltip] = useState<boolean>(false);

  // Audio nodes cache using refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  
  // Oscillator/filter nodes
  const lfoRef = useRef<OscillatorNode | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const subOscRef = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const noiseNodeRef = useRef<AudioWorkletNode | ScriptProcessorNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);

  // Initialize Audio Nodes
  const startSynthesizer = () => {
    try {
      // 1. Setup Context
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      
      const audioCtx = new AudioCtxClass();
      audioCtxRef.current = audioCtx;

      // Resume context if suspended (Chrome user action requirement)
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      // 2. Setup master gain
      const mainGain = audioCtx.createGain();
      mainGain.gain.setValueAtTime(volume, audioCtx.currentTime);
      mainGain.connect(audioCtx.destination);
      mainGainRef.current = mainGain;

      // 3. Setup resonant lowpass filter
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.value = 4.0;
      filter.connect(mainGain);
      filterRef.current = filter;

      // 4. Oscillators setup according to selected preset
      setupOscils(audioCtx, filter, preset);

      setIsPlaying(true);
    } catch (e) {
      console.error("Failed to start Sovereign audio device", e);
    }
  };

  const setupOscils = (ctx: AudioContext, dest: BiquadFilterNode, currentPreset: SoundPreset) => {
    // Clean old oscils if running
    stopAllAudioNodes();

    // Setup LFO for filter sweep (simulating slow breathing)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // very slow: 12.5 seconds per cycle (deep breathing)
    lfoGain.gain.setValueAtTime(400, ctx.currentTime); // modulate filter frequency by 400Hz

    lfo.connect(lfoGain);
    if (dest.frequency) {
      lfoGain.connect(dest.frequency);
    }
    lfo.start();
    lfoRef.current = lfo;

    // Define Base frequencies
    let f1 = 110.0; // A2 frequency (mellow, grounded)
    let f2 = 110.5; // detuned slightly for 0.5Hz pure Theta binaural wave
    let subFreq = 55.0; // Super deep grounding sub-A1

    if (currentPreset === "cosmic") {
      f1 = 136.1; // Ohm frequency (planetary sound)
      f2 = 136.6; // theta delta spacing
      subFreq = 68.05;
      dest.frequency.setValueAtTime(600, ctx.currentTime);
    } else if (currentPreset === "ocean") {
      f1 = 98.0; // G2 (mellow, comforting)
      f2 = 98.4;
      subFreq = 49.0;
      dest.frequency.setValueAtTime(350, ctx.currentTime);
    } else {
      // theta standard
      dest.frequency.setValueAtTime(500, ctx.currentTime);
    }

    // Oscillator 1 (Warm Triangle)
    const osc1 = ctx.createOscillator();
    const oscGain1 = ctx.createGain();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(f1, ctx.currentTime);
    oscGain1.gain.setValueAtTime(0.35, ctx.currentTime);
    
    osc1.connect(oscGain1);
    oscGain1.connect(dest);
    osc1.start();
    osc1Ref.current = osc1;

    // Oscillator 2 (Theta Detuner)
    const osc2 = ctx.createOscillator();
    const oscGain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(f2, ctx.currentTime);
    oscGain2.gain.setValueAtTime(0.30, ctx.currentTime);

    osc2.connect(oscGain2);
    oscGain2.connect(dest);
    osc2.start();
    osc2Ref.current = osc2;

    // Sub-harmonic resonant base generator
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(subFreq, ctx.currentTime);
    subGain.gain.setValueAtTime(0.40, ctx.currentTime);

    subOsc.connect(subGain);
    subGain.connect(dest);
    subOsc.start();
    subOscRef.current = subOsc;

    // Synthesize White/Pink Noise for Ocean shore simulation
    if (currentPreset === "ocean") {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      // Generate pink noise algorithm
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.11; // rescue ears
        b6 = white * 0.115926;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.08, ctx.currentTime); // ambient background level

      // Modulate noise slow gain to simulate waves
      const waveMod = ctx.createOscillator();
      const waveGain = ctx.createGain();
      waveMod.type = "sine";
      waveMod.frequency.setValueAtTime(0.09, ctx.currentTime); // 11-second ocean wave rhythm
      waveGain.gain.setValueAtTime(0.05, ctx.currentTime);

      waveMod.connect(waveGain);
      waveGain.connect(noiseGain.gain);
      waveMod.start();

      noiseSource.connect(noiseGain);
      noiseGain.connect(ctx.destination); // Bypass filtering for native sand sound
      noiseSource.start();

      // Store nodes so we can properly stop them
      noiseNodeRef.current = noiseSource as any;
      noiseGainRef.current = noiseGain;
    }
  };

  const stopAllAudioNodes = () => {
    try {
      if (osc1Ref.current) { osc1Ref.current.stop(); osc1Ref.current.disconnect(); osc1Ref.current = null; }
      if (osc2Ref.current) { osc2Ref.current.stop(); osc2Ref.current.disconnect(); osc2Ref.current = null; }
      if (subOscRef.current) { subOscRef.current.stop(); subOscRef.current.disconnect(); subOscRef.current = null; }
      if (lfoRef.current) { lfoRef.current.stop(); lfoRef.current.disconnect(); lfoRef.current = null; }
      if (noiseNodeRef.current) { (noiseNodeRef.current as any).stop(); noiseNodeRef.current.disconnect(); noiseNodeRef.current = null; }
      if (noiseGainRef.current) { noiseGainRef.current.disconnect(); noiseGainRef.current = null; }
    } catch (e) {
      console.warn("Soft reset for synthesized audio nodes.", e);
    }
  };

  const stopSynthesizer = () => {
    stopAllAudioNodes();
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    mainGainRef.current = null;
    filterRef.current = null;
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopSynthesizer();
    } else {
      startSynthesizer();
    }
  };

  // Dynamically update volume on slide without clicks
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (mainGainRef.current && audioCtxRef.current) {
      mainGainRef.current.gain.linearRampToValueAtTime(val, audioCtxRef.current.currentTime + 0.1);
    }
  };

  // Handle Preset swapping in real-time — with safe async teardown to prevent ghost oscillators
  const handlePresetSelect = (newPreset: SoundPreset) => {
    setPreset(newPreset);
    if (isPlaying && audioCtxRef.current && filterRef.current) {
      // Stop all current nodes first, then wait a frame before starting new ones
      stopAllAudioNodes();
      const ctx = audioCtxRef.current;
      const filter = filterRef.current;
      // Micro-delay ensures AudioContext processes the stops before new nodes start
      setTimeout(() => {
        if (ctx && filter && ctx.state !== "closed") {
          setupOscils(ctx, filter, newPreset);
        }
      }, 80);
    }
  };

  // Clean up on component unmount to free precious context nodes
  useEffect(() => {
    return () => {
      stopAllAudioNodes();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <div 
      className="bg-black/45 border border-emerald-950/40 p-3 rounded-lg flex items-center gap-3 w-full max-w-sm sm:max-w-md shadow-xl backdrop-blur-sm self-center sm:self-auto"
      id="zen_audio_focus_synthesizer"
    >
      {/* Wave Active status beacon */}
      <div className="relative">
        <button
          onClick={handleTogglePlay}
          className={`h-9 w-9 rounded-full flex items-center justify-center transition-all duration-300 relative cursor-pointer ${
            isPlaying 
              ? "bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.35)]" 
              : "bg-[#0a0f1d] hover:bg-[#121c33] text-emerald-400 border border-emerald-950"
          }`}
          title={isPlaying ? (locale === "ar" ? "إيقاف الصوت الهادئ" : "Mute Focus Sound") : (locale === "ar" ? "تشغيل الصوت الهادئ للتركيز" : "Play Mellow Focus Sound")}
        >
          {isPlaying ? (
            <Square className="h-4 w-4 fill-current text-current" />
          ) : (
            <Play className="h-4 w-4 fill-current translate-x-0.5" />
          )}
        </button>

        {/* Pulse radar overlay */}
        {isPlaying && (
          <span className="absolute -inset-0.5 rounded-full bg-emerald-500/20 animate-ping pointer-events-none" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-1 rounded font-mono border border-emerald-500/20 flex items-center gap-0.5">
              <Activity className="h-2.5 w-2.5" />
              <span>ZEN DRONE</span>
            </span>
            <span className="text-[10px] text-gray-400 font-mono font-medium truncate select-none">
              {locale === "ar" ? "صوت صفاء الذهن والتعمق" : "Neuro-Focus Wave"}
            </span>
          </div>
          
          {/* Tooltip hint trigger */}
          <div className="relative">
            <button 
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="text-gray-600 hover:text-gray-400 p-0.5"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
            {showTooltip && (
              <div className="absolute bottom-full right-0 mb-2 w-56 p-2 bg-slate-950 border border-emerald-900/60 rounded text-[9px] text-gray-400 leading-normal font-sans shadow-2xl z-50">
                {locale === "ar" 
                  ? "توليد موجات وموسيقى هادئة محفزة للـ Theta عتادًا على معالج الصوت المدمج في جهازك فورًا دون اتصال خارجي." 
                  : "Synthesizes native relaxing binaural tones internally via Web Audio API, stimulating alpha/theta wave focus."}
              </div>
            )}
          </div>
        </div>

        {/* Inline presets config */}
        <div className="flex items-center gap-1.5 mt-2">
          <button
            onClick={() => handlePresetSelect("theta")}
            className={`text-[9px] px-1.5 py-0.5 rounded border font-mono transition-all cursor-pointer ${
              preset === "theta" 
                ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400 font-bold" 
                : "border-gray-950 text-gray-500 hover:text-gray-300 hover:bg-zinc-900/40"
            }`}
          >
            {locale === "ar" ? "موجات ثيتا" : "Theta Waves"}
          </button>
          
          <button
            onClick={() => handlePresetSelect("cosmic")}
            className={`text-[9px] px-1.5 py-0.5 rounded border font-mono transition-all cursor-pointer ${
              preset === "cosmic" 
                ? "bg-sky-500/10 border-sky-500/35 text-sky-400 font-bold" 
                : "border-gray-950 text-gray-500 hover:text-gray-300 hover:bg-zinc-900/40"
            }`}
          >
            {locale === "ar" ? "تنفس كوني" : "Space Drone"}
          </button>

          <button
            onClick={() => handlePresetSelect("ocean")}
            className={`text-[9px] px-1.5 py-0.5 rounded border font-mono transition-all cursor-pointer ${
              preset === "ocean" 
                ? "bg-amber-500/10 border-amber-500/35 text-amber-400 font-bold" 
                : "border-gray-950 text-gray-500 hover:text-gray-300 hover:bg-zinc-900/40"
            }`}
          >
            {locale === "ar" ? "بحر هادئ" : "Cyber Tide"}
          </button>
        </div>
      </div>

      {/* Speed & Volume Control Slider */}
      <div className="flex items-center gap-1.5 border-l border-emerald-950/30 pl-2">
        {volume === 0 ? <VolumeX className="h-3.5 w-3.5 text-gray-500" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-500" />}
        <input
          type="range"
          min="0"
          max="0.8"
          step="0.01"
          value={volume}
          onChange={handleVolumeChange}
          className="w-16 h-1 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
          style={{ backgroundImage: `linear-gradient(90deg, #10b981 ${volume * 125}%, #090e17 0%)` }}
        />
      </div>
    </div>
  );
};
