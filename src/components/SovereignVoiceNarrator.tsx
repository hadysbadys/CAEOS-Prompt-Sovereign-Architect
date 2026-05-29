import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, Loader2, Settings, ChevronDown, ChevronUp, Check, Mic } from "lucide-react";

interface SovereignVoiceNarratorProps {
  textAr: string;
  textEn: string;
  stageTitle: string;
  locale: "ar" | "en";
  settings: any;
  updateSettings: (s: any) => void;
}

// ─── GEMINI VOX VOICES ─────────────────────────────────────────────────────────
interface GeminiVoice {
  id: string;
  nameAr: string;
  nameEn: string;
  gender: "male" | "female";
  descriptionAr: string;
  descriptionEn: string;
}

const GEMINI_VOICES: GeminiVoice[] = [
  { id: "Charon",    nameAr: "شارون",     nameEn: "Charon",    gender: "male",   descriptionAr: "صوت عميق وثقيل — الأفضل للسرد العربي",       descriptionEn: "Deep, rich — best for Arabic narration" },
  { id: "Fenrir",    nameAr: "فينرير",    nameEn: "Fenrir",    gender: "male",   descriptionAr: "قوي وحاد — مناسب للإعلانات والقرارات",         descriptionEn: "Strong, commanding — great for announcements" },
  { id: "Orus",      nameAr: "أوروس",     nameEn: "Orus",      gender: "male",   descriptionAr: "رصين ومحترف — نبرة تقنية واضحة",              descriptionEn: "Steady, professional — clear technical tone" },
  { id: "Puck",      nameAr: "باك",       nameEn: "Puck",      gender: "male",   descriptionAr: "حيوي وسريع — مناسب للعروض السريعة",           descriptionEn: "Energetic, fast — good for quick presentations" },
  { id: "Achird",    nameAr: "أكيرد",     nameEn: "Achird",    gender: "male",   descriptionAr: "دافئ ومريح للأذن",                             descriptionEn: "Warm, easy to listen to" },
  { id: "Algieba",   nameAr: "الجيبا",    nameEn: "Algieba",   gender: "male",   descriptionAr: "ناعم ومتزن — للشرح الطويل",                   descriptionEn: "Smooth, balanced — for long explanations" },
  { id: "Rasalghul", nameAr: "رأس الغول", nameEn: "Rasalghul", gender: "male",   descriptionAr: "حازم وواثق — للإلقاء الرسمي",                 descriptionEn: "Firm, confident — for formal delivery" },
  { id: "Sulafat",   nameAr: "سلافات",    nameEn: "Sulafat",   gender: "male",   descriptionAr: "خفيف وطبيعي — للأسلوب المحكي",               descriptionEn: "Light, natural — for conversational style" },
  { id: "Aoede",     nameAr: "أويدي",     nameEn: "Aoede",     gender: "female", descriptionAr: "ناعمة وواضحة — للسرد الأنثوي الاحترافي",     descriptionEn: "Smooth, clear — professional female narration" },
  { id: "Kore",      nameAr: "كوري",      nameEn: "Kore",      gender: "female", descriptionAr: "هادئة ومطمئنة — لهجة ودودة",                  descriptionEn: "Calm, reassuring — friendly tone" },
  { id: "Zephyr",    nameAr: "زيفير",     nameEn: "Zephyr",    gender: "female", descriptionAr: "عصرية ومشرقة — أسلوب حديث",                  descriptionEn: "Modern, bright — contemporary style" },
  { id: "Gacrux",    nameAr: "جاكروكس",   nameEn: "Gacrux",   gender: "female", descriptionAr: "مميزة وجذابة — للعروض المهمة",                descriptionEn: "Distinctive, engaging — for important presentations" },
  { id: "Leda",      nameAr: "ليدا",      nameEn: "Leda",      gender: "female", descriptionAr: "رقيقة ومعبرة — للأداء الصوتي العاطفي",       descriptionEn: "Delicate, expressive — for emotive narration" },
  { id: "Schedar",   nameAr: "شيدار",     nameEn: "Schedar",   gender: "female", descriptionAr: "رسمية وموثوقة — للتقارير الرسمية",           descriptionEn: "Formal, trustworthy — for official reports" },
];

// ─── ELEVENLABS VOICES ─────────────────────────────────────────────────────────
interface ElevenLabsVoice {
  id: string;
  nameAr: string;
  nameEn: string;
  voiceId: string;
  gender: "male" | "female";
  descriptionAr: string;
  descriptionEn: string;
}

