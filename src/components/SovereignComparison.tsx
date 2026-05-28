import React from "react";
import { 
  ShieldCheck, 
  TrendingUp, 
  Sparkles, 
  AlertOctagon, 
  HelpCircle, 
  Gauge, 
  Lock, 
  Zap, 
  FolderLock,
  Bookmark
} from "lucide-react";
import { ConstitutionComparison } from "../types";

interface SovereignComparisonProps {
  comparison: ConstitutionComparison;
  locale: "ar" | "en";
}

export const SovereignComparison: React.FC<SovereignComparisonProps> = ({ comparison, locale }) => {
  if (!comparison) return null;

  return (
    <div className="bg-[#050812]/80 border border-emerald-950/40 rounded-xl p-5 space-y-6 shadow-2xl relative" id="sovereign_constitution_comparison_sandbox">
      
      {/* Visual Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-emerald-950/20 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-white font-mono">
              {locale === "ar" ? "المقارنة الدستورية السيادية وجدوى الحظر الهيكلي" : "AI Constitution Comparison & Decoupling Feasibility"}
            </h3>
          </div>
          <p className="text-[11px] text-gray-400 font-sans max-w-2xl leading-relaxed">
            {locale === "ar" 
              ? "تحليل مقارن في الوقت الفعلي يفحص شروط ومعايير دستور مشروعك الفني الحالي مع أفضل النماذج الهندسية في السوق المفتوح لتحديد العثرات وثغرات التسلل المحتملة."
              : "Real-time side-by-side assessment evaluating your custom signed laws against standard production paradigms to audit security and modular scalability."
            }
          </p>
        </div>

        {/* Percentile Rank Badge */}
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-lg shrink-0">
          <TrendingUp className="h-4 w-4 text-emerald-300" />
          <div className="text-start">
            <span className="text-[8px] uppercase font-mono text-emerald-500 block leading-none">Market Percentile</span>
            <span className="text-sm font-black font-mono text-white leading-none">
              {locale === "ar" ? `أعلى من ${comparison.percentileAr}%` : `Top ${comparison.percentileEn}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Side-by-Side Dimension Progress Scores Grid */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-widest block">
          {locale === "ar" ? "1. قياس الأبعاد الفنية الأربعة الأساسية:" : "1. Key Evaluation Dimensions:"}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {comparison.dimensions.map((dim, dIdx) => (
            <div key={dIdx} className="bg-black/45 hover:bg-black/60 border border-emerald-950/25 p-4 rounded-xl space-y-3 transition-colors">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white font-mono">
                  {locale === "ar" ? dim.nameAr : dim.nameEn}
                </span>
                <span className="text-[9px] text-emerald-400 font-bold font-mono bg-[#03050a] px-2 py-0.5 rounded border border-emerald-900/35">
                  Conforming: {dim.conformingScore}%
                </span>
              </div>

              {/* Multi-Bars Group */}
              <div className="space-y-1.5">
                {/* Traditional Monolith */}
                <div className="space-y-0.5">
                  <div className="flex justify-between items-center text-[8px] text-gray-500 font-mono">
                    <span>LEGACY MONOLITH (WEB-2)</span>
                    <span>{dim.monolithScore}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-600 rounded-full" style={{ width: `${dim.monolithScore}%` }}></div>
                  </div>
                </div>

                {/* Direct Serverless */}
                <div className="space-y-0.5">
                  <div className="flex justify-between items-center text-[8px] text-gray-500 font-mono">
                    <span>DIRECT CLIENT SERVERLESS (CLOUD NATIVE)</span>
                    <span>{dim.cloudNativeScore}%</span>
                  </div>
                  <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-600 rounded-full" style={{ width: `${dim.cloudNativeScore}%` }}></div>
                  </div>
                </div>

                {/* Our Conforming System */}
                <div className="space-y-0.5 pt-0.5">
                  <div className="flex justify-between items-center text-[8px] text-emerald-400 font-mono font-bold">
                    <span>★ COVENANT DECOUPLED (CAEOS STANDARD)</span>
                    <span>{dim.conformingScore}%</span>
                  </div>
                  <div className="h-2 bg-zinc-950 rounded-full overflow-hidden border border-emerald-500/10">
                    <div className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 rounded-full" style={{ width: `${dim.conformingScore}%` }}></div>
                   </div>
                </div>
              </div>

              {/* Textual rationale explanation */}
              <p className="text-[10px] text-gray-400 leading-relaxed font-sans pt-1">
                {locale === "ar" ? dim.contextAr : dim.contextEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-Side Profile Strengths & Weaknesses Blocks */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-widest block">
          {locale === "ar" ? "2. مقارنة فلسفة الأنظمة والمكامن الفولاذية:" : "2. Archetype Philosophical Analysis:"}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {comparison.profiles.map((profile, pIdx) => (
            <div 
              key={pIdx} 
              className={`p-4 rounded-xl border flex flex-col justify-between space-y-4 shadow-md ${
                pIdx === 0 
                  ? "bg-emerald-950/10 border-emerald-500/25 shadow-[0_0_15px_rgba(16,185,129,0.05)]" 
                  : "bg-black/35 border-emerald-950/10"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-950/15 pb-2">
                  <h5 className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                    {pIdx === 0 && <Sparkles className="h-3 w-3 text-emerald-400" />}
                    <span>{locale === "ar" ? profile.nameAr : profile.nameEn}</span>
                  </h5>
                  {pIdx === 0 && (
                    <span className="text-[8px] uppercase font-mono bg-emerald-400/10 text-emerald-300 px-1.5 rounded border border-emerald-500/20 font-bold">
                      Conforming App
                    </span>
                  )}
                </div>

                {/* Strengths Checklist */}
                <div className="space-y-1.5">
                  <span className="text-[9px] text-emerald-500/80 font-mono block uppercase font-bold">
                    [+] {locale === "ar" ? "مكامن القوة والصمود:" : "Stature Strengths:"}
                  </span>
                  <div className="space-y-1.5">
                    {(locale === "ar" ? profile.strengthsAr : profile.strengthsEn).map((str, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-1.5 text-[10.5px] text-gray-300 leading-normal">
                        <span className="text-emerald-400 shrink-0 font-bold">✔</span>
                        <span>{str}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Weaknesses Checklist */}
                <div className="space-y-1.5 pt-1.5 border-t border-emerald-950/10">
                  <span className="text-[9px] text-rose-500/80 font-mono block uppercase font-bold">
                    [-] {locale === "ar" ? "نقاط التأثر أو التكلفة:" : "Development Tradeoffs:"}
                  </span>
                  <div className="space-y-1.5">
                    {(locale === "ar" ? profile.weaknessesAr : profile.weaknessesEn).map((weak, wIdx) => (
                      <div key={wIdx} className="flex items-start gap-1.5 text-[10.5px] text-gray-400 leading-normal">
                        <span className="text-rose-500 shrink-0 font-bold">×</span>
                        <span>{weak}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Sandbox Insights (Competitive advantages, potential loopholes, case studies) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        
        {/* Competitive Advantages */}
        <div className="bg-[#040c17]/60 border border-emerald-500/10 rounded-xl p-4 space-y-3">
          <h5 className="text-xs font-bold text-emerald-400 font-mono flex items-center gap-1.5 uppercase tracking-wide">
            <Zap className="h-3.5 w-3.5 text-emerald-400" />
            <span>{locale === "ar" ? "المزايا الحصينة وعوامل التناسق" : "Strategic Advantages"}</span>
          </h5>
          <div className="space-y-2 text-[10.5px] text-gray-300 font-sans leading-relaxed">
            {comparison.competitiveAdvantagesAr && (locale === "ar" ? comparison.competitiveAdvantagesAr : comparison.competitiveAdvantagesEn).map((adv, aIdx) => (
              <div key={aIdx} className="flex items-start gap-1">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{adv}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Potential Loopholes */}
        <div className="bg-[#1c0d0a]/30 border border-amber-500/10 rounded-xl p-4 space-y-3">
          <h5 className="text-xs font-bold text-amber-500 font-mono flex items-center gap-1.5 uppercase tracking-wide">
            <AlertOctagon className="h-3.5 w-3.5 text-amber-500" />
            <span>{locale === "ar" ? "العثرات ومخاطر استنزاف الطاقة" : "Potential Loopholes"}</span>
          </h5>
          <div className="space-y-2 text-[10.5px] text-gray-300 font-sans leading-relaxed">
            {comparison.potentialLoopholesAr && (locale === "ar" ? comparison.potentialLoopholesAr : comparison.potentialLoopholesEn).map((loop, lIdx) => (
              <div key={lIdx} className="flex items-start gap-1">
                <span className="text-amber-500 font-bold">•</span>
                <span>{loop}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Historical Software Failures Lessons */}
        <div className="bg-[#090b14]/70 border border-emerald-950/40 rounded-xl p-4 space-y-3">
          <h5 className="text-xs font-bold text-gray-400 font-mono flex items-center gap-1.5 uppercase tracking-wide">
            <Bookmark className="h-3.5 w-3.5 text-gray-500" />
            <span>{locale === "ar" ? "دروس وعبر من إخفاقات السوق" : "Historic Market Case Studies"}</span>
          </h5>
          <div className="space-y-2 text-[10.5px] text-gray-400 font-sans leading-relaxed">
            {comparison.failureLessonsAr && (locale === "ar" ? comparison.failureLessonsAr : comparison.failureLessonsEn).map((less, lesIdx) => (
              <div key={lesIdx} className="flex items-start gap-1.5">
                <span className="text-gray-500">▶</span>
                <span>{less}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
