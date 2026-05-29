import React, { useRef, useState, useCallback, useEffect } from "react";
import { Volume2, VolumeX, Play, Square, Music2, X } from "lucide-react";

interface ZenAudioEngineProps {
  locale: "ar" | "en";
}

type TrackId = "piano" | "maqam" | "jazz" | "orchestra" | "electronic";

interface NoteEvent {
  f: number;   // frequency in Hz (0 = rest)
  d: number;   // duration in seconds
  v: number;   // velocity 0-1
}

interface MusicTrack {
  id: TrackId;
  nameAr: string;
  nameEn: string;
  emoji: string;
  color: string;
  border: string;
  text: string;
  tempo: number;
  melody: NoteEvent[];
  bass: NoteEvent[];
  type: OscillatorType;
  filter?: number;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

// ── Note frequency helpers ─────────────────────────────────────────
const N: Record<string, number> = {
  C2:65.41, D2:73.42, E2:82.41, F2:87.31, G2:98.00, A2:110.00, B2:123.47,
  C3:130.81, Db3:138.59, D3:146.83, Eb3:155.56, E3:164.81, F3:174.61,
  Fs3:185.00, G3:196.00, Ab3:207.65, A3:220.00, Bb3:233.08, B3:246.94,
  C4:261.63, Db4:277.18, D4:293.66, Eb4:311.13, E4:329.63, F4:349.23,
  Fs4:369.99, G4:392.00, Ab4:415.30, A4:440.00, Bb4:466.16, B4:493.88,
  C5:523.25, Db5:554.37, D5:587.33, Eb5:622.25, E5:659.25, F5:698.46,
  Fs5:739.99, G5:783.99, Ab5:830.61, A5:880.00, Bb5:932.33, B5:987.77,
  R: 0
};

// ── 5 real music tracks ────────────────────────────────────────────
const TRACKS: MusicTrack[] = [
  {
    id: "piano",
    nameAr: "بيانو هادئ",
    nameEn: "Gentle Piano",
    emoji: "🎹",
    color: "#1e3a5f",
    border: "#3b82f6",
    text: "#93c5fd",
    tempo: 72,
    type: "sine",
    attack: 0.015, decay: 0.12, sustain: 0.45, release: 0.35,
    melody: [
      {f:N.E5,d:0.7,v:0.7},{f:N.D5,d:0.4,v:0.5},{f:N.C5,d:0.8,v:0.65},
      {f:N.D5,d:0.5,v:0.55},{f:N.E5,d:0.5,v:0.6},{f:N.E5,d:0.5,v:0.55},{f:N.E5,d:0.9,v:0.7},
      {f:N.D5,d:0.5,v:0.6},{f:N.D5,d:0.5,v:0.55},{f:N.D5,d:1.0,v:0.65},
      {f:N.E5,d:0.6,v:0.7},{f:N.G5,d:0.6,v:0.75},{f:N.G5,d:1.0,v:0.7},
      {f:N.E5,d:0.6,v:0.65},{f:N.D5,d:0.4,v:0.55},{f:N.C5,d:0.7,v:0.6},
      {f:N.D5,d:0.5,v:0.6},{f:N.E5,d:0.5,v:0.65},{f:N.D5,d:0.5,v:0.55},{f:N.A4,d:1.4,v:0.7}
    ],
    bass: [
      {f:N.C3,d:1.2,v:0.35},{f:N.G3,d:1.2,v:0.3},{f:N.A3,d:1.2,v:0.3},{f:N.E3,d:1.2,v:0.3},
      {f:N.F3,d:1.2,v:0.35},{f:N.C3,d:1.2,v:0.3},{f:N.G3,d:1.2,v:0.35},{f:N.D3,d:1.2,v:0.3}
    ]
  },
  {
    id: "maqam",
    nameAr: "ماقام شرقي",
    nameEn: "Eastern Maqam",
    emoji: "🎵",
    color: "#3b1f00",
    border: "#f59e0b",
    text: "#fcd34d",
    tempo: 58,
    type: "triangle",
    attack: 0.06, decay: 0.18, sustain: 0.55, release: 0.45,
    melody: [
      {f:N.D4,d:0.8,v:0.7},{f:N.Eb4,d:0.4,v:0.6},{f:N.Fs4,d:0.6,v:0.65},{f:N.A4,d:1.0,v:0.75},
      {f:N.Bb4,d:0.5,v:0.65},{f:N.A4,d:0.5,v:0.6},{f:N.G4,d:0.5,v:0.6},{f:N.Fs4,d:0.9,v:0.7},
      {f:N.E4,d:0.6,v:0.65},{f:N.Eb4,d:0.5,v:0.6},{f:N.D4,d:1.2,v:0.75},
      {f:N.A4,d:0.8,v:0.7},{f:N.Bb4,d:0.4,v:0.65},{f:N.A4,d:0.6,v:0.65},
      {f:N.G4,d:0.5,v:0.6},{f:N.Fs4,d:0.5,v:0.6},{f:N.Eb4,d:0.5,v:0.55},{f:N.D4,d:1.4,v:0.75}
    ],
    bass: [
      {f:N.D3,d:1.5,v:0.4},{f:N.A3,d:1.5,v:0.35},{f:N.D3,d:1.5,v:0.4},{f:N.A2,d:1.5,v:0.35}
    ]
  },
  {
    id: "jazz",
    nameAr: "جاز ليلي",
    nameEn: "Midnight Jazz",
    emoji: "🎷",
    color: "#1e0a3c",
    border: "#a78bfa",
    text: "#c4b5fd",
    tempo: 88,
    type: "triangle",
    filter: 2200,
    attack: 0.02, decay: 0.08, sustain: 0.5, release: 0.25,
    melody: [
      {f:N.A4,d:0.35,v:0.7},{f:N.C5,d:0.35,v:0.65},{f:N.E5,d:0.55,v:0.75},
      {f:N.G4,d:0.35,v:0.6},{f:N.A4,d:0.35,v:0.65},{f:N.G4,d:0.6,v:0.7},
      {f:N.E4,d:0.35,v:0.65},{f:N.D4,d:0.35,v:0.6},{f:N.E4,d:0.55,v:0.7},{f:N.R,d:0.4,v:0},
      {f:N.B4,d:0.55,v:0.7},{f:N.A4,d:0.35,v:0.65},{f:N.G4,d:0.35,v:0.6},
      {f:N.Fs4,d:0.55,v:0.7},{f:N.E4,d:0.55,v:0.65},
      {f:N.D4,d:0.35,v:0.65},{f:N.E4,d:0.35,v:0.6},{f:N.Fs4,d:0.35,v:0.65},{f:N.A4,d:0.85,v:0.75}
    ],
    bass: [
      {f:N.A2,d:0.6,v:0.45},{f:N.E3,d:0.6,v:0.4},{f:N.G3,d:0.6,v:0.4},
      {f:N.C3,d:0.6,v:0.45},{f:N.G2,d:0.6,v:0.4},{f:N.D3,d:0.6,v:0.4}
    ]
  },
  {
    id: "orchestra",
    nameAr: "أوركسترا",
    nameEn: "Orchestral",
    emoji: "🎻",
    color: "#012a12",
    border: "#34d399",
    text: "#6ee7b7",
    tempo: 46,
    type: "sawtooth",
    filter: 900,
    attack: 0.55, decay: 0.2, sustain: 0.7, release: 0.9,
    melody: [
      {f:N.C5,d:2.8,v:0.55},{f:N.G4,d:2.8,v:0.5},{f:N.A4,d:2.8,v:0.55},
      {f:N.F4,d:2.8,v:0.5},{f:N.E4,d:1.4,v:0.5},{f:N.F4,d:1.0,v:0.5},
      {f:N.G4,d:1.4,v:0.55},{f:N.C5,d:3.2,v:0.6}
    ],
    bass: [
      {f:N.C3,d:2.8,v:0.45},{f:N.G3,d:2.8,v:0.4},{f:N.A3,d:2.8,v:0.4},
      {f:N.F3,d:2.8,v:0.4},{f:N.C3,d:5.0,v:0.45}
    ]
  },
  {
    id: "electronic",
    nameAr: "إلكتروني",
    nameEn: "Electronic Focus",
    emoji: "🎛️",
    color: "#2a0505",
    border: "#f87171",
    text: "#fca5a5",
    tempo: 118,
    type: "square",
    filter: 1400,
    attack: 0.005, decay: 0.05, sustain: 0.6, release: 0.08,
    melody: [
      {f:N.C5,d:0.25,v:0.7},{f:N.R,d:0.25,v:0},{f:N.G4,d:0.25,v:0.65},{f:N.R,d:0.25,v:0},
      {f:N.A4,d:0.25,v:0.7},{f:N.R,d:0.25,v:0},{f:N.E4,d:0.25,v:0.6},{f:N.R,d:0.25,v:0},
      {f:N.C5,d:0.25,v:0.75},{f:N.R,d:0.25,v:0},{f:N.D5,d:0.25,v:0.7},{f:N.R,d:0.25,v:0},
      {f:N.E5,d:0.5,v:0.75},{f:N.R,d:0.25,v:0},{f:N.D5,d:0.25,v:0.65},
      {f:N.C5,d:0.25,v:0.7},{f:N.R,d:0.25,v:0},{f:N.A4,d:0.25,v:0.6},{f:N.R,d:0.25,v:0},
      {f:N.G4,d:0.5,v:0.65},{f:N.R,d:0.5,v:0}
    ],
    bass: [
      {f:N.C2,d:0.25,v:0.6},{f:N.R,d:0.25,v:0},{f:N.C2,d:0.25,v:0.55},{f:N.R,d:0.25,v:0},
      {f:N.F2,d:0.25,v:0.6},{f:N.R,d:0.25,v:0},{f:N.G2,d:0.25,v:0.55},{f:N.R,d:0.25,v:0}
    ]
  }
];

// ── Component ──────────────────────────────────────────────────────
export const ZenAudioEngine: React.FC<ZenAudioEngineProps> = ({ locale }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackId, setTrackId] = useState<TrackId>("piano");
  const [volume, setVolume] = useState(0.38);
  const [showPanel, setShowPanel] = useState(false);
  const [currentTrackName, setCurrentTrackName] = useState("");

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const schedulerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const melodyIdxRef = useRef(0);
  const bassIdxRef = useRef(0);
  const nextMelodyRef = useRef(0);
  const nextBassRef = useRef(0);

