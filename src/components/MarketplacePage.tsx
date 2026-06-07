import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Store, Star, GitFork, Shield, Search, Filter, Sparkles,
  BookOpen, Zap, Upload, CheckCircle, X, Copy, Hash, Heart, Globe
} from "lucide-react";

export interface MarketplaceConstitution {
  id: number;
  title: string;
  description: string;
  domain: string;
  constitution_hash: string;
  laws: any[];
  author_name: string;
  project_name: string;
  forks_count: number;
  stars_count: number;
  is_featured: boolean;
  locale: string;
  created_at: string;
}

interface MarketplacePageProps {
  locale: "ar" | "en";
  constitution: any;
  projectName: string;
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  onForkConstitution: (c: MarketplaceConstitution) => void;
  onPublishConstitution: () => void;
}

const DOMAINS = ["All", "Marketplace", "SaaS", "Healthcare", "Fintech", "EdTech", "Government", "Gaming", "General"];

const DOMAIN_COLORS: Record<string, string> = {
  Marketplace: "bg-orange-500/15 border-orange-500/30 text-orange-300",
  SaaS:        "bg-blue-500/15 border-blue-500/30 text-blue-300",
  Healthcare:  "bg-green-500/15 border-green-500/30 text-green-300",
  Fintech:     "bg-violet-500/15 border-violet-500/30 text-violet-300",
  EdTech:      "bg-pink-500/15 border-pink-500/30 text-pink-300",
  Government:  "bg-slate-500/15 border-slate-500/30 text-slate-300",
  Gaming:      "bg-red-500/15 border-red-500/30 text-red-300",
  General:     "bg-teal-500/15 border-teal-500/30 text-teal-300",
};

const DOMAIN_ICONS: Record<string, string> = {
  Marketplace: "🛒", SaaS: "☁️", Healthcare: "🏥", Fintech: "💳",
  EdTech: "📚", Government: "🏛️", Gaming: "🎮", General: "⚙️",
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" }
  }),
};