const ELEVENLABS_VOICES: ElevenLabsVoice[] = [
  { id: "adam",    nameAr: "آدم",    nameEn: "Adam",    voiceId: "pNInz6obpgDQGcFmaJgB", gender: "male",   descriptionAr: "صوت متعدد اللغات — الأكثر طبيعية للعربية", descriptionEn: "Multilingual — most natural for Arabic" },
  { id: "charlie", nameAr: "تشارلي", nameEn: "Charlie", voiceId: "IKne3meq5aSn9XLyUdCD", gender: "male",   descriptionAr: "طبيعي وودي — مناسب للأسلوب المحادثاتي",   descriptionEn: "Natural, friendly — conversational style" },
  { id: "callum",  nameAr: "كالوم",  nameEn: "Callum",  voiceId: "N2lVS1w4EtoT3dr4eOWO", gender: "male",   descriptionAr: "عميق وموثوق — للإلقاء الاحترافي",          descriptionEn: "Deep, authoritative — professional delivery" },
  { id: "liam",    nameAr: "ليام",   nameEn: "Liam",    voiceId: "TX3LPaxmHKxFdv7VOQHJ", gender: "male",   descriptionAr: "خفيف وواضح — للمحتوى التقني",              descriptionEn: "Light, clear — for technical content" },
  { id: "sarah",   nameAr: "سارة",   nameEn: "Sarah",   voiceId: "EXAVITQu4vr4xnSDxMaL", gender: "female", descriptionAr: "ناعمة واحترافية — للسرد الأنثوي",          descriptionEn: "Soft, professional — female narration" },
  { id: "aria",    nameAr: "آريا",   nameEn: "Aria",    voiceId: "9BWtsMINqrJLrRacOk9x",  gender: "female", descriptionAr: "حيوية وجذابة — للعروض التفاعلية",          descriptionEn: "Lively, engaging — interactive presentations" },
];

type TTSEngine = "gemini" | "elevenlabs" | "google" | "auto";

const ENGINE_LABELS: Record<TTSEngine, { ar: string; en: string; color: string }> = {
  gemini:     { ar: "Gemini Vox",   en: "Gemini Vox",   color: "text-blue-400" },
  elevenlabs: { ar: "ElevenLabs",   en: "ElevenLabs",   color: "text-purple-400" },
  google:     { ar: "Google TTS",   en: "Google TTS",   color: "text-emerald-400" },
  auto:       { ar: "تلقائي",       en: "Auto",          color: "text-amber-400" },
};

