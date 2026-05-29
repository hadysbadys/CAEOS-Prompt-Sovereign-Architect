import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, Loader2, FileText, Settings, ChevronDown, ChevronUp, Check } from "lucide-react";

interface SovereignVoiceNarratorProps {
  textAr: string;
  textEn: string;
  stageTitle: string;
  locale: "ar" | "en";
  settings: any;
  updateSettings: (s: any) => void;
}

interface Storyteller {
  id: string;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  pitch: number;
  rate: number;
  type: 'cinematic' | 'pro' | 'dramatic' | 'natural' | 'base';
  gender: 'male' | 'female';
}

const STORYTELLERS: Storyteller[] = [
  // Cinematic & Majestic / أصوات سينمائية فخمة
  {
    id: "majid",
    nameAr: "ماجد",
    nameEn: "Majid",
    categoryAr: "سينمائي وفخم",
    categoryEn: "Cinematic & Majestic",
    descriptionAr: "صوت رخيم، فخم، مشوق وهادئ - الأفضل للروايات والتحليلات العميقة",
    descriptionEn: "Deep, rich, majestic storyteller - ideal for complex architectures",
    pitch: 0.9,
    rate: 0.9,
    type: "cinematic",
    gender: "male"
  },
  {
    id: "omran",
    nameAr: "عمران",
    nameEn: "Omran",
    categoryAr: "سينمائي وفخم",
    categoryEn: "Cinematic & Majestic",
    descriptionAr: "صوت خشن، فخم، وعميق جداً للمواقف الفنية والقرارات المصيرية",
    descriptionEn: "Gravelly, grand, and extremely deep signature voice",
    pitch: 0.75,
    rate: 0.85,
    type: "cinematic",
    gender: "male"
  },
  {
    id: "jaber",
    nameAr: "جابر",
    nameEn: "Jaber",
    categoryAr: "سينمائي وفخم",
    categoryEn: "Cinematic & Majestic",
    descriptionAr: "نبرة قوية، حادة ومشوقة للسرد الهندسي المعماري الدقيق",
    descriptionEn: "Strong, crisp, and high-impact theatrical structural style",
    pitch: 0.9,
    rate: 0.9,
    type: "cinematic",
    gender: "male"
  },
  {
    id: "sultan",
    nameAr: "سلطان",
    nameEn: "Sultan",
    categoryAr: "سينمائي وفخم",
    categoryEn: "Cinematic & Majestic",
    descriptionAr: "نبرة ملكية فخمة وهادئة جداً تعكس الحوكمة والأمن السيادي المعزز",
    descriptionEn: "Royal, secure, and authoritative low-pace signature",
    pitch: 0.8,
    rate: 0.85,
    type: "cinematic",
    gender: "male"
  },
  // Professional / رواة محترفون
  {
    id: "hassan",
    nameAr: "حسن",
    nameEn: "Hassan",
    categoryAr: "راوٍ محترف",
    categoryEn: "Professional",
    descriptionAr: "صوت رخيم بلمسة خشنة ممتعة تشبه المعلقين العلميين والتقنيين",
    descriptionEn: "Warm, textured storyteller voice suitable for tech deep-dives",
    pitch: 0.92,
    rate: 0.95,
    type: "pro",
    gender: "male"
  },
  {
    id: "nidal",
    nameAr: "نضال",
    nameEn: "Nidal",
    categoryAr: "راوٍ محترف",
    categoryEn: "Professional",
    descriptionAr: "صوت رخيم للغاية وفخم - نبرة احترافية رصينة ومخارج حروف واضحة جداً",
    descriptionEn: "Ultra-premium professional voice with exceptional clarity",
    pitch: 0.85,
    rate: 0.95,
    type: "pro",
    gender: "male"
  },
  {
    id: "hisham",
    nameAr: "هشام",
    nameEn: "Hisham",
    categoryAr: "راوٍ محترف",
    categoryEn: "Professional",
    descriptionAr: "سرد جذاب بنبرة هادئة ورسمية مثالية للتقديم الفني السلس",
    descriptionEn: "Engaging and steady presentation speaker contour",
    pitch: 0.95,
    rate: 1.0,
    type: "pro",
    gender: "male"
  },
  {
    id: "basma",
    nameAr: "بسمة",
    nameEn: "Basma",
    categoryAr: "راوية محترفة",
    categoryEn: "Professional",
    descriptionAr: "نبرة وثائقية أنيقة، واضحة ومخارج حروف دقيقة جداً ومريحة للأذن",
    descriptionEn: "Elegant documentary female voice with crisp phrasing",
    pitch: 1.15,
    rate: 1.0,
    type: "pro",
    gender: "female"
  },
  // Dramatic / دراما وتشويق
  {
    id: "fares",
    nameAr: "فارس",
    nameEn: "Fares",
    categoryAr: "دراما وتشويق",
    categoryEn: "Dramatic",
    descriptionAr: "صوت حماسي وقوي يعبر عن كسر قيود البنية والتحرر ومكافحة التخريب",
    descriptionEn: "Energetic, bold voice expressing defense and active testing",
    pitch: 1.0,
    rate: 1.0,
    type: "dramatic",
    gender: "male"
  },
  // Natural & Calm / طبيعي وهادئ
  {
    id: "layan",
    nameAr: "ليان",
    nameEn: "Layan",
    categoryAr: "طبيعي وهادئ",
    categoryEn: "Natural & Calm",
    descriptionAr: "سرد تفاعلي ممتع، بطيء وسلس ومريح لأذن العميل ومقدمي الخدمات",
    descriptionEn: "Friendly, interactive female guidance voice tone",
    pitch: 1.2,
    rate: 1.05,
    type: "natural",
    gender: "female"
  },
  {
    id: "noor",
    nameAr: "نور",
    nameEn: "Noor",
    categoryAr: "طبيعي وهادئ",
    categoryEn: "Natural & Calm",
    descriptionAr: "نبرة دافئة عذبة وهادئة ممتازة للمناقشة وتوليد الأفكار التقنية الطويلة",
    descriptionEn: "Warm, gentle and calm conversational profile",
    pitch: 1.08,
    rate: 1.0,
    type: "natural",
    gender: "female"
  },
  {
    id: "samer",
    nameAr: "سامر",
    nameEn: "Samer",
    categoryAr: "طبيعي وهادئ",
    categoryEn: "Natural & Calm",
    descriptionAr: "صوت ودي وهادئ يعطي شعوراً بالمرافقة التقنية الموثوقة",
    descriptionEn: "Companion style friendly, reliable feedback model",
    pitch: 1.0,
    rate: 1.0,
    type: "natural",
    gender: "male"
  },
  // Base / الأصوات الأساسية
  {
    id: "charon",
    nameAr: "تشارون (أساسي)",
    nameEn: "Charon (Base)",
    categoryAr: "أصوات أساسية",
    categoryEn: "Base Voices",
    descriptionAr: "صوت عميق ومستقر وثنائي الاتجاه",
    descriptionEn: "Deep and steady synthesized core response",
    pitch: 0.75,
    rate: 0.95,
    type: "base",
    gender: "male"
  },
  {
    id: "fenrir",
    nameAr: "فينرير (أساسي)",
    nameEn: "Fenrir (Base)",
    categoryAr: "أصوات أساسية",
    categoryEn: "Base Voices",
    descriptionAr: "نبرة قوية وحادة وهجومية",
    descriptionEn: "Strong, commanding base voice model",
    pitch: 0.85,
    rate: 1.0,
    type: "base",
    gender: "male"
  },
  {
    id: "kore",
    nameAr: "كوري (أساسي)",
    nameEn: "Kore (Base)",
    categoryAr: "أصوات أساسية",
    categoryEn: "Base Voices",
    descriptionAr: "صوت ناعم، ملطف ومهندس لخطوات هادئة مريحة",
    descriptionEn: "Soothing, soft synthesized sound style",
    pitch: 1.1,
    rate: 1.0,
    type: "base",
    gender: "female"
  },
  {
    id: "aoede",
    nameAr: "آويدي (أساسي)",
    nameEn: "Aoede (Base)",
    categoryAr: "أصوات أساسية",
    categoryEn: "Base Voices",
    descriptionAr: "صوت نبيل وواضح لدرجات الحوكمة المقروءة",
    descriptionEn: "Noble and clear presentation output text",
    pitch: 1.05,
    rate: 1.0,
    type: "base",
    gender: "female"
  },
  {
    id: "puck",
    nameAr: "باك (أساسي)",
    nameEn: "Puck (Base)",
    categoryAr: "أصوات أساسية",
    categoryEn: "Base Voices",
    descriptionAr: "نبرة سريعة وحيوية ومرحة للاستعراض السريع",
    descriptionEn: "Fast, energetic and playful synthesized tone",
    pitch: 1.25,
    rate: 1.15,
    type: "base",
    gender: "male"
  },
  {
    id: "zephyr",
    nameAr: "زيفير (أساسي)",
    nameEn: "Zephyr (Base)",
    categoryAr: "أصوات أساسية",
    categoryEn: "Base Voices",
    descriptionAr: "نبرة عصرية، مشرقة وسهلة الاستماع",
    descriptionEn: "Modern, bright and light synthesized profile",
    pitch: 1.0,
    rate: 1.05,
    type: "base",
    gender: "male"
  }
];

