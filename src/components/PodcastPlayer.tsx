import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  X, Mic, Play, Pause, Download, Loader2, Radio, Volume2,
  SkipForward, SkipBack, RefreshCw, CheckCircle2, AlertCircle
} from "lucide-react";
import { ProjectConstitution } from "../types";

interface Props {
  constitution: ProjectConstitution;
  blueprint: any;
  projectName: string;
  systemType: string;
  decisions: any[];
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

interface PodcastChunk {
  speaker: "host" | "expert";
  text: string;
  label: string;
  audioUrl?: string;
  status: "pending" | "generating" | "ready" | "error";
}

const SPEAKER_COLORS = {
  host: { color: "#10b981", label_ar: "المضيف", label_en: "Host", bg: "bg-emerald-500/10 border-emerald-500/30" },
  expert: { color: "#a855f7", label_ar: "الخبير", label_en: "Expert", bg: "bg-purple-500/10 border-purple-500/30" },
};

export const PodcastPlayer: React.FC<Props> = ({
  constitution, blueprint, projectName, systemType, decisions, locale, onClose, addToast
}) => {
  const [phase, setPhase] = useState<"idle" | "scripting" | "generating" | "ready">("idle");
  const [chunks, setChunks] = useState<PodcastChunk[]>([]);
  const [currentChunk, setCurrentChunk] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [bars, setBars] = useState<number[]>(Array(32).fill(3));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animated waveform bars
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setBars(Array(32).fill(0).map((_, i) => {
        const base = Math.sin(Date.now() / 200 + i * 0.5) * 20 + 25;
        return Math.max(3, Math.min(48, base + (Math.random() - 0.5) * 15));
      }));
    }, 80);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Timer
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const generateScript = useCallback(async () => {
    setPhase("scripting");
    setChunks([]);
    try {
      const res = await fetch("/api/ai/podcast-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName, systemType, constitution, blueprint,
          decisions, locale
        })
      });
      const data = await res.json();
      if (!data.chunks?.length) throw new Error("No script generated");
      const initial: PodcastChunk[] = data.chunks.map((c: any) => ({
        speaker: c.speaker,
        text: c.text,
        label: c.label || "",
        status: "pending"
      }));
      setChunks(initial);
      setPhase("generating");

      // Now generate TTS for each chunk
      const updated = [...initial];
      for (let i = 0; i < initial.length; i++) {
        updated[i] = { ...updated[i], status: "generating" };
        setChunks([...updated]);
        try {
          const ttsRes = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: initial[i].text.slice(0, 800),
              provider: "auto",
              locale
            })
          });
          const ttsData = await ttsRes.json();
          if (ttsData.audioContent) {
            const mime = ttsData.mimeType || "audio/mp3";
            const blob = base64ToBlob(ttsData.audioContent, mime);
            const url = URL.createObjectURL(blob);
            updated[i] = { ...updated[i], status: "ready", audioUrl: url };
          } else {
            updated[i] = { ...updated[i], status: "error" };
          }
        } catch {
          updated[i] = { ...updated[i], status: "error" };
        }
        setChunks([...updated]);
      }
      setPhase("ready");
      addToast("success", locale === "ar" ? "🎙 البودكاست جاهز للتشغيل!" : "🎙 Podcast ready to play!");
    } catch (e: any) {
      addToast("error", e.message);
      setPhase("idle");
    }
  }, [projectName, systemType, constitution, blueprint, decisions, locale, addToast]);

  function base64ToBlob(base64: string, mimeType: string): Blob {
    const byteChars = atob(base64);
    const byteArr = new Uint8Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) byteArr[i] = byteChars.charCodeAt(i);
    return new Blob([byteArr], { type: mimeType });
  }

  const playChunk = useCallback((idx: number) => {
    if (idx < 0 || idx >= chunks.length) { setIsPlaying(false); return; }
    const chunk = chunks[idx];
    if (!chunk.audioUrl) { playChunk(idx + 1); return; }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }
    const audio = new Audio(chunk.audioUrl);
    audioRef.current = audio;
    setCurrentChunk(idx);
    setIsPlaying(true);
    audio.play();
    audio.onended = () => {
      if (idx + 1 < chunks.length) playChunk(idx + 1);
      else { setIsPlaying(false); setCurrentChunk(-1); }
    };
    audio.ontimeupdate = () => {
      if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100);
    };
    audio.ondurationchange = () => {
      setTotalDuration(d => d + (audio.duration || 0));
    };
  }, [chunks]);

  const togglePlay = useCallback(() => {
    if (phase !== "ready" && phase !== "generating") return;
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      if (currentChunk >= 0 && audioRef.current?.paused) {
        audioRef.current.play();
        setIsPlaying(true);
      } else {
        playChunk(0);
      }
    }
  }, [isPlaying, currentChunk, phase, playChunk]);

  const downloadAll = useCallback(() => {
    const ready = chunks.filter(c => c.audioUrl);
    ready.forEach((c, i) => {
      const a = document.createElement("a");
      a.href = c.audioUrl!;
      a.download = `podcast-${i + 1}-${c.speaker}.mp3`;
      a.click();
    });
    addToast("success", locale === "ar" ? "تم تحميل الملفات الصوتية" : "Audio files downloaded");
  }, [chunks, addToast, locale]);

  const readyChunks = chunks.filter(c => c.status === "ready").length;
  const totalChunks = chunks.length;
  const genProgress = totalChunks > 0 ? (readyChunks / totalChunks) * 100 : 0;

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="bg-[#04060e] border border-emerald-900/40 rounded-3xl w-full max-w-2xl shadow-[0_0_100px_rgba(16,185,129,0.08)] overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-emerald-950/40 bg-gradient-to-r from-emerald-950/30 to-transparent">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Radio className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white font-mono">
                {locale === "ar" ? "🎙 بودكاست المعمارية الدستورية" : "🎙 Constitutional Architecture Podcast"}
              </h2>
              <p className="text-[10px] text-emerald-500/50 font-mono">{projectName} • AI-Generated</p>
            </div>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* IDLE */}
          {phase === "idle" && (
            <div className="text-center space-y-4 py-4">
              <div className="h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
                <Mic className="h-8 w-8 text-emerald-400/60" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{locale === "ar" ? "جاهز لتوليد البودكاست" : "Ready to Generate Podcast"}</p>
                <p className="text-xs text-gray-600 font-mono mt-1">
                  {locale === "ar"
                    ? "سيولّد الذكاء الاصطناعي حواراً بين مضيف وخبير يشرحان المعمارية الدستورية"
                    : "AI will generate a host-expert dialogue explaining your constitutional architecture"}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {(constitution.laws || []).slice(0, 3).map((l: any, i: number) => (
                  <span key={i} className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-950/30 border border-emerald-900/30 text-emerald-600">
                    {l.titleEn || l.titleAr}
                  </span>
                ))}
              </div>
              <button
                onClick={generateScript}
                className="mx-auto flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-black text-sm hover:from-emerald-400 hover:to-teal-400 transition-all shadow-[0_0_30px_rgba(16,185,129,0.4)] cursor-pointer"
              >
                <Mic className="h-4 w-4" />
                {locale === "ar" ? "🎙 أنشئ البودكاست" : "🎙 Generate Podcast"}
              </button>
            </div>
          )}

          {/* SCRIPTING */}
          {phase === "scripting" && (
            <div className="text-center space-y-4 py-6">
              <Loader2 className="h-10 w-10 text-emerald-500 animate-spin mx-auto" />
              <p className="text-sm font-mono text-emerald-400 animate-pulse">
                {locale === "ar" ? "يكتب الذكاء الاصطناعي السكريبت..." : "AI is writing the script..."}
              </p>
            </div>
          )}

          {/* GENERATING / READY */}
          {(phase === "generating" || phase === "ready") && (
            <>
              {/* Progress bar */}
              {phase === "generating" && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-gray-600">
                    <span>{locale === "ar" ? "توليد الصوت..." : "Generating audio..."}</span>
                    <span>{readyChunks}/{totalChunks}</span>
                  </div>
                  <div className="h-1.5 bg-black/40 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" style={{ width: `${genProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Waveform player */}
              <div className="bg-black/40 border border-emerald-900/30 rounded-2xl p-5 space-y-4">
                {/* Waveform */}
                <div className="flex items-end justify-center gap-0.5 h-12">
                  {bars.map((h, i) => (
                    <div
                      key={i}
                      className="w-1 rounded-full transition-all duration-75"
                      style={{
                        height: `${isPlaying ? h : 4}px`,
                        background: isPlaying
                          ? `hsl(${160 + i * 2}, 80%, 60%)`
                          : "rgba(16,185,129,0.2)"
                      }}
                    />
                  ))}
                </div>

                {/* Current chunk info */}
                {currentChunk >= 0 && chunks[currentChunk] && (
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[10px] font-mono ${
                    SPEAKER_COLORS[chunks[currentChunk].speaker].bg
                  }`}>
                    <div className="h-2 w-2 rounded-full animate-pulse" style={{ background: SPEAKER_COLORS[chunks[currentChunk].speaker].color }} />
                    <span className="font-bold" style={{ color: SPEAKER_COLORS[chunks[currentChunk].speaker].color }}>
                      {locale === "ar"
                        ? SPEAKER_COLORS[chunks[currentChunk].speaker].label_ar
                        : SPEAKER_COLORS[chunks[currentChunk].speaker].label_en}
                    </span>
                    <span className="text-gray-600">— {chunks[currentChunk].label}</span>
                    <span className="ml-auto text-gray-700">{currentChunk + 1}/{chunks.length}</span>
                  </div>
                )}

                {/* Controls */}
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => playChunk(Math.max(0, currentChunk - 1))}
                    disabled={currentChunk <= 0}
                    className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer disabled:opacity-30"
                  >
                    <SkipBack className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={togglePlay}
                    disabled={phase !== "ready" && currentChunk < 0}
                    className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 flex items-center justify-center text-black shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all cursor-pointer disabled:opacity-40"
                  >
                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                  </button>
                  <button
                    onClick={() => playChunk(currentChunk + 1)}
                    disabled={currentChunk >= chunks.length - 1}
                    className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer disabled:opacity-30"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Time */}
                <div className="flex items-center justify-between text-[9px] font-mono text-gray-700">
                  <span>{formatTime(elapsed)}</span>
                  <span>{locale === "ar" ? `${totalChunks} مقطع` : `${totalChunks} segments`}</span>
                </div>
              </div>

              {/* Script */}
              <div className="space-y-2 max-h-52 overflow-y-auto scrollbar-thin">
                {chunks.map((chunk, i) => {
                  const cfg = SPEAKER_COLORS[chunk.speaker];
                  return (
                    <div
                      key={i}
                      onClick={() => chunk.audioUrl && playChunk(i)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        currentChunk === i
                          ? `${cfg.bg} shadow-[0_0_12px_rgba(16,185,129,0.1)]`
                          : "border-white/5 bg-black/20 hover:bg-white/3"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className="h-1.5 w-1.5 rounded-full" style={{ background: cfg.color }} />
                        <span className="text-[8px] font-bold font-mono" style={{ color: cfg.color }}>
                          {locale === "ar" ? cfg.label_ar : cfg.label_en}
                        </span>
                        {chunk.label && <span className="text-[7px] font-mono text-gray-700">— {chunk.label}</span>}
                        <div className="ml-auto">
                          {chunk.status === "generating" && <Loader2 className="h-2.5 w-2.5 text-amber-400 animate-spin" />}
                          {chunk.status === "ready" && <CheckCircle2 className="h-2.5 w-2.5 text-emerald-500" />}
                          {chunk.status === "error" && <AlertCircle className="h-2.5 w-2.5 text-red-500" />}
                        </div>
                      </div>
                      <p className="text-[10px] font-mono text-gray-400 leading-relaxed line-clamp-2">{chunk.text}</p>
                    </div>
                  );
                })}
              </div>

              {/* Download */}
              {phase === "ready" && (
                <div className="flex gap-2">
                  <button
                    onClick={downloadAll}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 text-[11px] font-bold font-mono hover:bg-emerald-500/25 transition-all cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {locale === "ar" ? "تحميل الصوت" : "Download Audio"}
                  </button>
                  <button
                    onClick={generateScript}
                    className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-500 text-[11px] font-mono hover:bg-white/8 hover:text-gray-300 transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
