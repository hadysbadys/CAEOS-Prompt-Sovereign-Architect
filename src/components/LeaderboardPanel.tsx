import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trophy, Star, TrendingUp, Globe, Filter, Medal, Crown, Award, Loader2 } from "lucide-react";

interface LeaderboardEntry {
  id: number;
  rank: number;
  projectName: string;
  domain: string;
  score: number;
  lawCount: number;
  publishedAt: string;
  constitutionHash: string;
}

interface LeaderboardPanelProps {
  locale: "ar" | "en";
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  onClose: () => void;
  constitution?: any;
  projectName?: string;
}

const DOMAIN_LABELS: Record<string, { ar: string; en: string; color: string }> = {
  all:       { ar: "الكل", en: "All", color: "white" },
  fintech:   { ar: "مالي", en: "FinTech", color: "emerald" },
  healthcare:{ ar: "صحة", en: "Healthcare", color: "blue" },
  ecommerce: { ar: "تجاري", en: "E-Commerce", color: "violet" },
  saas:      { ar: "SaaS", en: "SaaS", color: "amber" },
  gaming:    { ar: "ألعاب", en: "Gaming", color: "pink" },
  iot:       { ar: "IoT", en: "IoT", color: "teal" },
  other:     { ar: "أخرى", en: "Other", color: "slate" },
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="h-5 w-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-300" />;
  if (rank === 3) return <Award className="h-5 w-5 text-amber-600" />;
  return <span className="text-sm font-black text-white/30 font-mono w-5 text-center">#{rank}</span>;
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 90 ? "emerald" : score >= 75 ? "blue" : score >= 60 ? "amber" : "red";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-black/40 rounded-full overflow-hidden">
        <div className={`h-full bg-${color}-500 rounded-full`} style={{ width: `${score}%` }} />
      </div>
      <span className={`text-xs font-black text-${color}-400`}>{score}</span>
    </div>
  );
}

export function LeaderboardPanel({ locale, addToast, onClose, constitution, projectName }: LeaderboardPanelProps) {
  const ar = locale === "ar";
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [domain, setDomain] = useState("all");
  const [submitting, setSubmitting] = useState(false);
  const [myRank, setMyRank] = useState<number | null>(null);

  const fetchLeaderboard = async (d = domain) => {
    setLoading(true);
    try {
      const resp = await fetch(`/api/leaderboard?domain=${d}&limit=20`);
      const data = await resp.json();
      setEntries(data.entries || []);
      setMyRank(data.myRank || null);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLeaderboard(); }, []);

  const changeDomain = (d: string) => {
    setDomain(d);
    fetchLeaderboard(d);
  };

  const submitScore = async () => {
    if (!constitution) return addToast("warn", ar ? "أكمل خط الأنابيب أولاً" : "Complete the pipeline first");
    setSubmitting(true);
    try {
      const resp = await fetch("/api/leaderboard/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName: projectName || "CAEOS Project",
          constitution,
          domain: "other",
          locale,
        }),
      });
      if (!resp.ok) throw new Error();
      const data = await resp.json();
      addToast("success", ar ? `🏆 تم النشر! ترتيبك #${data.rank}` : `🏆 Published! Your rank: #${data.rank}`);
      await fetchLeaderboard();
    } catch {
      addToast("error", ar ? "فشل النشر" : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" dir={ar ? "rtl" : "ltr"}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl bg-[#0c1220] border border-yellow-900/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ maxHeight: "90vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-gradient-to-r from-yellow-600/10 to-amber-600/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-yellow-500/20 to-amber-600/20 border border-yellow-500/30 flex items-center justify-center">
              <Trophy className="h-4 w-4 text-yellow-400" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">{ar ? "الترتيب العالمي الدستوري" : "Constitutional Leaderboard"}</h2>
              <p className="text-[10px] text-white/40">
                {ar ? `${entries.length} مشروع منشور` : `${entries.length} published projects`}
                {myRank && <span className="text-yellow-400/70 ms-2">{ar ? `• ترتيبك #${myRank}` : `• Your rank: #${myRank}`}</span>}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Domain Filter */}
        <div className="px-6 py-3 border-b border-white/5 shrink-0">
          <div className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
            {Object.entries(DOMAIN_LABELS).map(([key, { ar: arLabel, en: enLabel }]) => (
              <button
                key={key}
                onClick={() => changeDomain(key)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                  domain === key
                    ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                    : "text-white/30 border-white/5 hover:text-white/50"
                }`}
              >
                {ar ? arLabel : enLabel}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 text-yellow-400 animate-spin" />
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Trophy className="h-10 w-10 text-white/10" />
              <p className="text-sm text-white/30">{ar ? "لا توجد مشاريع بعد — كن الأول!" : "No projects yet — be the first!"}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`flex items-center gap-4 p-3.5 rounded-xl border transition-all ${
                    entry.rank <= 3
                      ? "border-yellow-900/40 bg-yellow-500/5"
                      : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="w-8 flex items-center justify-center shrink-0">
                    <RankBadge rank={entry.rank} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white truncate">{entry.projectName}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-white/30 font-mono shrink-0">
                        {ar ? DOMAIN_LABELS[entry.domain]?.ar : DOMAIN_LABELS[entry.domain]?.en || entry.domain}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] text-white/30">{entry.lawCount} {ar ? "قانون" : "laws"}</span>
                      <span className="text-[10px] text-white/20 font-mono">{entry.constitutionHash?.slice(0, 8)}</span>
                    </div>
                  </div>
                  <ScoreBar score={entry.score} />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer - Submit */}
        {constitution && (
          <div className="px-6 py-4 border-t border-white/5 shrink-0">
            <motion.button
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              onClick={submitScore}
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-600/30 to-amber-600/20 hover:from-yellow-600/50 hover:to-amber-600/40 border border-yellow-500/30 text-yellow-200 font-bold text-sm transition-all disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
              {ar ? "انشر مشروعي في الترتيب العالمي" : "Publish My Project to Global Leaderboard"}
            </motion.button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
