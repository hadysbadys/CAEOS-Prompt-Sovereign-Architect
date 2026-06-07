import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, Users, Target, ChevronDown, ChevronRight, Zap, Flag, CheckCircle2, Circle, AlertCircle } from "lucide-react";

interface RoadmapTask {
  title: string;
  titleAr: string;
  hours: number;
  team: string;
  teamAr: string;
  priority: "must" | "should" | "could";
}

interface RoadmapSprint {
  number: number;
  title: string;
  titleAr: string;
  durationWeeks: number;
  deliverable: string;
  deliverableAr: string;
  tasks: RoadmapTask[];
  isMVP?: boolean;
}

interface RoadmapData {
  sprints: RoadmapSprint[];
  totalWeeks: number;
  mvpSprintCount: number;
  summaryAr: string;
  summaryEn: string;
  teamComposition?: string[];
  teamCompositionAr?: string[];
}

interface SovereignRoadmapProps {
  roadmap: RoadmapData;
  locale: "ar" | "en";
  projectName?: string;
}

const PRIORITY_CONFIG = {
  must: { label: "Must", labelAr: "إلزامي", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30" },
  should: { label: "Should", labelAr: "مهم", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
  could: { label: "Could", labelAr: "اختياري", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" },
};

const SPRINT_PALETTE = [
  { border: "border-emerald-500/30", text: "text-emerald-400", bg: "bg-emerald-500/5", dot: "bg-emerald-400" },
  { border: "border-cyan-500/30",    text: "text-cyan-400",    bg: "bg-cyan-500/5",    dot: "bg-cyan-400" },
  { border: "border-purple-500/30",  text: "text-purple-400",  bg: "bg-purple-500/5",  dot: "bg-purple-400" },
  { border: "border-amber-500/30",   text: "text-amber-400",   bg: "bg-amber-500/5",   dot: "bg-amber-400" },
  { border: "border-rose-500/30",    text: "text-rose-400",    bg: "bg-rose-500/5",    dot: "bg-rose-400" },
  { border: "border-teal-500/30",    text: "text-teal-400",    bg: "bg-teal-500/5",    dot: "bg-teal-400" },
];

export function SovereignRoadmap({ roadmap, locale, projectName }: SovereignRoadmapProps) {
  const [expandedSprints, setExpandedSprints] = useState<Set<number>>(new Set([0]));
  const [viewMode, setViewMode] = useState<"cards" | "timeline">("cards");

  const toggleSprint = (idx: number) => {
    setExpandedSprints(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const totalHours = (roadmap.sprints || []).reduce((sum, s) =>
    sum + (s.tasks || []).reduce((ts, t) => ts + (t.hours || 0), 0), 0
  );

  const ar = locale === "ar";

  return (
    <div className="space-y-6" dir={ar ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest block">
            {ar ? "خريطة الطريق التنفيذية · AI Generated" : "Sovereign Sprint Roadmap · AI Generated"}
          </span>
          <h3 className="text-xl font-bold text-white mt-0.5">
            {ar ? "خطة التطوير الزمنية" : "Development Sprint Plan"}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("cards")}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
              viewMode === "cards"
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                : "bg-transparent border-gray-700 text-gray-500 hover:text-gray-300"
            }`}
          >
            {ar ? "بطاقات" : "Cards"}
          </button>
          <button
            onClick={() => setViewMode("timeline")}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
              viewMode === "timeline"
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                : "bg-transparent border-gray-700 text-gray-500 hover:text-gray-300"
            }`}
          >
            {ar ? "جدول زمني" : "Timeline"}
          </button>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: <Calendar className="h-4 w-4" />, label: ar ? "إجمالي الأسابيع" : "Total Weeks", value: roadmap.totalWeeks, color: "text-emerald-400" },
          { icon: <Zap className="h-4 w-4" />, label: ar ? "سرعات البرمجة" : "Total Sprints", value: roadmap.sprints?.length || 0, color: "text-cyan-400" },
          { icon: <Clock className="h-4 w-4" />, label: ar ? "إجمالي الساعات" : "Total Hours", value: `${totalHours}h`, color: "text-purple-400" },
          { icon: <Flag className="h-4 w-4" />, label: ar ? "MVP عند Sprint" : "MVP at Sprint", value: `#${roadmap.mvpSprintCount}`, color: "text-amber-400" },
        ].map((stat, i) => (
          <div key={i} className="p-3 rounded-xl border border-gray-800 bg-gray-900/40 text-center space-y-1">
            <div className={`flex justify-center ${stat.color}`}>{stat.icon}</div>
            <div className={`text-lg font-black font-mono ${stat.color}`}>{stat.value}</div>
            <div className="text-[9px] text-gray-500 font-mono uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Summary */}
      {(roadmap.summaryAr || roadmap.summaryEn) && (
        <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-[12px] text-emerald-300 font-mono leading-relaxed">
          {ar ? roadmap.summaryAr : roadmap.summaryEn}
        </div>
      )}

      {/* Timeline view */}
      {viewMode === "timeline" && (
        <div className="relative space-y-0 pl-6 border-l-2 border-gray-800">
          {(roadmap.sprints || []).map((sprint, sIdx) => {
            const palette = SPRINT_PALETTE[sIdx % SPRINT_PALETTE.length];
            const isMVP = sIdx + 1 === roadmap.mvpSprintCount;
            return (
              <div key={sIdx} className="relative pb-6">
                <div className={`absolute -left-[1.45rem] top-1 w-4 h-4 rounded-full border-2 border-gray-900 ${palette.dot}`} />
                <div className={`ml-2 p-3 rounded-xl border ${palette.border} ${palette.bg}`}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-mono font-black ${palette.text}`}>Sprint {sprint.number}</span>
                    <span className="text-xs text-white font-bold">{ar ? sprint.titleAr : sprint.title}</span>
                    <span className="text-[9px] text-gray-500 font-mono">{sprint.durationWeeks}w</span>
                    {isMVP && <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-bold font-mono">🏁 MVP</span>}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 font-mono">{ar ? sprint.deliverableAr : sprint.deliverable}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cards view */}
      {viewMode === "cards" && (
        <div className="space-y-3">
          {(roadmap.sprints || []).map((sprint, sIdx) => {
            const palette = SPRINT_PALETTE[sIdx % SPRINT_PALETTE.length];
            const isExpanded = expandedSprints.has(sIdx);
            const isMVP = sIdx + 1 === roadmap.mvpSprintCount;
            const sprintHours = (sprint.tasks || []).reduce((sum, t) => sum + (t.hours || 0), 0);

            return (
              <motion.div
                key={sIdx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: sIdx * 0.06 }}
                className={`border rounded-xl overflow-hidden ${palette.border} ${palette.bg}`}
              >
                {/* Sprint header */}
                <button
                  onClick={() => toggleSprint(sIdx)}
                  className="w-full p-4 flex items-center justify-between gap-3 hover:bg-white/2 transition-all cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border ${palette.border} ${palette.text} font-black text-sm font-mono`}>
                      {sprint.number}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-white truncate">
                          {ar ? sprint.titleAr : sprint.title}
                        </span>
                        {isMVP && (
                          <span className="shrink-0 text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-bold font-mono">🏁 MVP</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-gray-500 font-mono mt-0.5">
                        <span><Clock className="h-2.5 w-2.5 inline mb-0.5 mr-0.5" />{sprint.durationWeeks}w</span>
                        <span><Clock className="h-2.5 w-2.5 inline mb-0.5 mr-0.5" />{sprintHours}h</span>
                        <span><CheckCircle2 className="h-2.5 w-2.5 inline mb-0.5 mr-0.5" />{sprint.tasks?.length || 0} tasks</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] font-mono ${palette.text} hidden sm:block`}>
                      {ar ? sprint.deliverableAr?.substring(0, 40) : sprint.deliverable?.substring(0, 40)}...
                    </span>
                    {isExpanded ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
                  </div>
                </button>

                {/* Sprint body */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                        {/* Deliverable */}
                        <div className="p-3 rounded-lg bg-black/20 border border-white/5">
                          <span className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block mb-1">
                            {ar ? "المُخرَج المتوقع" : "Deliverable"}
                          </span>
                          <p className="text-[11px] text-gray-300 font-mono">{ar ? sprint.deliverableAr : sprint.deliverable}</p>
                        </div>

                        {/* Tasks */}
                        <div className="space-y-2">
                          <span className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block">
                            {ar ? `المهام (${sprint.tasks?.length || 0})` : `Tasks (${sprint.tasks?.length || 0})`}
                          </span>
                          {(sprint.tasks || []).map((task, tIdx) => {
                            const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.could;
                            return (
                              <div key={tIdx} className="flex items-center gap-2 p-2 rounded-lg bg-black/15 border border-white/5">
                                <Circle className="h-3 w-3 text-gray-600 shrink-0" />
                                <span className="flex-1 text-[11px] text-gray-300 font-mono">
                                  {ar ? task.titleAr : task.title}
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="text-[9px] text-gray-500 font-mono">{task.hours}h</span>
                                  <span className={`text-[8px] font-mono px-1 py-0.5 rounded border ${pc.bg} ${pc.border} ${pc.color}`}>
                                    {ar ? pc.labelAr : pc.label}
                                  </span>
                                  <span className="text-[9px] text-gray-600 font-mono hidden sm:block">
                                    {ar ? task.teamAr : task.team}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Team composition */}
      {(roadmap.teamComposition || roadmap.teamCompositionAr) && (
        <div className="p-4 rounded-xl bg-gray-900/40 border border-gray-800 space-y-2">
          <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest block">
            {ar ? "التشكيل المقترح للفريق" : "Recommended Team Composition"}
          </span>
          <div className="flex flex-wrap gap-2">
            {(ar ? roadmap.teamCompositionAr : roadmap.teamComposition || []).map((role, rIdx) => (
              <span key={rIdx} className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Users className="h-2.5 w-2.5 inline mb-0.5 mr-1" />{role}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
