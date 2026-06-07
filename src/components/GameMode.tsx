import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Gamepad2, Trophy, Star, Zap, ChevronRight, RotateCcw, Loader2, CheckCircle, XCircle, Brain, Award } from "lucide-react";

interface GameChallenge {
  id: string;
  scenario: string;
  scenarioAr: string;
  options: { id: string; text: string; textAr: string }[];
  difficulty: "beginner" | "pro" | "expert";
  domain: string;
}

interface GameResult {
  correct: boolean;
  score: number;
  explanation: string;
  explanationAr: string;
  correctOptionId: string;
  tips: string[];
  tipsAr: string[];
}

interface GameModeProps {
  locale: "ar" | "en";
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  onClose: () => void;
}

const DIFFICULTY_LABELS = {
  beginner: { ar: "مبتدئ", en: "Beginner", color: "emerald", icon: "⭐" },
  pro:      { ar: "محترف", en: "Professional", color: "blue", icon: "⭐⭐" },
  expert:   { ar: "خبير", en: "Expert", color: "violet", icon: "⭐⭐⭐" },
};

const DOMAINS = ["FinTech", "SaaS", "Healthcare", "E-Commerce", "IoT", "Gaming"];

export function GameMode({ locale, addToast, onClose }: GameModeProps) {
  const ar = locale === "ar";
  const [difficulty, setDifficulty] = useState<"beginner" | "pro" | "expert">("beginner");
  const [domain, setDomain] = useState("SaaS");
  const [phase, setPhase] = useState<"setup" | "playing" | "result" | "gameover">("setup");
  const [challenge, setChallenge] = useState<GameChallenge | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [round, setRound] = useState(1);
  const [streak, setStreak] = useState(0);
  const [timer, setTimer] = useState(60);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!timerActive) return;
    if (timer <= 0) { evaluateAnswer(selected || "timeout"); return; }
    const t = setTimeout(() => setTimer(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timer, timerActive, selected]);

  const loadChallenge = async () => {
    setLoading(true);
    setSelected(null);
    setResult(null);
    try {
      const resp = await fetch("/api/ai/game-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ difficulty, domain, locale, round }),
      });
      if (!resp.ok) throw new Error();
      const data = await resp.json();
      setChallenge(data);
      setPhase("playing");
      setTimer(difficulty === "beginner" ? 90 : difficulty === "pro" ? 60 : 45);
      setTimerActive(true);
    } catch {
      addToast("error", ar ? "فشل تحميل السيناريو" : "Failed to load scenario");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const evaluateAnswer = async (optId: string) => {
    if (!challenge || result) return;
    setTimerActive(false);
    setSelected(optId);
    setLoading(true);
    try {
      const resp = await fetch("/api/ai/game-evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: challenge.id, selectedOptionId: optId, challenge, locale }),
      });
      if (!resp.ok) throw new Error();
      const data: GameResult = await resp.json();
      setResult(data);
      setPhase("result");
      if (data.correct) {
        const bonus = streak >= 2 ? Math.round(data.score * 0.5) : 0;
        setTotalScore(p => p + data.score + bonus);
        setStreak(p => p + 1);
        addToast("success", ar ? `✅ إجابة صحيحة! +${data.score + bonus} نقطة` : `✅ Correct! +${data.score + bonus} pts`);
      } else {
        setStreak(0);
        addToast("info", ar ? "❌ إجابة خاطئة — راجع الشرح" : "❌ Incorrect — see explanation");
      }
    } catch {
      addToast("error", ar ? "فشل التقييم" : "Evaluation failed");
    } finally {
      setLoading(false);
    }
  };

  const nextRound = () => {
    if (round >= 5) { setPhase("gameover"); return; }
    setRound(p => p + 1);
    setChallenge(null);
    setResult(null);
    setSelected(null);
    loadChallenge();
  };

  const restart = () => {
    setPhase("setup");
    setTotalScore(0);
    setRound(1);
    setStreak(0);
    setChallenge(null);
    setResult(null);
  };

  const timerColor = timer > 30 ? "emerald" : timer > 15 ? "amber" : "red";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" dir={ar ? "rtl" : "ltr"}>
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 24 }}
        className="w-full max-w-2xl bg-[#0c1220] border border-violet-900/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ maxHeight: "92vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-gradient-to-r from-violet-600/10 to-purple-600/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 border border-violet-500/30 flex items-center justify-center">
              <Gamepad2 className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">{ar ? "الوضع التنافسي الدستوري" : "Constitutional Game Mode"}</h2>
              <div className="flex items-center gap-3 text-[10px] text-white/40">
                <span>{ar ? `الجولة ${round}/5` : `Round ${round}/5`}</span>
                <span className="text-violet-400/70 font-bold">{totalScore} {ar ? "نقطة" : "pts"}</span>
                {streak >= 2 && <span className="text-amber-400 font-bold animate-pulse">🔥 ×{streak}</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">

            {/* Setup */}
            {phase === "setup" && (
              <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="text-4xl">🎮</div>
                  <h3 className="text-lg font-black text-white">{ar ? "اختبر حكمتك الهندسية!" : "Test Your Engineering Wisdom!"}</h3>
                  <p className="text-xs text-white/40">{ar ? "سيناريوهات هندسية حقيقية — CAEOS يحكم على قراراتك" : "Real engineering scenarios — CAEOS judges your decisions"}</p>
                </div>

                <div className="space-y-3">
                  <label className="text-xs text-white/40 font-mono uppercase">{ar ? "مستوى الصعوبة" : "Difficulty"}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.entries(DIFFICULTY_LABELS) as any[]).map(([key, val]) => (
                      <button key={key} onClick={() => setDifficulty(key as any)}
                        className={`p-3 rounded-xl border text-center transition-all ${difficulty === key ? `border-${val.color}-500/50 bg-${val.color}-500/10` : "border-white/5 hover:border-white/15"}`}>
                        <div className="text-lg">{val.icon}</div>
                        <div className="text-xs font-bold text-white/70 mt-1">{ar ? val.ar : val.en}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs text-white/40 font-mono uppercase">{ar ? "النطاق" : "Domain"}</label>
                  <div className="flex flex-wrap gap-2">
                    {DOMAINS.map(d => (
                      <button key={d} onClick={() => setDomain(d)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${domain === d ? "border-violet-500/50 bg-violet-500/10 text-violet-300" : "border-white/5 text-white/40 hover:text-white/60"}`}>
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                  onClick={loadChallenge} disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-violet-600/40 to-purple-600/30 hover:from-violet-600/60 hover:to-purple-600/50 border border-violet-500/40 text-violet-200 font-bold text-sm transition-all">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                  {ar ? "ابدأ التحدي!" : "Start Challenge!"}
                </motion.button>
              </motion.div>
            )}

            {/* Playing */}
            {phase === "playing" && challenge && (
              <motion.div key="playing" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
                {/* Timer */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/30">{ar ? `الجولة ${round}` : `Round ${round}`}</span>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full border border-${timerColor}-500/30 bg-${timerColor}-500/10`}>
                    <div className={`w-2 h-2 rounded-full bg-${timerColor}-400 animate-pulse`} />
                    <span className={`text-sm font-black font-mono text-${timerColor}-300`}>{timer}s</span>
                  </div>
                </div>

                {/* Scenario */}
                <div className="bg-black/30 border border-white/8 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="h-4 w-4 text-violet-400 shrink-0" />
                    <span className="text-[10px] text-violet-400/70 font-mono uppercase">{ar ? "السيناريو الهندسي" : "Engineering Scenario"}</span>
                  </div>
                  <p className="text-sm text-white/80 leading-relaxed">{ar ? challenge.scenarioAr : challenge.scenario}</p>
                </div>

                {/* Options */}
                <div className="space-y-2">
                  <span className="text-[10px] text-white/30 font-mono">{ar ? "اختر القرار الأمثل:" : "Choose the best decision:"}</span>
                  {challenge.options.map((opt, i) => (
                    <motion.button key={opt.id} whileHover={{ scale: 1.005 }} whileTap={{ scale: 0.995 }}
                      onClick={() => !selected && evaluateAnswer(opt.id)}
                      disabled={!!selected || loading}
                      className={`w-full text-start p-4 rounded-xl border transition-all ${
                        selected === opt.id
                          ? "border-violet-500/50 bg-violet-500/15 text-white"
                          : "border-white/8 hover:border-white/20 text-white/70 hover:text-white bg-white/[0.02]"
                      } disabled:cursor-not-allowed`}>
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-black text-white/50 shrink-0 mt-0.5">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="text-sm">{ar ? opt.textAr : opt.text}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
                {loading && <div className="flex justify-center"><Loader2 className="h-5 w-5 text-violet-400 animate-spin" /></div>}
              </motion.div>
            )}

            {/* Result */}
            {phase === "result" && result && challenge && (
              <motion.div key="result" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="space-y-5">
                {/* Verdict */}
                <div className={`flex items-center gap-4 p-5 rounded-xl border ${result.correct ? "border-emerald-900/40 bg-emerald-500/10" : "border-red-900/40 bg-red-500/10"}`}>
                  {result.correct
                    ? <CheckCircle className="h-8 w-8 text-emerald-400 shrink-0" />
                    : <XCircle className="h-8 w-8 text-red-400 shrink-0" />}
                  <div>
                    <div className={`text-sm font-black ${result.correct ? "text-emerald-300" : "text-red-300"}`}>
                      {result.correct ? (ar ? "قرار صحيح!" : "Correct Decision!") : (ar ? "قرار خاطئ" : "Incorrect Decision")}
                    </div>
                    <div className="text-xs text-white/50">
                      {result.correct ? `+${result.score} ${ar ? "نقطة" : "pts"}` : (ar ? "راجع الشرح أدناه" : "See explanation below")}
                      {result.correct && streak >= 2 && <span className="text-amber-400 ms-2">🔥 {ar ? "سلسلة صحيحة!" : "Streak!"}</span>}
                    </div>
                  </div>
                </div>

                {/* Explanation */}
                <div className="bg-black/30 border border-white/8 rounded-xl p-4 space-y-2">
                  <span className="text-[10px] text-white/30 font-mono uppercase">{ar ? "الشرح الدستوري" : "Constitutional Explanation"}</span>
                  <p className="text-sm text-white/70 leading-relaxed">{ar ? result.explanationAr : result.explanation}</p>
                </div>

                {/* Tips */}
                {result.tipsAr?.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-white/30 font-mono uppercase">{ar ? "نصائح معمارية" : "Architectural Tips"}</span>
                    {(ar ? result.tipsAr : result.tips).map((tip, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-white/50">
                        <Star className="h-3 w-3 text-amber-400 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  {round < 5 ? (
                    <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                      onClick={nextRound}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600/40 to-purple-600/30 border border-violet-500/30 text-violet-200 font-bold text-sm transition-all">
                      <ChevronRight className="h-4 w-4" />
                      {ar ? `الجولة ${round + 1}` : `Round ${round + 1}`}
                    </motion.button>
                  ) : (
                    <motion.button whileHover={{ scale: 1.01 }} onClick={() => setPhase("gameover")}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-amber-600/40 to-yellow-600/30 border border-amber-500/30 text-amber-200 font-bold text-sm">
                      <Trophy className="h-4 w-4" />
                      {ar ? "اعرض النتيجة النهائية" : "View Final Score"}
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Game Over */}
            {phase === "gameover" && (
              <motion.div key="gameover" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6 py-4">
                <div className="text-5xl">
                  {totalScore >= 400 ? "🏆" : totalScore >= 250 ? "🥈" : totalScore >= 100 ? "🥉" : "💪"}
                </div>
                <div>
                  <div className="text-3xl font-black text-white mb-1">{totalScore}</div>
                  <div className="text-sm text-white/40">{ar ? "نقطة إجمالية" : "total points"}</div>
                </div>
                <div className="flex justify-center gap-4">
                  <div className="text-center">
                    <div className="text-xl font-black text-violet-400">{Math.round((totalScore / 500) * 100)}%</div>
                    <div className="text-[10px] text-white/30">{ar ? "الدقة" : "accuracy"}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-black text-amber-400">{streak}</div>
                    <div className="text-[10px] text-white/30">{ar ? "أطول سلسلة" : "best streak"}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={restart} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-white/50 text-sm hover:border-white/20 transition-all">
                    <RotateCcw className="h-4 w-4" />
                    {ar ? "العب مجدداً" : "Play Again"}
                  </button>
                  <button onClick={onClose} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600/40 to-purple-600/30 border border-violet-500/30 text-violet-200 font-bold text-sm">
                    <Award className="h-4 w-4" />
                    {ar ? "العودة" : "Return"}
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
