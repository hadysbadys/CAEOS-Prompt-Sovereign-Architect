import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X, BarChart3, TrendingUp, Loader2, Globe, Shield, Database, Code, Cpu } from "lucide-react";

interface AnalyticsData {
  totalProjects: number;
  totalConstitutions: number;
  totalAmendments: number;
  totalLeaderboardEntries: number;
  domainDistribution: { domain: string; count: number }[];
  avgScore: number;
  topLaws: { category: string; count: number; avgSeverity: string }[];
  recentActivity: { date: string; count: number }[];
  platformUptime: number;
}

interface AnalyticsDashboardProps {
  locale: "ar" | "en";
  onClose: () => void;
}

function MiniBar({ value, max, color = "emerald" }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-black/40 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full bg-${color}-500 rounded-full`}
        />
      </div>
      <span className={`text-[10px] font-bold text-${color}-400 w-8 text-right`}>{value}</span>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color = "emerald", sub }: {
  icon: any; label: string; value: string | number; color?: string; sub?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-black/20 border border-white/5 rounded-xl p-4 space-y-2"
    >
      <div className={`w-8 h-8 rounded-lg bg-${color}-500/15 border border-${color}-500/20 flex items-center justify-center`}>
        <Icon className={`h-4 w-4 text-${color}-400`} />
      </div>
      <div>
        <div className={`text-xl font-black text-${color}-300`}>{value}</div>
        <div className="text-[10px] text-white/40 font-mono">{label}</div>
        {sub && <div className="text-[9px] text-white/25 mt-0.5">{sub}</div>}
      </div>
    </motion.div>
  );
}

const DOMAIN_AR: Record<string, string> = {
  fintech: "مالي", healthcare: "صحة", ecommerce: "تجاري", saas: "SaaS",
  gaming: "ألعاب", iot: "IoT", other: "أخرى", General: "عام",
};

const CAT_ICONS: Record<string, any> = {
  Architecture: Cpu, Security: Shield, Data: Database,
  Quality: Code, Governance: Globe,
};

export function AnalyticsDashboard({ locale, onClose }: AnalyticsDashboardProps) {
  const ar = locale === "ar";
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/summary")
      .then(r => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const maxDomain = data ? Math.max(...(data.domainDistribution?.map(d => d.count) || [1]), 1) : 1;
  const maxLaw = data ? Math.max(...(data.topLaws?.map(l => l.count) || [1]), 1) : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm" dir={ar ? "rtl" : "ltr"}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-3xl bg-[#0c1220] border border-blue-900/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ maxHeight: "92vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-gradient-to-r from-blue-600/10 to-indigo-600/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border border-blue-500/30 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-blue-400" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">{ar ? "لوحة التحليلات الدستورية" : "Constitutional Analytics"}</h2>
              <p className="text-[10px] text-white/40">{ar ? "إحصاءات المنصة في الوقت الحقيقي" : "Real-time platform statistics"}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 text-blue-400 animate-spin" />
            </div>
          ) : !data ? (
            <div className="text-center text-white/30 py-20">{ar ? "لا بيانات متاحة" : "No data available"}</div>
          ) : (
            <>
              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <StatCard icon={Globe}     label={ar ? "مشروع" : "Projects"}      value={data.totalProjects}          color="emerald" />
                <StatCard icon={Shield}    label={ar ? "دستور" : "Constitutions"}  value={data.totalConstitutions}     color="blue" />
                <StatCard icon={TrendingUp} label={ar ? "ترتيب" : "Rankings"}      value={data.totalLeaderboardEntries} color="amber" />
                <StatCard icon={BarChart3} label={ar ? "متوسط الدرجة" : "Avg Score"} value={data.avgScore || "—"}     color="violet" sub={ar ? "من 100" : "/ 100"} />
              </div>

              {/* Domain Distribution */}
              {data.domainDistribution?.length > 0 && (
                <div className="bg-black/20 border border-white/5 rounded-xl p-5 space-y-3">
                  <h3 className="text-xs font-bold text-white/60 uppercase font-mono">{ar ? "توزيع النطاقات" : "Domain Distribution"}</h3>
                  <div className="space-y-2.5">
                    {data.domainDistribution.map(d => (
                      <div key={d.domain} className="space-y-1">
                        <div className="flex justify-between text-[10px] text-white/40">
                          <span>{ar ? DOMAIN_AR[d.domain] || d.domain : d.domain}</span>
                          <span>{d.count} {ar ? "مشروع" : "projects"}</span>
                        </div>
                        <MiniBar value={d.count} max={maxDomain} color="blue" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Law Categories */}
              {data.topLaws?.length > 0 && (
                <div className="bg-black/20 border border-white/5 rounded-xl p-5 space-y-3">
                  <h3 className="text-xs font-bold text-white/60 uppercase font-mono">{ar ? "أكثر فئات القوانين شيوعاً" : "Most Common Law Categories"}</h3>
                  <div className="space-y-2.5">
                    {data.topLaws.map(law => {
                      const Icon = CAT_ICONS[law.category] || Code;
                      return (
                        <div key={law.category} className="flex items-center gap-3">
                          <Icon className="h-3.5 w-3.5 text-white/30 shrink-0" />
                          <span className="text-[11px] text-white/50 w-20 shrink-0">{law.category}</span>
                          <div className="flex-1">
                            <MiniBar value={law.count} max={maxLaw} color="violet" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Activity Trend (SVG chart) */}
              {data.recentActivity?.length > 0 && (
                <div className="bg-black/20 border border-white/5 rounded-xl p-5 space-y-3">
                  <h3 className="text-xs font-bold text-white/60 uppercase font-mono">{ar ? "نشاط المنصة (7 أيام)" : "Platform Activity (7 days)"}</h3>
                  <div className="relative h-20">
                    <svg width="100%" height="80" viewBox={`0 0 ${data.recentActivity.length * 40} 80`} preserveAspectRatio="none" className="overflow-visible">
                      {(() => {
                        const vals = data.recentActivity.map(r => r.count);
                        const max = Math.max(...vals, 1);
                        const pts = vals.map((v, i) => `${i * 40 + 20},${80 - (v / max) * 60}`).join(" ");
                        return (
                          <>
                            <polyline points={pts} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            {vals.map((v, i) => (
                              <circle key={i} cx={i * 40 + 20} cy={80 - (v / max) * 60} r="3" fill="#3b82f6" />
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                    <div className="flex justify-between text-[9px] text-white/20 mt-1">
                      {data.recentActivity.map((r, i) => (
                        <span key={i}>{new Date(r.date).toLocaleDateString(ar ? "ar" : "en", { month: "short", day: "numeric" })}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {data.totalProjects === 0 && (
                <div className="text-center py-8 space-y-2">
                  <BarChart3 className="h-10 w-10 text-white/10 mx-auto" />
                  <p className="text-sm text-white/30">{ar ? "لا توجد بيانات بعد — أكمل خط الأنابيب لأول مرة" : "No data yet — complete the pipeline to populate analytics"}</p>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