  const getTrack = useCallback(() => TRACKS.find(t => t.id === trackId)!, [trackId]);

  const scheduleNote = useCallback((
    note: NoteEvent,
    startTime: number,
    track: MusicTrack,
    gainFactor: number = 1
  ) => {
    const ctx = ctxRef.current;
    const dest = filterRef.current || masterRef.current;
    if (!ctx || !dest || note.f === 0) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = track.type;
    osc.frequency.value = note.f;

    const vel = note.v * gainFactor;
    const end = startTime + note.d;
    const relStart = Math.max(startTime + note.d * 0.75, end - track.release);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(vel, startTime + track.attack);
    gain.gain.linearRampToValueAtTime(vel * track.sustain, startTime + track.attack + track.decay);
    gain.gain.setValueAtTime(vel * track.sustain, relStart);
    gain.gain.linearRampToValueAtTime(0, end + track.release * 0.5);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(end + track.release * 0.6);
  }, []);

  const stopScheduler = useCallback(() => {
    if (schedulerRef.current) {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }
  }, []);

  const startMusic = useCallback(() => {
    try {
      const ACtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!ACtx) return;

      const ctx = new ACtx();
      if (ctx.state === "suspended") ctx.resume();
      ctxRef.current = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(volume, ctx.currentTime);
      master.connect(ctx.destination);
      masterRef.current = master;

      const track = getTrack();

      if (track.filter) {
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = track.filter;
        f.Q.value = 1.5;
        f.connect(master);
        filterRef.current = f;
      } else {
        filterRef.current = null;
      }

      const beatSec = 60 / track.tempo;
      melodyIdxRef.current = 0;
      bassIdxRef.current = 0;
      nextMelodyRef.current = ctx.currentTime + 0.05;
      nextBassRef.current = ctx.currentTime + 0.05;

      const LOOK_AHEAD = 0.25;

      schedulerRef.current = setInterval(() => {
        const now = ctxRef.current?.currentTime ?? 0;
        const t = TRACKS.find(x => x.id === trackId)!;

        while (nextMelodyRef.current < now + LOOK_AHEAD) {
          const note = t.melody[melodyIdxRef.current % t.melody.length];
          scheduleNote(note, nextMelodyRef.current, t, 0.75);
          nextMelodyRef.current += note.d > 0 ? note.d : beatSec * 0.5;
          melodyIdxRef.current++;
        }

        while (nextBassRef.current < now + LOOK_AHEAD) {
          const note = t.bass[bassIdxRef.current % t.bass.length];
          scheduleNote(note, nextBassRef.current, t, 0.55);
          nextBassRef.current += note.d > 0 ? note.d : beatSec;
          bassIdxRef.current++;
        }
      }, 50);

      setIsPlaying(true);
    } catch (e) {
      console.error("Music engine error", e);
    }
  }, [trackId, volume, getTrack, scheduleNote]);

  const stopMusic = useCallback(() => {
    stopScheduler();
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    masterRef.current = null;
    filterRef.current = null;
    setIsPlaying(false);
  }, [stopScheduler]);

  const handleTrackSelect = useCallback((id: TrackId) => {
    setTrackId(id);
    if (isPlaying) {
      stopMusic();
      setTimeout(() => {
        setTrackId(id);
      }, 100);
    }
  }, [isPlaying, stopMusic]);

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (masterRef.current && ctxRef.current) {
      masterRef.current.gain.linearRampToValueAtTime(v, ctxRef.current.currentTime + 0.1);
    }
  };

  useEffect(() => {
    const t = TRACKS.find(x => x.id === trackId);
    setCurrentTrackName(locale === "ar" ? (t?.nameAr || "") : (t?.nameEn || ""));
  }, [trackId, locale]);

  useEffect(() => {
    if (isPlaying) {
      stopMusic();
      setTimeout(() => startMusic(), 120);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

  useEffect(() => {
    return () => {
      stopScheduler();
      ctxRef.current?.close().catch(() => {});
    };
  }, [stopScheduler]);

  const track = getTrack();

  return (
    <>
      {/* ── Floating music icon button ── */}
      <div className="relative">
        <button
          onClick={() => setShowPanel(p => !p)}
          title={locale === "ar" ? "مشغل الموسيقى" : "Music Player"}
          className={`relative h-9 w-9 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer border ${
            isPlaying
              ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.3)]"
              : "bg-[#0b1120] border-gray-800 text-gray-400 hover:border-gray-600 hover:text-white"
          }`}
        >
          <Music2 className="h-4 w-4" />
          {isPlaying && (
            <span className="absolute -inset-0.5 rounded-full bg-emerald-500/15 animate-ping pointer-events-none" />
          )}
        </button>

        {/* ── Music Panel Popup ── */}
        {showPanel && (
          <div
            className="absolute top-11 right-0 z-50 w-72 bg-[#060c18] border border-gray-800 rounded-xl shadow-2xl overflow-hidden"
            style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.7)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-800/70 bg-[#090f1e]">
              <div className="flex items-center gap-2">
                <Music2 className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-bold text-white font-mono">
                  {locale === "ar" ? "مشغل الموسيقى التوليدية" : "Generative Music Player"}
                </span>
              </div>
              <button
                onClick={() => setShowPanel(false)}
                className="text-gray-600 hover:text-gray-300 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Track selector */}
            <div className="p-3 grid grid-cols-5 gap-1.5">
              {TRACKS.map(t => (
                <button
                  key={t.id}
                  onClick={() => handleTrackSelect(t.id)}
                  title={locale === "ar" ? t.nameAr : t.nameEn}
                  className={`flex flex-col items-center gap-0.5 py-2 rounded-lg border transition-all cursor-pointer text-center ${
                    trackId === t.id
                      ? "border-opacity-80 font-bold"
                      : "border-gray-800 hover:border-gray-600 bg-[#0a0f1e]"
                  }`}
                  style={trackId === t.id ? {
                    backgroundColor: t.color,
                    borderColor: t.border,
                    color: t.text
                  } : {}}
                >
                  <span className="text-lg leading-none">{t.emoji}</span>
                  <span className="text-[8px] font-mono leading-tight px-0.5" style={trackId === t.id ? {color: t.text} : {color: "#6b7280"}}>
                    {locale === "ar" ? t.nameAr : t.nameEn}
                  </span>
                </button>
              ))}
            </div>

            {/* Now playing info */}
            <div className="mx-3 mb-3 px-3 py-2 rounded-lg bg-[#0a1020] border border-gray-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[9px] text-gray-500 font-mono uppercase tracking-widest">
                    {locale === "ar" ? "الآن يُشغَّل" : "NOW PLAYING"}
                  </p>
                  <p className="text-xs font-bold mt-0.5" style={{ color: track.text }}>
                    {track.emoji} {locale === "ar" ? track.nameAr : track.nameEn}
                  </p>
                  <p className="text-[9px] text-gray-600 font-mono mt-0.5">{track.tempo} BPM</p>
                </div>

                {/* Play / Pause */}
                <button
                  onClick={() => isPlaying ? stopMusic() : startMusic()}
                  className={`h-10 w-10 rounded-full flex items-center justify-center transition-all cursor-pointer border-2 ${
                    isPlaying
                      ? "bg-red-500/15 border-red-500/50 text-red-400 hover:bg-red-500/25"
                      : "bg-emerald-500/15 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/25"
                  }`}
                >
                  {isPlaying
                    ? <Square className="h-4 w-4 fill-current" />
                    : <Play className="h-4 w-4 fill-current translate-x-0.5" />
                  }
                </button>
              </div>

              {/* EQ visualizer bars (pure CSS animation) */}
              {isPlaying && (
                <div className="flex items-end gap-0.5 mt-2 h-5">
                  {[0.4,0.7,1.0,0.6,0.9,0.5,0.8,0.45,0.75,0.55,0.85,0.5].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${h * 100}%`,
                        backgroundColor: track.border,
                        opacity: 0.7,
                        animation: `eq-bar ${0.4 + i * 0.07}s ease-in-out infinite alternate`,
                        animationDelay: `${i * 0.05}s`
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Volume slider */}
            <div className="flex items-center gap-2 px-3 pb-3">
              {volume === 0
                ? <VolumeX className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                : <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: track.border }} />
              }
              <input
                type="range"
                min="0"
                max="0.85"
                step="0.01"
                value={volume}
                onChange={handleVolume}
                className="flex-1 h-1 rounded-lg appearance-none cursor-pointer"
                style={{
                  accentColor: track.border,
                  backgroundImage: `linear-gradient(90deg, ${track.border} ${(volume / 0.85) * 100}%, #1f2937 0%)`
                }}
              />
              <span className="text-[9px] text-gray-500 font-mono w-7 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>

            {/* Attribution */}
            <div className="px-3 pb-2.5 text-[8px] text-gray-700 font-mono text-center">
              {locale === "ar"
                ? "موسيقى توليدية حقيقية — Web Audio API — بدون إنترنت"
                : "Real generative music via Web Audio API — fully offline"}
            </div>
          </div>
        )}
      </div>

      {/* EQ animation keyframes */}
      <style>{`
        @keyframes eq-bar {
          from { transform: scaleY(0.3); }
          to   { transform: scaleY(1.0); }
        }
      `}</style>
    </>
  );
};