export const SovereignVoiceNarrator: React.FC<SovereignVoiceNarratorProps> = ({
  textAr,
  textEn,
  stageTitle,
  locale,
  settings,
  updateSettings
}) => {
  const [isPlaying, setIsPlaying]         = useState(false);
  const [isLoading, setIsLoading]         = useState(false);
  const [progress, setProgress]           = useState(0);
  const [settingsOpen, setSettingsOpen]   = useState(false);
  const [ttsError, setTtsError]           = useState<string | null>(null);
  const [usedProvider, setUsedProvider]   = useState<string | null>(null);

  // Engine selection — default to gemini
  const [engine, setEngine] = useState<TTSEngine>(() => {
    return (localStorage.getItem("caeos_tts_engine") as TTSEngine) || "gemini";
  });

  // Gemini voice selection
  const [geminiVoice, setGeminiVoice] = useState<string>(() => {
    return localStorage.getItem("caeos_gemini_voice") || "Charon";
  });

  // ElevenLabs voice selection
  const [elevenVoice, setElevenVoice] = useState<string>(() => {
    return localStorage.getItem("caeos_eleven_voice") || "adam";
  });

  // Autoplay
  const [autoPlay, setAutoPlay] = useState<boolean>(() => {
    return localStorage.getItem("caeos_narrator_autoplay") !== "false";
  });

  const audioRef  = useRef<HTMLAudioElement | null>(null);
  const timerRef  = useRef<NodeJS.Timeout | null>(null);

  const rawText = locale === "ar" ? textAr : textEn;

  // Autoplay when text changes
  useEffect(() => {
    stopPlayback();
    if (autoPlay && rawText) {
      const t = setTimeout(() => play(), 800);
      return () => clearTimeout(t);
    }
  }, [textAr, textEn, locale]);

  useEffect(() => () => stopPlayback(), []);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setProgress(0);
  };

  const play = async () => {
    if (!rawText) return;
    setTtsError(null);
    setIsLoading(true);
    setUsedProvider(null);

    // Build voice config based on selected engine
    const config: Record<string, string> = {};
    if (engine === "gemini") config.geminiVoice = geminiVoice;
    if (engine === "elevenlabs") {
      const v = ELEVENLABS_VOICES.find(v => v.id === elevenVoice);
      if (v) config.elevenVoiceId = v.voiceId;
    }

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: rawText, provider: engine, config, locale })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      if (!data.audioContent) throw new Error("No audio returned");

      setUsedProvider(data.usedProvider || engine);

      // Detect audio type: Gemini returns WAV, others MP3
      const mime = data.mimeType || (data.usedProvider === "gemini" ? "audio/wav" : "audio/mp3");
      const audioUrl = `data:${mime};base64,${data.audioContent}`;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onplay = () => {
        setIsPlaying(true);
        let elapsed = 0;
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
          if (audio.duration && audio.currentTime !== undefined) {
            setProgress(Math.round((audio.currentTime / audio.duration) * 100));
          } else {
            elapsed += 150;
            const estimated = rawText.length * 60;
            setProgress(Math.min(99, Math.round((elapsed / estimated) * 100)));
          }
        }, 150);
      };

      audio.onended = () => {
        setIsPlaying(false);
        setProgress(100);
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
      };

      audio.onerror = () => {
        setTtsError(locale === "ar" ? "خطأ في تشغيل الصوت" : "Audio playback error");
        setIsPlaying(false);
      };

      audio.play();
    } catch (e: any) {
      setTtsError(e.message || (locale === "ar" ? "فشل محرك الصوت" : "TTS engine failed"));
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      play();
    }
  };

  const selectEngine = (e: TTSEngine) => {
    setEngine(e);
    localStorage.setItem("caeos_tts_engine", e);
    stopPlayback();
  };

  const selectGeminiVoice = (v: string) => {
    setGeminiVoice(v);
    localStorage.setItem("caeos_gemini_voice", v);
    stopPlayback();
  };

  const selectElevenVoice = (v: string) => {
    setElevenVoice(v);
    localStorage.setItem("caeos_eleven_voice", v);
    stopPlayback();
  };

  const currentEngine = ENGINE_LABELS[engine] || ENGINE_LABELS.auto;
  const geminiVoiceLabel = GEMINI_VOICES.find(v => v.id === geminiVoice)?.nameAr || geminiVoice;
  const elevenVoiceLabel = ELEVENLABS_VOICES.find(v => v.id === elevenVoice)?.nameAr || elevenVoice;

  return (
    <div className="bg-[#070e1c] border border-emerald-950/50 rounded-2xl shadow-xl overflow-hidden w-full">
      {/* Top accent line */}
      <div className="h-[2px] bg-gradient-to-r from-emerald-500/0 via-emerald-400 to-emerald-500/0" />

      <div className="p-4 md:p-5">
        {/* ── Main Row: icon + info + controls ── */}
        <div className="flex items-center gap-4">
          {/* Animated icon */}
          <div className={`relative shrink-0 h-12 w-12 rounded-xl flex items-center justify-center
            ${isPlaying
              ? "bg-emerald-500/10 border border-emerald-500/40 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
              : "bg-emerald-500/5 border border-emerald-900/60"
            }`}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 text-emerald-400 animate-spin" />
            ) : isPlaying ? (
              <div className="flex items-end gap-0.5 h-5">
                {[1,2,3,4,5].map(i => (
                  <span key={i} className="w-[3px] rounded-full bg-emerald-400"
                    style={{
                      height: `${Math.abs(Math.sin(i * 0.9)) * 14 + 6}px`,
                      animation: `pulse ${0.3 + i * 0.07}s ease-in-out infinite alternate`
                    }}
                  />
                ))}
              </div>
            ) : (
              <Volume2 className="h-5 w-5 text-emerald-600" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest">
                {locale === "ar" ? "الراوي السيادي" : "Sovereign Narrator"}
              </span>
              {usedProvider && (
                <span className="text-[9px] font-mono bg-emerald-900/30 border border-emerald-800/40 text-emerald-300 px-1.5 py-0.5 rounded">
                  {usedProvider}
                </span>
              )}
            </div>
            <p className="text-white text-xs font-semibold truncate mt-0.5">{stageTitle}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={`text-[10px] font-mono font-bold ${currentEngine.color}`}>
                {locale === "ar" ? currentEngine.ar : currentEngine.en}
              </span>
              <span className="text-[10px] text-gray-500 font-mono">
                {engine === "gemini" ? `· ${geminiVoiceLabel}` : engine === "elevenlabs" ? `· ${elevenVoiceLabel}` : ""}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Auto-play toggle */}
            <label className="flex items-center gap-1.5 cursor-pointer select-none group">
              <div
                onClick={() => {
                  const next = !autoPlay;
                  setAutoPlay(next);
                  localStorage.setItem("caeos_narrator_autoplay", String(next));
                }}
                className={`relative h-5 w-9 rounded-full transition-all cursor-pointer ${autoPlay ? "bg-emerald-500" : "bg-gray-700"}`}
              >
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${autoPlay ? "left-[18px]" : "left-0.5"}`} />
              </div>
              <span className="text-[9px] font-mono text-gray-500 group-hover:text-gray-300 transition-colors hidden sm:block">
                {locale === "ar" ? "تلقائي" : "Auto"}
              </span>
            </label>

            {/* Settings button */}
            <button
              onClick={() => setSettingsOpen(o => !o)}
              className={`h-9 w-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                settingsOpen
                  ? "bg-emerald-900/30 border-emerald-500/50 text-emerald-400"
                  : "bg-[#050810] border-emerald-950/70 text-gray-500 hover:text-gray-300 hover:border-emerald-900"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
            </button>

            {/* Reset */}
            <button
              onClick={stopPlayback}
              disabled={!isPlaying && progress === 0}
              className="h-9 w-9 bg-[#050810] border border-emerald-950/70 hover:bg-emerald-950/20 text-gray-500 hover:text-white rounded-lg flex items-center justify-center disabled:opacity-30 transition-all cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {/* PLAY / PAUSE — الزر الرئيسي البارز */}
            <button
              onClick={handlePlayPause}
              disabled={isLoading || !rawText}
              className={`h-11 px-6 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-50 shadow-lg ${
                isPlaying
                  ? "bg-red-500/15 border border-red-500/40 text-red-400 hover:bg-red-500/25"
                  : "bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.35)]"
              }`}
            >
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /><span>{locale === "ar" ? "يُولَّد..." : "Rendering..."}</span></>
              ) : isPlaying ? (
                <><Pause className="h-4 w-4" /><span>{locale === "ar" ? "إيقاف" : "Pause"}</span></>
              ) : (
                <><Play className="h-4 w-4 fill-current" /><span>{locale === "ar" ? "استمع" : "Play"}</span></>
              )}
            </button>
          </div>
        </div>

        {/* Progress bar */}
        {(isPlaying || progress > 0) && (
          <div className="mt-4 flex items-center gap-3">
            <div className="flex items-end gap-0.5 h-4 w-12 shrink-0">
              {[1,2,3,4,5,6].map(i => (
                <span key={i} className={`w-[2px] rounded-full transition-all duration-150 ${isPlaying ? "bg-emerald-500" : "bg-emerald-800"}`}
                  style={{ height: isPlaying ? `${Math.abs(Math.sin(i * 1.3 + Date.now()/500)) * 10 + 4}px` : "4px" }}
                />
              ))}
            </div>
            <div className="flex-1 h-1.5 bg-[#0a1020] rounded-full overflow-hidden border border-emerald-950/40">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[9px] font-mono text-gray-500 w-8 text-right shrink-0">{progress}%</span>
          </div>
        )}

        {/* Error banner */}
        {ttsError && (
          <div className="mt-3 flex items-start gap-2 bg-red-950/40 border border-red-500/25 rounded-lg px-3 py-2 text-[10px] font-mono text-red-300">
            <span className="shrink-0">⚠</span>
            <span className="flex-1 leading-relaxed">{ttsError}</span>
            <button onClick={() => setTtsError(null)} className="text-red-400/60 hover:text-red-300 cursor-pointer shrink-0">✕</button>
          </div>
        )}

        {/* ── Settings Panel ── */}
        {settingsOpen && (
          <div className="mt-4 bg-[#040810] border border-emerald-950/60 rounded-xl p-4 space-y-5 animate-[fadeIn_0.2s_ease-out]">

            {/* Engine selector */}
            <div>
              <p className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest mb-2">
                {locale === "ar" ? "محرك الصوت" : "TTS Engine"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["gemini", "elevenlabs", "google", "auto"] as TTSEngine[]).map(e => (
                  <button
                    key={e}
                    onClick={() => selectEngine(e)}
                    className={`p-2.5 rounded-lg border text-center text-xs font-mono font-bold transition-all cursor-pointer ${
                      engine === e
                        ? "bg-emerald-950/40 border-emerald-500 text-emerald-400"
                        : "bg-black/30 border-emerald-950/50 text-gray-400 hover:border-emerald-900 hover:text-gray-200"
                    }`}
                  >
                    <div className={ENGINE_LABELS[e].color}>{ENGINE_LABELS[e].en}</div>
                    {e === "gemini" && <div className="text-[8px] text-gray-500 mt-0.5">أطبيعي</div>}
                    {e === "elevenlabs" && <div className="text-[8px] text-gray-500 mt-0.5">عالي الجودة</div>}
                    {e === "google" && <div className="text-[8px] text-gray-500 mt-0.5">Neural2</div>}
                    {e === "auto" && <div className="text-[8px] text-gray-500 mt-0.5">تلقائي</div>}
                  </button>
                ))}
              </div>
            </div>

            {/* Gemini voices — shown only when gemini or auto */}
            {(engine === "gemini" || engine === "auto") && (
              <div>
                <p className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-widest mb-2">
                  {locale === "ar" ? "صوت Gemini Vox" : "Gemini Voice"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto scrollbar-thin pr-1">
                  {/* Male */}
                  <div className="col-span-full text-[9px] font-mono text-gray-600 uppercase tracking-widest border-b border-emerald-950/40 pb-1 mb-1">
                    {locale === "ar" ? "أصوات ذكورية" : "Male Voices"}
                  </div>
                  {GEMINI_VOICES.filter(v => v.gender === "male").map(v => (
                    <button key={v.id} onClick={() => selectGeminiVoice(v.id)}
                      className={`p-2.5 rounded-lg border text-start text-xs transition-all cursor-pointer flex flex-col gap-0.5 ${
                        geminiVoice === v.id
                          ? "bg-blue-950/30 border-blue-500 text-white"
                          : "bg-black/30 border-emerald-950/50 text-gray-400 hover:border-blue-900 hover:text-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px]">{locale === "ar" ? v.nameAr : v.nameEn}</span>
                        {geminiVoice === v.id && <Check className="h-3 w-3 text-blue-400 shrink-0" />}
                      </div>
                      <span className="text-[9px] text-gray-500 leading-snug">{locale === "ar" ? v.descriptionAr : v.descriptionEn}</span>
                    </button>
                  ))}
                  {/* Female */}
                  <div className="col-span-full text-[9px] font-mono text-gray-600 uppercase tracking-widest border-b border-emerald-950/40 pb-1 mt-2 mb-1">
                    {locale === "ar" ? "أصوات أنثوية" : "Female Voices"}
                  </div>
                  {GEMINI_VOICES.filter(v => v.gender === "female").map(v => (
                    <button key={v.id} onClick={() => selectGeminiVoice(v.id)}
                      className={`p-2.5 rounded-lg border text-start text-xs transition-all cursor-pointer flex flex-col gap-0.5 ${
                        geminiVoice === v.id
                          ? "bg-blue-950/30 border-blue-500 text-white"
                          : "bg-black/30 border-emerald-950/50 text-gray-400 hover:border-blue-900 hover:text-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px]">{locale === "ar" ? v.nameAr : v.nameEn}</span>
                        {geminiVoice === v.id && <Check className="h-3 w-3 text-blue-400 shrink-0" />}
                      </div>
                      <span className="text-[9px] text-gray-500 leading-snug">{locale === "ar" ? v.descriptionAr : v.descriptionEn}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ElevenLabs voices — shown only when elevenlabs */}
            {engine === "elevenlabs" && (
              <div>
                <p className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-widest mb-2">
                  {locale === "ar" ? "صوت ElevenLabs" : "ElevenLabs Voice"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ELEVENLABS_VOICES.map(v => (
                    <button key={v.id} onClick={() => selectElevenVoice(v.id)}
                      className={`p-2.5 rounded-lg border text-start text-xs transition-all cursor-pointer flex flex-col gap-0.5 ${
                        elevenVoice === v.id
                          ? "bg-purple-950/30 border-purple-500 text-white"
                          : "bg-black/30 border-emerald-950/50 text-gray-400 hover:border-purple-900 hover:text-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px]">{locale === "ar" ? v.nameAr : v.nameEn}</span>
                        {elevenVoice === v.id && <Check className="h-3 w-3 text-purple-400 shrink-0" />}
                      </div>
                      <span className="text-[9px] text-gray-500 leading-snug">{locale === "ar" ? v.descriptionAr : v.descriptionEn}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Google info */}
            {engine === "google" && (
              <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-lg p-3 text-[10px] text-emerald-300 font-mono">
                {locale === "ar"
                  ? "Google Neural2 Arabic — صوت ar-XA-Neural2-B (ذكر عربي طبيعي)"
                  : "Google Neural2 Arabic — ar-XA-Neural2-B voice (natural Arabic male)"}
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
};
