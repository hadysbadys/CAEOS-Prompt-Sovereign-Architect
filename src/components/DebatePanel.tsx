/**
 * DebatePanel — Multi-Model AI Architecture Debate
 * Two AI personas argue opposing architectural approaches.
 * User picks the winner → choice influences Stage 3 decisions.
 */
import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Swords, ChevronRight, Loader2, ThumbsUp, ThumbsDown, Crown, Zap, Shield, RotateCcw } from "lucide-react";

interface DebaterArg {
  name: string;
  debater: string;
  argumentAr: string;
  proAr: string[];
  conAr: string[];
  color: "emerald" | "violet";
  icon: string;
}
interface DebateResult {
  title: string;
  question: string;
  architectureA: DebaterArg;
  architectureB: DebaterArg;
}

interface Props {
  intent: string;
  recommendations: any[];
  locale: "ar" | "en";
  addToast: (msg: string, type?: "success" | "error" | "info") => void;
  onPickWinner: (winner: "A" | "B", architecture: DebaterArg) => void;
  onClose: () => void;
}

export function DebatePanel({ intent, recommendations, locale, addToast, onPickWinner, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [debate, setDebate] = useState<DebateResult | null>(null);
  const [winner, setWinner] = useState<"A" | "B" | null>(null);
  const [votes, setVotes] = useState({ A: 0, B: 0 });
  const [phase, setPhase] = useState<"ready" | "arguing" | "result">("ready");
  const abortRef = useRef<AbortController | null>(null);

  const ar = locale === "ar";

  async function startDebate() {
    setLoading(true);
    setDebate(null);
    setWinner(null);
    setPhase("arguing");
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/ai/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent, recommendations }),
        signal: abortRef.current.signal,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setDebate({
        ...data,
        architectureA: { ...data.architectureA, color: "emerald", icon: "⚔️" },
        architectureB: { ...data.architectureB, color: "violet", icon: "🛡️" },
      });
      setPhase("result");
    } catch (e: any) {
      if (e.name === "AbortError") return;
      addToast(ar ? "فشل تحميل المناظرة" : "Failed to load debate", "error");
      setPhase("ready");
    } finally {
      setLoading(false);
    }
  }

  function pickWinner(side: "A" | "B") {
    if (!debate) return;
    setWinner(side);
    setVotes(prev => ({ ...prev, [side]: prev[side] + 1 }));
    const arch = side === "A" ? debate.architectureA : debate.architectureB;
    onPickWinner(side, arch);
    addToast(
      ar ? `✅ اخترت ${arch.name} — سيُطبَّق على قرارات المرحلة 3` : `✅ Picked ${arch.name} — applied to Stage 3`,
      "success"
    );
  }

  const totalVotes = votes.A + votes.B;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0d1523] shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0d1523]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30 flex items-center justify-center text-xl">
              ⚔️
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{ar ? "مناظرة المعماريات" : "Architecture Debate"}</h2>
              <p className="text-xs text-white/40">{ar ? "نموذجان من الذكاء الاصطناعي يتجادلان — أنت الحكم" : "Two AI models argue — you decide"}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Ready state */}
          {phase === "ready" && (
            <div className="text-center space-y-6 py-8">
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-8xl"
              >
                ⚔️
              </motion.div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-white">{ar ? "حلبة القرار المعماري" : "Architectural Decision Arena"}</h3>
                <p className="text-white/50 max-w-md mx-auto text-sm">
                  {ar
                    ? "ذكاءان اصطناعيان سيتجادلان حول أفضل معمارية لمشروعك. أنت تحكم على من الفائز."
                    : "Two AI minds will debate the best architecture for your project. You decide the winner."}
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                onClick={startDebate}
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-bold text-lg transition-all shadow-lg shadow-amber-500/25 cursor-pointer flex items-center gap-3 mx-auto"
              >
                <Swords className="h-5 w-5" />
                {ar ? "ابدأ المناظرة" : "Start Debate"}
              </motion.button>
            </div>
          )}

          {/* Loading / Arguing */}
          {phase === "arguing" && (
            <div className="text-center space-y-8 py-12">
              <div className="flex items-center justify-center gap-12">
                <motion.div
                  animate={{ x: [0, 20, 0], rotate: [0, 10, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-6xl"
                >
                  🤖
                </motion.div>
                <motion.div
                  animate={{ scale: [1, 1.4, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="text-4xl"
                >
                  ⚡
                </motion.div>
                <motion.div
                  animate={{ x: [0, -20, 0], rotate: [0, -10, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                  className="text-6xl"
                >
                  🤖
                </motion.div>
              </div>
              <div className="space-y-2">
                <p className="text-white font-semibold">{ar ? "الذكاءان يتجادلان الآن..." : "AI models are debating..."}</p>
                <div className="flex items-center justify-center gap-2 text-white/40 text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {ar ? "يُحلِّلان مشروعك ويصيغان حججهما" : "Analyzing your project and crafting arguments"}
                </div>
              </div>
            </div>
          )}

          {/* Debate result */}
          {phase === "result" && debate && (
            <div className="space-y-6">
              {/* Question */}
              <div className="text-center">
                <p className="text-amber-400 font-bold text-sm uppercase tracking-widest mb-1">{ar ? "موضوع النقاش" : "Debate Topic"}</p>
                <h3 className="text-xl font-bold text-white">{debate.question || (ar ? "ما هي أفضل معمارية لمشروعك؟" : "What is the best architecture for your project?")}</h3>
              </div>

              {/* Arena */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Side A — Emerald */}
                <DebaterCard
                  side="A"
                  arch={debate.architectureA}
                  winner={winner}
                  voteCount={votes.A}
                  totalVotes={totalVotes}
                  ar={ar}
                  onVote={() => !winner && pickWinner("A")}
                />
                {/* VS divider */}
                <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                </div>
                {/* Side B — Violet */}
                <DebaterCard
                  side="B"
                  arch={debate.architectureB}
                  winner={winner}
                  voteCount={votes.B}
                  totalVotes={totalVotes}
                  ar={ar}
                  onVote={() => !winner && pickWinner("B")}
                />
              </div>

              {/* VS badge between them on mobile */}
              <div className="flex items-center justify-center">
                <div className="flex items-center gap-3">
                  {winner ? (
                    <motion.div
                      initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold text-sm"
                    >
                      <Crown className="h-4 w-4" />
                      {ar
                        ? `الفائز: ${winner === "A" ? debate.architectureA.name : debate.architectureB.name}`
                        : `Winner: ${winner === "A" ? debate.architectureA.name : debate.architectureB.name}`}
                    </motion.div>
                  ) : (
                    <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/40 text-sm font-bold">
                      VS
                    </div>
                  )}
                </div>
              </div>

              {/* Restart */}
              {winner && (
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => { setPhase("ready"); setDebate(null); setWinner(null); setVotes({ A: 0, B: 0 }); }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {ar ? "مناظرة أخرى" : "New Debate"}
                  </button>
                  <button
                    onClick={onClose}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-400 text-sm font-bold transition-all cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                    {ar ? "المتابعة للمرحلة 3" : "Continue to Stage 3"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function DebaterCard({ side, arch, winner, voteCount, totalVotes, ar, onVote }: {
  side: "A" | "B";
  arch: DebaterArg;
  winner: "A" | "B" | null;
  voteCount: number;
  totalVotes: number;
  ar: boolean;
  onVote: () => void;
}) {
  const isWinner = winner === side;
  const isLoser = winner !== null && winner !== side;
  const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 50;
  const colorClass = arch.color === "emerald"
    ? { border: "border-emerald-500/40", bg: "bg-emerald-500/10", text: "text-emerald-400", btn: "bg-emerald-500/20 hover:bg-emerald-500/40 border-emerald-500/40 text-emerald-300", bar: "bg-emerald-500" }
    : { border: "border-violet-500/40", bg: "bg-violet-500/10", text: "text-violet-400", btn: "bg-violet-500/20 hover:bg-violet-500/40 border-violet-500/40 text-violet-300", bar: "bg-violet-500" };

  return (
    <motion.div
      animate={isWinner ? { scale: 1.02 } : isLoser ? { opacity: 0.6 } : { scale: 1 }}
      className={`relative rounded-2xl border ${colorClass.border} ${colorClass.bg} p-5 space-y-4 transition-all ${isLoser ? "opacity-60" : ""}`}
    >
      {isWinner && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <div className={`flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-bold ${colorClass.border} ${colorClass.bg} ${colorClass.text}`}>
            <Crown className="h-3 w-3" /> {ar ? "فائز" : "Winner"}
          </div>
        </div>
      )}

      {/* Debater header */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${colorClass.bg} border ${colorClass.border}`}>
          {arch.icon}
        </div>
        <div>
          <p className={`text-xs font-mono uppercase tracking-widest ${colorClass.text}`}>{arch.debater}</p>
          <h4 className="text-base font-bold text-white">{arch.name}</h4>
        </div>
      </div>

      {/* Argument */}
      <p className="text-white/70 text-sm leading-relaxed">{arch.argumentAr}</p>

      {/* Pros */}
      {arch.proAr?.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs font-bold text-white/40 uppercase tracking-widest">{ar ? "المميزات" : "Pros"}</p>
          {arch.proAr.map((pro, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <ThumbsUp className={`h-3.5 w-3.5 mt-0.5 shrink-0 ${colorClass.text}`} />
              <span className="text-white/70">{pro}</span>
            </div>
          ))}
        </div>
      )}

      {/* Cons */}
      {arch.conAr?.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs font-bold text-white/40 uppercase tracking-widest">{ar ? "العيوب" : "Cons"}</p>
          {arch.conAr.map((con, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <ThumbsDown className="h-3.5 w-3.5 mt-0.5 shrink-0 text-white/30 shrink-0" />
              <span className="text-white/50">{con}</span>
            </div>
          ))}
        </div>
      )}

      {/* Vote bar */}
      {totalVotes > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-white/40">
            <span>{voteCount} {ar ? "صوت" : "votes"}</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.8, type: "spring" }}
              className={`h-full rounded-full ${colorClass.bar}`}
            />
          </div>
        </div>
      )}

      {/* Vote button */}
      {!winner && (
        <motion.button
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={onVote}
          className={`w-full py-2.5 rounded-xl border font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${colorClass.btn}`}
        >
          <Zap className="h-4 w-4" />
          {ar ? `اختر ${arch.name}` : `Pick ${arch.name}`}
        </motion.button>
      )}
    </motion.div>
  );
}