export const SovereignVoiceNarrator: React.FC<SovereignVoiceNarratorProps> = ({
  textAr,
  textEn,
  stageTitle,
  locale,
  settings,
  updateSettings
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [rate, setRate] = useState(1.0); // User speed multiplier
  const [progress, setProgress] = useState(0); 
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [storytellerOpen, setStorytellerOpen] = useState(false);
  const [currentWordIdx, setCurrentWordIdx] = useState<number>(-1);
  const [isSupported, setIsSupported] = useState(true);
  
  // Custom Storyteller choice
  const [selectedStorytellerId, setSelectedStorytellerId] = useState<string>(() => {
    return localStorage.getItem("caeos_selected_storyteller") || "majid";
  });
  
  // Autoplay choice
  const [autoPlay, setAutoPlay] = useState<boolean>(() => {
    const saved = localStorage.getItem("caeos_narrator_autoplay");
    return saved !== "false"; // Default to true if not found
  });

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const rawText = locale === "ar" ? textAr : textEn;
  const words = rawText.split(/\s+/).filter(Boolean);
  
  const currentStoryteller = STORYTELLERS.find(s => s.id === selectedStorytellerId) || STORYTELLERS[0];

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setIsSupported(false);
    }
    return () => {
      stopPlayback();
    };
  }, []);

  // Handle Autoplay and stop playback when text/stage shifts
  useEffect(() => {
    stopPlayback();
    
    // Auto-play trigger if enabled and have valid text
    if (autoPlay && rawText) {
      const timer = setTimeout(() => {
        handlePlay(rawText);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [textAr, textEn, locale]);

  const stopPlayback = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setProgress(0);
    setCurrentWordIdx(-1);
  };

  const handlePlayBrowser = (speechText: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis || !speechText) return;

    window.speechSynthesis.cancel();
    const voiceCleanText = speechText.replace(/\[[^\]]+\]/g, "");

    const utterance = new SpeechSynthesisUtterance(voiceCleanText);
    utterance.lang = locale === "ar" ? "ar-EG" : "en-US";
    
    utterance.pitch = currentStoryteller.pitch;
    utterance.rate = rate * currentStoryteller.rate;

    const voices = window.speechSynthesis.getVoices();
    if (locale === "ar") {
      const genderPreferred = currentStoryteller.gender === "female" ? "female" : "male";
      let matchedVoice = null;
      const arVoices = voices.filter(v => v.lang.startsWith("ar"));
      
      if (genderPreferred === "female") {
        matchedVoice = arVoices.find(v => v.name.toLowerCase().includes("hoda") || v.name.toLowerCase().includes("laila") || v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("siri"));
      } else {
        matchedVoice = arVoices.find(v => v.name.toLowerCase().includes("maged") || v.name.toLowerCase().includes("naeem") || v.name.toLowerCase().includes("tarik") || v.name.toLowerCase().includes("male"));
      }
      
      if (!matchedVoice && arVoices.length > 0) {
        matchedVoice = arVoices[0];
      }
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    } else {
      const genderPreferred = currentStoryteller.gender === "female" ? "female" : "male";
      let matchedVoice = null;
      const enVoices = voices.filter(v => v.lang.startsWith("en"));
      if (genderPreferred === "female") {
        matchedVoice = enVoices.find(v => v.name.toLowerCase().includes("zira") || v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("siri") || v.name.toLowerCase().includes("samantha"));
      } else {
        matchedVoice = enVoices.find(v => v.name.toLowerCase().includes("david") || v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("mark"));
      }
      if (!matchedVoice && enVoices.length > 0) {
        matchedVoice = enVoices[0];
      }
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }

    utterance.onend = () => {
      stopPlayback();
    };
    utterance.onerror = () => {
      stopPlayback();
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);

    let curIndex = 0;
    const baseWpm = 135; 
    const speedFactor = rate * currentStoryteller.rate;
    const intervalMs = (60 * 1000) / (baseWpm * speedFactor); 

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (curIndex < words.length) {
        setCurrentWordIdx(curIndex);
        setProgress(Math.round(((curIndex + 1) / words.length) * 100));
        curIndex++;
      } else {
        stopPlayback();
      }
    }, intervalMs);
  };

  const playPremiumTTS = async (speechText: string) => {
    setIsLoadingAudio(true);
    try {
      const provider = settings?.ttsProvider || "auto";
      // Only send non-sensitive voice config — API keys are managed server-side
      const config = {
        googleVoice: settings?.googleVoice,
        elevenVoiceId: settings?.elevenLabsVoiceId,
        dashscopeVoice: settings?.dashscopeVoice
      };

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: speechText,
          provider: provider,
          config: config,
          locale: locale
        })
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      if (!data.audioContent) {
        throw new Error("No audio payload returned from servers");
      }

      // Log which provider was actually used (may differ from requested if cascading occurred)
      if (data.usedProvider && data.usedProvider !== (settings?.ttsProvider || "auto")) {
        console.info(`[TTS] Cascaded to fallback provider: ${data.usedProvider} (primary exhausted)`);
      }

      // Play synthesized base64 MP3 block
      const audioUrl = `data:audio/mp3;base64,${data.audioContent}`;
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;

      audio.onended = () => {
        setIsPlaying(false);
        setProgress(100);
        setCurrentWordIdx(-1);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };

      audio.onplay = () => {
        setIsPlaying(true);
        let curIndex = 0;
        const speedVal = rate * currentStoryteller.rate;
        const intervalMs = (words.length > 0) ? (350 / speedVal) : 300; 

        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
          if (curIndex < words.length) {
            setCurrentWordIdx(curIndex);
            setProgress(Math.round(((curIndex + 1) / words.length) * 100));
            curIndex++;
          } else {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
          }
        }, intervalMs);
      };

      audio.play();
    } catch (e: any) {
      console.warn("Premium cloud engine failed, gracefully falling back to offline core speech:", e);
      handlePlayBrowser(speechText);
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const handlePlay = (speechText: string) => {
    const isPremium = settings?.ttsProvider && settings.ttsProvider !== "browser";
    if (isPremium) {
      playPremiumTTS(speechText);
    } else {
      handlePlayBrowser(speechText);
    }
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      handlePlay(rawText);
    }
  };

  const handleReset = () => {
    stopPlayback();
  };

  const selectStoryteller = (id: string) => {
    setSelectedStorytellerId(id);
    localStorage.setItem("caeos_selected_storyteller", id);
    stopPlayback();
  };

  const toggleAutoPlay = (checked: boolean) => {
    setAutoPlay(checked);
    localStorage.setItem("caeos_narrator_autoplay", String(checked));
  };

  const categories = [
    { key: "cinematic", labelAr: "أصوات سينمائية فخمة", labelEn: "Cinematic & Majestic" },
    { key: "pro", labelAr: "رواة محترفون", labelEn: "Professional Narrators" },
    { key: "dramatic", labelAr: "دراما وتشويق", labelEn: "Dramatic Style" },
    { key: "natural", labelAr: "طبيعي وهادئ", labelEn: "Natural & Calm" },
    { key: "base", labelAr: "الأصوات الأساسية", labelEn: "Base Voices" }
  ];

  const providerLabelMap: Record<string, string> = {
    browser: locale === "ar" ? "نظام المتصفح المدمج (مجاني ومحلي)" : "Local Browser Synth (Free)",
    auto: locale === "ar" ? "ذكي تلقائي: Google → ElevenLabs → DashScope" : "Smart Auto: Google → ElevenLabs → DashScope",
    google: "Google Cloud TTS (Neural2 Arabic)",
    elevenlabs: "ElevenLabs AI Premium (Daniel)",
    dashscope: "Aliyun DashScope (CosyVoice)"
  };

  return (
    <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-4 md:p-5 shadow-lg relative overflow-hidden w-full" id={`narrator_console_${stageTitle.replace(/\s+/g, '_')}`}>
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500/20 via-emerald-400 to-transparent" />
      
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Narrator Meta info panel */}
        <div className="flex items-start gap-3 text-start">
          <div className="h-10 w-10 rounded-lg bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            {isLoadingAudio ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Volume2 className={`h-5 w-5 ${isPlaying ? 'animate-[bounce_1s_infinite]' : ''}`} />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">
                {locale === "ar" ? "التعليق المساعد السيادي" : "Sovereign AI Voice"}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-[pulse_1.5s_infinite]"></span>
            </div>
            <h4 className="text-white text-xs font-semibold mt-0.5">
              {locale === "ar" ? `ملخص الأداء الصوتي: ${stageTitle}` : `Voice presentation: ${stageTitle}`}
            </h4>
            <div className="flex items-center gap-1.5 flex-wrap mt-1">
              <span className="text-[10px] text-gray-500 font-mono">
                {locale === "ar" 
                  ? `الراوي: ${currentStoryteller.nameAr} | المحرك: ${providerLabelMap[settings?.ttsProvider || "browser"]}` 
                  : `Speaker: ${currentStoryteller.nameEn} | Engine: ${providerLabelMap[settings?.ttsProvider || "browser"]}`}
              </span>
              <span className="text-[#10b981] bg-emerald-900/20 border border-emerald-800/35 px-1.5 py-0.5 rounded text-[8px] font-mono">
                {locale === "ar" ? "لهجة مصرية دارجة طبيعية" : "Egyptian Colloquial Pro"}
              </span>
            </div>
          </div>
        </div>

        {/* Console triggers settings */}
        <div className="flex items-center gap-3 self-end lg:self-auto flex-wrap">
          <label className="flex items-center gap-2 text-[10px] font-mono text-gray-400 hover:text-white cursor-pointer select-none bg-black/30 border border-emerald-950/40 p-1.5 rounded-lg">
            <input
              type="checkbox"
              checked={autoPlay}
              onChange={(e) => toggleAutoPlay(e.target.checked)}
              className="rounded border-emerald-900 bg-[#050810] text-emerald-500 focus:ring-emerald-500/40 h-3.5 w-3.5"
            />
            <span>{locale === "ar" ? "تشغيل تلقائي" : "Auto-Play"}</span>
          </label>

          <div className="flex items-center gap-1 bg-[#050810] border border-emerald-950/80 rounded-lg p-1">
            {[0.8, 1.0, 1.2].map(speed => (
              <button
                key={speed}
                onClick={() => {
                  setRate(speed);
                  if (isPlaying) {
                    stopPlayback();
                    setTimeout(() => handlePlay(rawText), 150);
                  }
                }}
                className={`text-[9px] font-mono px-2 py-1 rounded transition-all cursor-pointer ${
                  rate === speed ? 'bg-emerald-500 text-black font-bold' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          <button
            onClick={() => setStorytellerOpen(!storytellerOpen)}
            className={`h-9 px-3 rounded-lg text-xs font-mono border transition-all flex items-center gap-1.5 cursor-pointer ${
              storytellerOpen 
                ? 'bg-[#10b981]/15 border-emerald-500/50 text-white font-bold' 
                : 'bg-[#050810] border-emerald-950/80 text-gray-400 hover:text-gray-200'
            }`}
          >
            <Settings className="h-3.5 w-3.5 text-emerald-500" />
            <span>{locale === "ar" ? "اختر الراوي" : "Select Storyteller"}</span>
            {storytellerOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePlayPause}
              disabled={isLoadingAudio}
              className={`h-9 px-4 rounded-lg flex items-center justify-center gap-2 text-xs font-mono font-bold transition-all active:scale-95 cursor-pointer ${
                isPlaying 
                  ? 'bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/20' 
                  : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
              }`}
            >
              {isLoadingAudio ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{locale === "ar" ? "جاري التوليد..." : "Rendering..."}</span>
                </>
              ) : (
                <>
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                  <span>{isPlaying ? (locale === "ar" ? "إيقاف" : "Pause") : (locale === "ar" ? "تشغيل" : "Play")}</span>
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              disabled={progress === 0 && !isPlaying}
              className="h-9 w-9 bg-[#050810] border border-emerald-950/80 hover:bg-emerald-950/20 text-gray-400 hover:text-white rounded-lg flex items-center justify-center disabled:opacity-40 transition-all cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => setTranscriptOpen(!transcriptOpen)}
              className={`h-9 px-3 rounded-lg text-xs font-mono border transition-all flex items-center gap-1.5 cursor-pointer ${
                transcriptOpen ? 'bg-[#0b1222] border-emerald-500/30 text-emerald-400' : 'bg-[#050810] border-emerald-950/80 text-gray-500 hover:text-gray-300'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{locale === "ar" ? "النص" : "Script"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Storyteller Select Drawer */}
      {storytellerOpen && (
        <div className="mt-4 bg-[#040812] border border-emerald-950 rounded-lg p-3 md:p-4 space-y-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-center justify-between border-b border-emerald-950/60 pb-2">
            <h5 className="text-[11px] font-mono tracking-wider text-emerald-400 font-bold uppercase">
              {locale === "ar" ? "اختيار طبقة الصوت ونبرة المتحدث" : "Select Storyteller Voice Profile"}
            </h5>
            <span className="text-[9px] text-gray-500 font-mono">
              {locale === "ar" ? "يدعم لهجة طبيعية وعميقة" : "Optimized for natural narration flow"}
            </span>
          </div>

          <div className="space-y-4 max-h-64 overflow-y-auto scrollbar-thin">
            {categories.map(cat => {
              const matches = STORYTELLERS.filter(s => s.type === cat.key);
              if (matches.length === 0) return null;
              
              return (
                <div key={cat.key} className="space-y-2">
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest block border-l border-emerald-500/40 pl-1.5 ml-1 text-start">
                    {locale === "ar" ? cat.labelAr : cat.labelEn}
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {matches.map(storyteller => {
                      const isSelected = selectedStorytellerId === storyteller.id;
                      return (
                        <button
                          key={storyteller.id}
                          onClick={() => selectStoryteller(storyteller.id)}
                          className={`p-2.5 rounded-lg border text-right transition-all cursor-pointer flex flex-col justify-between h-auto gap-1 relative overflow-hidden ${
                            isSelected 
                              ? 'bg-emerald-950/30 border-emerald-500 text-white shadow-[0_0_8px_rgba(16,185,129,0.1)]' 
                              : 'bg-black/30 border-emerald-950/60 hover:border-emerald-950 hover:bg-black/50 text-gray-400'
                          }`}
                        >
                          {isSelected && (
                            <span className="absolute top-1 left-1 h-4 w-4 rounded-full bg-emerald-500 text-black flex items-center justify-center">
                              <Check className="h-2.5 w-2.5 stroke-[3px]" />
                            </span>
                          )}
                          <div className={`text-xs font-bold leading-none ${isSelected ? 'text-emerald-400' : 'text-gray-200'}`}>
                            {locale === "ar" ? storyteller.nameAr : storyteller.nameEn}
                            <span className="text-[9px] font-mono opacity-60 ml-1.5 font-normal">
                              ({storyteller.rate}x, {storyteller.pitch}p)
                            </span>
                          </div>
                          <p className="text-[9px] text-gray-400 leading-normal line-clamp-2 mt-1">
                            {locale === "ar" ? storyteller.descriptionAr : storyteller.descriptionEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Progress Soundwaves tracking bar */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 h-5 w-16 shrink-0 justify-center">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <span
                key={i}
                className={`w-0.5 rounded-full bg-emerald-500 transition-all duration-150 ${isPlaying ? 'animate-[pulse_0.4s_infinite_alternate]' : 'h-1'}`}
                style={{
                  height: isPlaying ? `${Math.sin(i * 1.5) * 12 + 14}px` : "4px",
                  animationDelay: `${i * 0.08}s`
                }}
              />
            ))}
          </div>

          <div className="flex-1 h-1.5 bg-[#050810] rounded-full overflow-hidden border border-emerald-950/30">
            <div 
              className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[9px] font-mono text-gray-500 w-8 text-right shrink-0">
            {progress}%
          </span>
        </div>
      </div>

      {/* Script reader box */}
      {transcriptOpen && (
        <div className="mt-4 bg-[#040812] border border-emerald-950/60 rounded-lg p-3 text-[11px] leading-relaxed max-h-24 overflow-y-auto font-sans scrollbar-thin select-none relative">
          <p className="text-gray-300 text-justify tracking-wide px-1">
            {words.map((word, wIdx) => {
              const isHighlight = currentWordIdx === wIdx;
              const isExpression = word.startsWith("[") && word.endsWith("]");
              
              if (isExpression) {
                return (
                  <span key={wIdx} className="text-amber-400 font-mono font-semibold text-[10px] mx-1">
                    {word}{" "}
                  </span>
                );
              }

              return (
                <span 
                  key={wIdx} 
                  className={`inline-block rounded px-0.5 mx-0.5 transition-all duration-150 ${
                    isHighlight ? "bg-emerald-500 text-black font-bold scale-105" : "text-gray-300"
                  }`}
                >
                  {word}{" "}
                </span>
              );
            })}
          </p>
        </div>
      )}
    </div>
  );
};
