import React, { useMemo } from "react";
import { Calendar, Clock, CheckCircle2, Circle, Zap, Flag, Users } from "lucide-react";

interface Props {
  blueprint: any;
  constitution: any;
  decisions: any[];
  projectName: string;
  locale: "ar" | "en";
}

interface Sprint {
  id: number;
  label: string;
  label_ar: string;
  duration: string;
  files: any[];
  milestone: string;
  milestone_ar: string;
  color: string;
}

function buildSprints(blueprint: any, constitution: any): Sprint[] {
  const files = blueprint?.files || [];
  const laws = constitution?.laws || [];
  const SPRINT_SIZE = Math.ceil(files.length / 4) || 3;

  const phases = [
    { label: "Foundation & Setup", label_ar: "الأساسيات والإعداد", duration: "Week 1-2", milestone: "Project scaffold ready", milestone_ar: "هيكل المشروع جاهز", color: "#10b981" },
    { label: "Core Features", label_ar: "الميزات الأساسية", duration: "Week 3-5", milestone: "MVP functional", milestone_ar: "النسخة التجريبية تعمل", color: "#3b82f6" },
    { label: "Integration & Testing", label_ar: "التكامل والاختبار", duration: "Week 6-7", milestone: "All tests pass", milestone_ar: "جميع الاختبارات تجتاز", color: "#a855f7" },
    { label: "Polish & Deploy", label_ar: "التلميع والنشر", duration: "Week 8", milestone: "Production ready", milestone_ar: "جاهز للإنتاج", color: "#f59e0b" },
  ];

  return phases.map((phase, i) => ({
    id: i + 1,
    ...phase,
    files: files.slice(i * SPRINT_SIZE, (i + 1) * SPRINT_SIZE),
  }));
}

export const TimelineView: React.FC<Props> = ({ blueprint, constitution, decisions, projectName, locale }) => {
  const sprints = useMemo(() => buildSprints(blueprint, constitution), [blueprint, constitution]);
  const totalFiles = blueprint?.files?.length || 0;
  const weeks = 8;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-bold text-cyan-400 font-mono uppercase tracking-widest">
            {locale === "ar" ? "الجدول الزمني للمشروع" : "Project Timeline / Gantt"}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[9px] font-mono text-gray-600">
          <span>{totalFiles} {locale === "ar" ? "ملف" : "files"}</span>
          <span>•</span>
          <span>{weeks} {locale === "ar" ? "أسبوع" : "weeks"}</span>
        </div>
      </div>

      {/* Week headers */}
      <div className="flex gap-1 pl-32">
        {Array.from({ length: weeks }, (_, i) => (
          <div key={i} className="flex-1 text-center text-[8px] font-mono text-gray-700">
            W{i + 1}
          </div>
        ))}
      </div>

      {/* Sprints */}
      <div className="space-y-3">
        {sprints.map((sprint) => {
          const startWeek = (sprint.id - 1) * 2;
          const endWeek = Math.min(sprint.id * 2, weeks);
          const widthPct = ((endWeek - startWeek) / weeks) * 100;
          const leftPct = (startWeek / weeks) * 100;

          return (
            <div key={sprint.id} className="space-y-1">
              {/* Bar */}
              <div className="flex items-center gap-2">
                <div className="w-28 shrink-0 text-[9px] font-mono text-gray-500 truncate text-right">
                  {locale === "ar" ? sprint.label_ar : sprint.label}
                </div>
                <div className="flex-1 relative h-7 bg-white/3 rounded-md overflow-hidden border border-white/5">
                  <div
                    className="absolute top-0 h-full rounded-md flex items-center px-2 transition-all"
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                      background: `linear-gradient(90deg, ${sprint.color}40, ${sprint.color}25)`,
                      borderLeft: `3px solid ${sprint.color}`,
                    }}
                  >
                    <span className="text-[8px] font-mono truncate" style={{ color: sprint.color }}>
                      {sprint.duration}
                    </span>
                  </div>
                </div>
              </div>

              {/* Files in this sprint */}
              {sprint.files.length > 0 && (
                <div className="pl-32 flex flex-wrap gap-1">
                  {sprint.files.slice(0, 4).map((f: any, i: number) => (
                    <span key={i} className="text-[7px] font-mono px-1.5 py-0.5 rounded bg-white/3 border border-white/5 text-gray-700 truncate max-w-24">
                      {f.path?.split("/").pop() || f.path}
                    </span>
                  ))}
                  {sprint.files.length > 4 && (
                    <span className="text-[7px] font-mono px-1.5 py-0.5 rounded bg-white/3 border border-white/5 text-gray-700">
                      +{sprint.files.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Milestone */}
              <div className="pl-32 flex items-center gap-1.5">
                <Flag className="h-2.5 w-2.5 shrink-0" style={{ color: sprint.color }} />
                <span className="text-[8px] font-mono" style={{ color: sprint.color + "80" }}>
                  {locale === "ar" ? sprint.milestone_ar : sprint.milestone}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/5">
        {[
          { icon: Clock, label: locale === "ar" ? "المدة الإجمالية" : "Total Duration", value: `${weeks} ${locale === "ar" ? "أسبوع" : "weeks"}`, color: "#10b981" },
          { icon: Users, label: locale === "ar" ? "الفريق المقترح" : "Suggested Team", value: `${Math.max(2, Math.ceil(totalFiles / 5))} ${locale === "ar" ? "مطورين" : "devs"}`, color: "#3b82f6" },
          { icon: Zap, label: locale === "ar" ? "ملف/أسبوع" : "Files/Week", value: Math.ceil(totalFiles / weeks).toString(), color: "#a855f7" },
        ].map((s, i) => (
          <div key={i} className="bg-black/30 rounded-xl p-3 border border-white/5 text-center">
            <s.icon className="h-4 w-4 mx-auto mb-1" style={{ color: s.color }} />
            <div className="text-base font-black font-mono" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[8px] font-mono text-gray-700 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