export function MarketplacePage({
  locale, constitution, projectName, addToast, onForkConstitution, onPublishConstitution
}: MarketplacePageProps) {
  const [constitutions, setConstitutions] = useState<MarketplaceConstitution[]>([]);
  const [loading, setLoading]             = useState(true);
  const [selectedDomain, setSelectedDomain] = useState("All");
  const [searchQuery, setSearchQuery]     = useState("");
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishing, setPublishing]       = useState(false);
  const [publishAuthor, setPublishAuthor] = useState("");
  const [publishDesc, setPublishDesc]     = useState("");
  const [publishDomain, setPublishDomain] = useState("General");
  const [starredIds, setStarredIds]       = useState<Set<number>>(new Set());
  const [forkedId, setForkedId]           = useState<number | null>(null);

  const ar = locale === "ar";

  const fetchConstitutions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedDomain !== "All") params.set("domain", selectedDomain);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      const res  = await fetch(`/api/marketplace?${params.toString()}`);
      const data = await res.json();
      setConstitutions(data.constitutions || []);
    } catch { setConstitutions([]); }
    finally  { setLoading(false); }
  }, [selectedDomain, searchQuery]);

  useEffect(() => { fetchConstitutions(); }, [fetchConstitutions]);

  const handleStar = async (c: MarketplaceConstitution) => {
    const wasStarred = starredIds.has(c.id);
    try {
      await fetch(`/api/marketplace/star/${c.id}`, { method: "POST" });
      setStarredIds(prev => { const s = new Set(prev); wasStarred ? s.delete(c.id) : s.add(c.id); return s; });
      setConstitutions(prev => prev.map(mc =>
        mc.id === c.id ? { ...mc, stars_count: wasStarred ? mc.stars_count - 1 : mc.stars_count + 1 } : mc
      ));
    } catch { addToast("error", ar ? "فشل تسجيل الإعجاب" : "Failed to star"); }
  };

  const handleFork = async (mc: MarketplaceConstitution) => {
    setForkedId(mc.id);
    try {
      await fetch(`/api/marketplace/fork/${mc.id}`, { method: "POST" });
      setConstitutions(prev => prev.map(c => c.id === mc.id ? { ...c, forks_count: c.forks_count + 1 } : c));
      addToast("success", ar
        ? `✓ تم نسخ "${mc.title}" — جارٍ تحميله في المرحلة 3`
        : `✓ Forked "${mc.title}" — loading at Stage 3`
      );
      setTimeout(() => { onForkConstitution(mc); setForkedId(null); }, 600);
    } catch {
      addToast("error", ar ? "فشل نسخ الدستور" : "Fork failed");
      setForkedId(null);
    }
  };

  const handlePublish = async () => {
    if (!constitution) { addToast("error", ar ? "أكمل خط الأنابيب أولاً" : "Complete the pipeline first"); return; }
    if (!publishAuthor.trim()) { addToast("error", ar ? "أدخل اسم المؤلف" : "Enter author name"); return; }
    setPublishing(true);
    try {
      const res = await fetch("/api/marketplace/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: projectName || (ar ? "دستور سيادي" : "Sovereign Constitution"),
          description: publishDesc || (ar ? "دستور مُولَّد بـ CAEOS" : "Generated by CAEOS"),
          domain: publishDomain,
          constitution,
          author_name: publishAuthor,
          project_name: projectName,
          locale,
        }),
      });
      if (!res.ok) throw new Error();
      addToast("success", ar ? "🎉 تم النشر في المتجر!" : "🎉 Published to marketplace!");
      setShowPublishModal(false);
      setPublishAuthor(""); setPublishDesc("");
      fetchConstitutions();
      onPublishConstitution();
    } catch { addToast("error", ar ? "فشل النشر — حاول مجدداً" : "Publish failed"); }
    finally  { setPublishing(false); }
  };

  const featured = constitutions.filter(c => c.is_featured);
  const regular  = constitutions.filter(c => !c.is_featured);
  const showAll  = selectedDomain !== "All" || !!searchQuery;

  return (
    <div className="min-h-screen pb-24" dir={ar ? "rtl" : "ltr"}>

      {/* ── Sticky header ── */}
      <div className="sticky top-0 z-20 backdrop-blur-xl border-b border-white/5 bg-black/40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Store className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white font-mono">
                {ar ? "متجر الدساتير السيادية" : "Constitutional Marketplace"}
              </h1>
              <p className="text-xs text-emerald-400/70">
                {ar ? "اكتشف · انسخ · شارك الدساتير الهندسية" : "Discover · Fork · Share Engineering Constitutions"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {constitution && (
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => setShowPublishModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold transition-all shadow-lg shadow-emerald-500/20"
              >
                <Upload className="h-4 w-4" />
                {ar ? "نشر دستوري" : "Publish Mine"}
              </motion.button>
            )}
            <span className="text-xs text-white/30 font-mono">{constitutions.length} {ar ? "دستور" : "constitutions"}</span>
          </div>
        </div>

        {/* Search + Domain filter */}
        <div className="max-w-7xl mx-auto px-6 pb-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className={`absolute top-1/2 -translate-y-1/2 ${ar ? "right-3" : "left-3"} h-4 w-4 text-white/30 pointer-events-none`} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={ar ? "ابحث عن دستور..." : "Search constitutions..."}
              className={`w-full bg-white/5 border border-white/10 rounded-xl py-2 ${ar ? "pr-9 pl-4" : "pl-9 pr-4"} text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 transition-all`}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-white/30 shrink-0" />
            {DOMAINS.map(d => (
              <button
                key={d} onClick={() => setSelectedDomain(d)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all whitespace-nowrap ${
                  selectedDomain === d
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                    : "bg-white/5 border-white/10 text-white/50 hover:text-white/80 hover:border-white/20"
                }`}
              >
                {d !== "All" && <span>{DOMAIN_ICONS[d]}</span>}
                {d === "All" ? (ar ? "الكل" : "All") : d}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-8 space-y-10">

        {/* Featured */}
        {!showAll && featured.length > 0 && (
          <section>
            <SectionTitle icon={<Sparkles className="h-5 w-5 text-amber-400" />} label={ar ? "الدساتير المميزة" : "Featured Constitutions"} badge="CURATED" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featured.map((c, i) => (
                <ConstitutionCard key={c.id} c={c} i={i} ar={ar} featured
                  starred={starredIds.has(c.id)} forking={forkedId === c.id}
                  onStar={() => handleStar(c)} onFork={() => handleFork(c)} />
              ))}
            </div>
          </section>
        )}

        {/* Community / Filtered */}
        {(regular.length > 0 || showAll) && (
          <section>
            <SectionTitle
              icon={showAll ? <Filter className="h-5 w-5 text-emerald-400" /> : <Globe className="h-5 w-5 text-emerald-400" />}
              label={showAll
                ? (selectedDomain !== "All" ? `${DOMAIN_ICONS[selectedDomain] || "⚙️"} ${selectedDomain}` : (ar ? "نتائج البحث" : "Search Results"))
                : (ar ? "من المجتمع" : "Community")
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(showAll ? constitutions : regular).map((c, i) => (
                <ConstitutionCard key={c.id} c={c} i={i} ar={ar}
                  starred={starredIds.has(c.id)} forking={forkedId === c.id}
                  onStar={() => handleStar(c)} onFork={() => handleFork(c)} />
              ))}
            </div>
          </section>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 rounded-2xl bg-white/5 border border-white/5 animate-pulse" />)}
          </div>
        )}

        {/* Empty */}
        {!loading && constitutions.length === 0 && (
          <div className="text-center py-20 space-y-4">
            <div className="text-6xl">📜</div>
            <p className="text-white/50 text-lg">{ar ? "لا توجد دساتير في هذا المجال بعد" : "No constitutions found"}</p>
            {constitution && (
              <button onClick={() => setShowPublishModal(true)}
                className="mt-2 px-6 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-sm hover:bg-emerald-600/40 transition-all">
                {ar ? "كن أول من ينشر هنا" : "Be the first to publish"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Publish Modal ── */}
      <AnimatePresence>
        {showPublishModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={e => e.target === e.currentTarget && setShowPublishModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-[#0d1117] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-emerald-600/20 to-teal-600/20 border-b border-white/10 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-emerald-400" />
                  <h3 className="text-lg font-bold text-white">{ar ? "نشر الدستور في المتجر" : "Publish to Marketplace"}</h3>
                </div>
                <button onClick={() => setShowPublishModal(false)} className="text-white/40 hover:text-white/80 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                {constitution && (
                  <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                    <p className="text-xs text-emerald-400 font-mono mb-1">{ar ? "الدستور الجاهز:" : "Ready:"}</p>
                    <p className="text-sm text-white font-bold">{projectName || (ar ? "مشروع" : "Project")}</p>
                    <p className="text-xs text-white/35 font-mono">{constitution.hash}</p>
                    <p className="text-xs text-emerald-400/60">{(constitution.laws || []).length} {ar ? "قوانين" : "laws"}</p>
                  </div>
                )}
                <div>
                  <label className="text-xs text-white/60 mb-1 block">{ar ? "اسم المؤلف *" : "Author Name *"}</label>
                  <input value={publishAuthor} onChange={e => setPublishAuthor(e.target.value)}
                    placeholder={ar ? "م. سليمان بن صقر" : "Arch. John Smith"}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 transition-all" />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">{ar ? "وصف مختصر" : "Short Description"}</label>
                  <textarea value={publishDesc} onChange={e => setPublishDesc(e.target.value)}
                    placeholder={ar ? "وصف الدستور وأهميته..." : "Describe your constitution..."}
                    rows={3} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 transition-all resize-none" />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">{ar ? "المجال" : "Domain"}</label>
                  <select value={publishDomain} onChange={e => setPublishDomain(e.target.value)}
                    className="w-full bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all">
                    {DOMAINS.filter(d => d !== "All").map(d => (
                      <option key={d} value={d} className="bg-[#0d1117]">{DOMAIN_ICONS[d]} {d}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowPublishModal(false)}
                    className="flex-1 px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white/80 text-sm transition-all">
                    {ar ? "إلغاء" : "Cancel"}
                  </button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handlePublish} disabled={publishing || !publishAuthor.trim()}
                    className="flex-1 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-bold disabled:opacity-40 transition-all">
                    {publishing ? (ar ? "جارٍ النشر..." : "Publishing...") : (ar ? "🚀 نشر الآن" : "🚀 Publish Now")}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SectionTitle({ icon, label, badge }: { icon: React.ReactNode; label: string; badge?: string }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      {icon}
      <h2 className="text-lg font-bold text-white font-mono">{label}</h2>
      {badge && (
        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono">
          {badge}
        </span>
      )}
    </div>
  );
}

function ConstitutionCard({ c, i, ar, starred, forking, onStar, onFork, featured = false }: {
  c: MarketplaceConstitution; i: number; ar: boolean;
  starred: boolean; forking: boolean; featured?: boolean;
  onStar: () => void; onFork: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const lawCount   = (c.laws || []).length;
  const domColor   = DOMAIN_COLORS[c.domain] || DOMAIN_COLORS.General;

  return (
    <motion.div variants={cardVariants} custom={i} initial="hidden" animate="visible"
      className={`group relative flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden ${
        featured
          ? "bg-gradient-to-br from-amber-500/5 via-[#0d1117] to-emerald-500/5 border-amber-500/20 hover:border-amber-400/40"
          : "bg-white/[0.03] border-white/8 hover:border-white/15 hover:bg-white/[0.05]"
      }`}
    >
      {featured && (
        <div className={`absolute top-3 ${ar ? "left-3" : "right-3"}`}>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-mono">
            <Sparkles className="h-2.5 w-2.5" /> FEATURED
          </span>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col gap-3">
        {/* Domain badge */}
        <div className={`self-start flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${domColor}`}>
          <span>{DOMAIN_ICONS[c.domain] || "⚙️"}</span>
          <span>{c.domain}</span>
        </div>

        {/* Title */}
        <h3 className={`text-base font-bold text-white leading-tight group-hover:text-emerald-300 transition-colors ${featured ? "pr-20" : ""}`}>
          {c.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-white/50 leading-relaxed line-clamp-2 flex-1">{c.description}</p>

        {/* Law previews */}
        <div className="flex flex-col gap-1.5">
          {(c.laws || []).slice(0, 2).map((law: any, li: number) => (
            <div key={li} className="flex items-center gap-1.5 text-[11px] text-white/35">
              <Shield className="h-2.5 w-2.5 text-emerald-500/50 shrink-0" />
              <span className="truncate">{ar ? (law.titleAr || law.titleEn || "") : (law.titleEn || law.titleAr || "")}</span>
            </div>
          ))}
          {lawCount > 2 && (
            <span className="text-[10px] text-emerald-500/50 font-mono">
              +{lawCount - 2} {ar ? "قوانين أخرى" : "more laws"}
            </span>
          )}
        </div>

        {/* Hash */}
        <div className="flex items-center gap-1.5 mt-auto">
          <Hash className="h-3 w-3 text-white/15" />
          <span className="text-[10px] text-white/20 font-mono truncate flex-1">{c.constitution_hash}</span>
          <button
            onClick={() => { navigator.clipboard.writeText(c.constitution_hash || ""); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            className="text-white/20 hover:text-white/60 transition-colors"
          >
            {copied ? <CheckCircle className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs text-white/35">
          <span className="flex items-center gap-1"><Star className="h-3 w-3" />{c.stars_count}</span>
          <span className="flex items-center gap-1"><GitFork className="h-3 w-3" />{c.forks_count}</span>
          <span className="truncate max-w-[70px]">{c.author_name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onStar}
            className={`p-1.5 rounded-lg transition-all ${starred ? "text-amber-400 bg-amber-500/10" : "text-white/30 hover:text-amber-400 hover:bg-amber-500/5"}`}>
            <Heart className={`h-3.5 w-3.5 ${starred ? "fill-current" : ""}`} />
          </button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={onFork} disabled={forking}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600/80 to-teal-600/80 hover:from-emerald-500 hover:to-teal-500 text-white text-[11px] font-bold transition-all disabled:opacity-50">
            {forking ? <Zap className="h-3 w-3 animate-pulse" /> : <GitFork className="h-3 w-3" />}
            {forking ? (ar ? "جارٍ..." : "...") : (ar ? "ابدأ منه" : "Fork")}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
