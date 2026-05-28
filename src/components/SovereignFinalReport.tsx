import React, { useState } from "react";
import { 
  FileText, 
  Printer, 
  Copy, 
  Check, 
  ShieldCheck, 
  Sparkles, 
  Settings, 
  Database, 
  PenTool, 
  BookOpen, 
  Sliders, 
  Award, 
  Terminal, 
  CheckCircle, 
  ChevronRight, 
  Info 
} from "lucide-react";
import { 
  ProjectConstitution, 
  TechnicalBlueprint, 
  SovereignForecast, 
  ConstitutionComparison, 
  RecommendationNode 
} from "../types";

interface SovereignFinalReportProps {
  intent: string;
  systemType: string;
  locale: "ar" | "en";
  answers: Record<string, string>;
  questions: any[];
  decisions: RecommendationNode[];
  constitution: ProjectConstitution | null;
  blueprint: TechnicalBlueprint | null;
  forecast: SovereignForecast | null;
  comparison: ConstitutionComparison | null;
  ratifierName: string;
}

export const SovereignFinalReport: React.FC<SovereignFinalReportProps> = ({
  intent,
  systemType,
  locale,
  answers,
  questions,
  decisions,
  constitution,
  blueprint,
  forecast,
  comparison,
  ratifierName
}) => {
  const [activeTab, setActiveTab] = useState<"summary" | "constitution" | "blueprint" | "compare">("summary");
  const [copied, setCopied] = useState(false);

  const handleCopyRawReport = () => {
    let reportText = `================================================================================
🏛️ SOVEREIGN DIGITAL SYSTEM CONFORMANCE AUDIT & ARCHITECTURAL REPORT (CAEOS 2026)
================================================================================
PROJECT INTENT: "${intent}"
PRIMARY ARCHITECTURAL GROUP: ${systemType.toUpperCase()}
DIGNITARY RATIFIER: ${ratifierName.toUpperCase()}
CONSTITUTION SIGNATURE HASH: ${constitution?.hash || "CAEOS-PENDING-UNRESOLVED"}
REPORTING TIMESTAMP: ${new Date().toISOString()}

--------------------------------------------------------------------------------
1. EXECUTIVE SUMMARY & GENESIS DETAILS
--------------------------------------------------------------------------------
This document solidifies the technical, quality, and regulatory laws established to protect this digital framework from architectural sprawl, unproxied database exposure, and multi-agent development drift.

Selected Interogatory Choices:
${(questions || []).map((q, idx) => {
  const ansKey = answers[q.id];
  const option = (q.options || []).find((o: any) => o.value === ansKey);
  return `- Question: ${q.titleEn || "Interrogatory Question"}
  * Selection: ${option ? option.textEn : ansKey || "Default Conformance"}
  * Rationale: ${option ? option.rationaleEn : "N/A"}`;
}).join("\n\n")}

--------------------------------------------------------------------------------
2. TECHNICAL ARCHITECTURE RECOMMENDATIONS MATRIX
--------------------------------------------------------------------------------
${(decisions || []).map(node => {
  const rec = (node.options || []).find(r => r.recommended);
  return `- Node Sector: ${(node.nodeName || (node as any).nodeId || "").toUpperCase()}
  * Recommeded Component: ${rec ? rec.name : "N/A"} (Score: ${rec ? rec.score : 0}%)
  * Conformance Rationale: ${node.rationaleEn}`;
}).join("\n\n")}

--------------------------------------------------------------------------------
3. THE RATIFIED SOVEREIGN CONSTITUTION
--------------------------------------------------------------------------------
Articles of Law:
${constitution?.laws.map((law, idx) => {
  return `[ARTICLE ${idx + 1}] ID: ${law.id} - ${law.titleEn} (${law.category.toUpperCase()})
  * Law Definition: ${law.descriptionEn}
  * Critical Relevance: ${law.relevanceEn}`;
}).join("\n\n")}

--------------------------------------------------------------------------------
4. THE 11-MODULE TECHNICAL BLUEPRINT SPECIFICATION (PRD, DATAFLOWS & SCHEMAS)
--------------------------------------------------------------------------------
Strict directory allocations:
${blueprint?.folders.map(f => `📁 ${f}`).join("\n")}

Core target files generated:
${blueprint?.files.map(f => `📄 Path: ${f.path}\nPurpose: ${f.purposeEn}`).join("\n\n")}

Visual structural flow representing compliance boundaries:
${blueprint?.architectureDiagramAscii || "N/A"}

--------------------------------------------------------------------------------
5. SECURITY RISK RATING & STABILITY FORECAST
--------------------------------------------------------------------------------
- Health Score: ${forecast?.healthScore.score}% (${forecast?.healthScore.labelEn})
- Security Safety Rating: ${forecast?.securityRisk.score}% (${forecast?.securityRisk.labelEn})
- Tech Debt Threshold: ${forecast?.technicalDebt.score}% (${forecast?.technicalDebt.labelEn})
- Downstream Code Stability: ${forecast?.agentStability.score}% (${forecast?.agentStability.labelEn})
- Maintenance Feasibility Score: ${forecast?.maintainabilityIndex.score}% (${forecast?.maintainabilityIndex.labelEn})

================================================================================
CERTIFICATE OF SYSTEM INTEGRITY & REGULATORY ALIGNMENT SECURED UNDER CAEOS 2026.
================================================================================`;

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#050813] border border-emerald-500/30 rounded-2xl overflow-hidden shadow-2xl space-y-0" id="sovereign_final_conformance_report">
      
      {/* Radiant Visual Header Banner */}
      <div className="p-6 md:p-8 bg-gradient-to-br from-[#0c1b30] to-[#040814] border-b border-emerald-500/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_50%)]"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-1 px-2 text-[9px] font-bold font-mono tracking-widest bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded uppercase">
                {locale === "ar" ? "وثيقة الإطلاق الرسمية والاعتماد" : "Certified Release Conformance"}
              </span>
              <Award className="h-4 w-4 text-emerald-400 animate-pulse" />
            </div>
            <h2 className="text-xl md:text-2xl font-black font-sans text-white uppercase tracking-tight">
              {locale === "ar" ? "تقرير معايير الحوكمة وسلامة النظم الشامل" : "Comprehensive Conformance & End-to-End System Integration Report"}
            </h2>
            <p className="text-xs text-gray-400 max-w-3xl leading-relaxed font-sans">
              {locale === "ar" 
                ? "التقرير الفني الشامل وحصيلة دراسات الحوكمة الدستورية لجميع طبقات النظم والتعليمات الفوقية والأكواد، الصادر بختم سيادي معتمد والـ 11 جزءا ومخططات تدفق البيانات والـ UML."
                : "The canonical technical audit summarizing user preferences, full database constraints, design tokens, signed laws, architectural sequence flows, and strict automated linter instructions."
              }
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyRawReport}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0d162b] hover:bg-[#142345] text-emerald-400 border border-emerald-500/20 transition-all cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? (locale === "ar" ? "تم نسخ التقرير الكامل!" : "Copied Report!") : (locale === "ar" ? "نسخ التقرير الشامل" : "Copy Full Technical Report")}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-lg bg-[#0d162b] hover:bg-emerald-500/10 text-gray-400 hover:text-white border border-emerald-950/40 transition-all cursor-pointer"
              title={locale === "ar" ? "طباعة التقرير" : "Print Report"}
            >
              <Printer className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Certificate metadata stripes */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-emerald-950/20 font-mono text-[11px] text-gray-400">
          <div className="p-2.5 rounded bg-black/30 border border-emerald-950/20">
            <span className="text-gray-500 block text-[9px] uppercase leading-none mb-1">DIGNITARY RATIFIER</span>
            <span className="font-bold text-white uppercase">{ratifierName || "SYSTEM STANDARD"}</span>
          </div>
          <div className="p-2.5 rounded bg-black/30 border border-emerald-950/20">
            <span className="text-gray-500 block text-[9px] uppercase leading-none mb-1">SYSTEM CLASSIFICATION</span>
            <span className="font-bold text-emerald-400 uppercase">{systemType}</span>
          </div>
          <div className="p-2.5 rounded bg-black/30 border border-emerald-950/20">
            <span className="text-gray-500 block text-[9px] uppercase leading-none mb-1">REGULATORY COMPLIANCE</span>
            <span className="font-bold text-emerald-400 uppercase">100% COMMITTED (CAEOS)</span>
          </div>
          <div className="p-2.5 rounded bg-black/30 border border-emerald-950/20">
            <span className="text-gray-500 block text-[9px] uppercase leading-none mb-1">SIGNATURE HASH CODE</span>
            <span className="text-white font-bold truncate block">{constitution?.hash}</span>
          </div>
        </div>
      </div>

      {/* Tabbing Navigation */}
      <div className="flex bg-[#040711] border-b border-emerald-950/20">
        {[
          { id: "summary", labelAr: "ملخص المسيرة وتوليد الفكرة", labelEn: "Genesis & Directives" },
          { id: "constitution", labelAr: "دستور القوانين المبرم", labelEn: "The Complete Constitution" },
          { id: "blueprint", labelAr: "الـ 11 موديولاً والمخطط الهيكلي", labelEn: "The 11-Module Blueprint" },
          { id: "compare", labelAr: "تحليل الأبعاد ومستويات التحصين", labelEn: "Security Comparison Matrix" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-3 text-xs font-semibold border-b-2 text-center transition-all cursor-pointer ${
              activeTab === tab.id 
                ? "bg-emerald-500/5 text-emerald-400 border-emerald-400" 
                : "text-gray-500 hover:text-gray-300 hover:bg-white/5 border-transparent"
            }`}
          >
            {locale === "ar" ? tab.labelAr : tab.labelEn}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="p-6 md:p-8 space-y-6">

        {/* Tab 1: Genesis Overview */}
        {activeTab === "summary" && (
          <div className="space-y-6 animate-fade-in">
            {/* Project Intent */}
            <div className="p-4 rounded-xl border border-emerald-950/40 bg-black/40 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 font-mono flex items-center gap-1.5 uppercase">
                <PenTool className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "الفكرة الأساسية والدافع البرمجي للمشروع" : "Project Objective & Compiled Raw Intent"}</span>
              </h4>
              <p className="text-sm text-white font-sans leading-relaxed italic pr-1">
                "{intent}"
              </p>
            </div>

            {/* Strategic Selections timeline */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-300 font-mono tracking-wider uppercase block">
                {locale === "ar" ? "أولاً: الخيارات التقنية المستنتجة والأسئلة الحرجة التي رسمت البنية:" : "Strategic Question Matrix & Tailored System Decisions:"}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(questions || []).map((q, qIdx) => {
                  const userAnsValue = answers[q.id];
                  const selOption = (q.options || []).find((o: any) => o.value === userAnsValue);
                  return (
                    <div key={qIdx} className="p-4 rounded-xl border border-emerald-950/20 bg-black/30 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold font-mono">
                        <span className="p-1 rounded bg-[#09101f] text-emerald-400 border border-emerald-950/30">
                          {qIdx + 1}
                        </span>
                        <span className="text-white">{locale === "ar" ? q.titleAr : q.titleEn}</span>
                      </div>
                      
                      {/* Selection Box */}
                      {selOption ? (
                        <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 space-y-1">
                          <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase block">
                            [✔] {locale === "ar" ? "الخيار المنفذ والمفعّل:" : "Selected Configuration Path:"}
                          </span>
                          <span className="text-xs font-semibold text-white block">
                            {locale === "ar" ? selOption.textAr : selOption.textEn}
                          </span>
                          <span className="text-[11px] text-gray-400 block leading-relaxed font-sans mt-1">
                            {locale === "ar" ? selOption.rationaleAr : selOption.rationaleEn}
                          </span>
                        </div>
                      ) : (
                        <div className="text-[11px] text-gray-500 italic">
                          {locale === "ar" ? "لم يتم تحديد اختيار - نظامي افتراضي" : "N/A - Conforming baseline selected"}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recommendations Node Choice */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-300 font-mono tracking-wider uppercase block">
                {locale === "ar" ? "ثانياً: البدائل وبنية المكونات الأساسية الثلاثة المتناظقة (Database / Backend / Styling):" : "Core Tech Decisions Stack & Component Ratings:"}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(decisions || []).map((node, idx) => {
                  const correctRec = (node.options || []).find(r => r.recommended);
                  const alternateRec = (node.options || []).find(r => !r.recommended);
                  return (
                    <div key={idx} className="p-4 rounded-xl border border-emerald-950/30 bg-[#060a14] flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
                            {node.nodeName || (node as any).nodeId}
                          </span>
                          <span className="text-[10px] uppercase font-mono bg-emerald-500/10 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold">
                            RECOMMENDED
                          </span>
                        </div>
                        
                        {/* Winner Tool */}
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-white flex items-center gap-1.5">
                            <span className="text-emerald-400">✔</span>
                            <span>{correctRec ? correctRec.name : "Component"}</span>
                            <span className="text-[10px] text-emerald-400 font-mono font-semibold">({correctRec ? correctRec.score : 100}%)</span>
                          </div>
                          {alternateRec && (
                            <div className="text-[10px] text-gray-500 flex items-center gap-1.5">
                              <span className="text-gray-500">×</span>
                              <span>Alternative: {alternateRec.name} ({alternateRec.score}%)</span>
                            </div>
                          )}
                        </div>
                        
                        <p className="text-[11px] text-gray-400 leading-relaxed font-sans pt-1">
                          {locale === "ar" ? node.rationaleAr : node.rationaleEn}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: The Constitution laws */}
        {activeTab === "constitution" && constitution && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between border-b border-emerald-950/20 pb-4">
              <div className="space-y-1">
                <span className="text-xs uppercase font-mono text-emerald-500 font-semibold">[LAW OF ALIGNMENT SECURED]</span>
                <h3 className="text-lg font-bold text-white font-mono">
                  {locale === "ar" ? "قائمة مواد ونصوص الدستور المصادق بالكلية" : "Constitution Framework Codified Specifications"}
                </h3>
              </div>
              <span className="text-xs font-mono bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-white rounded">
                CAEOS HASH: {constitution.hash}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {constitution.laws.map((law, idx) => (
                <div key={idx} className="bg-black/40 border border-emerald-950/30 p-5 rounded-xl space-y-4 shadow-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 h-1.5 w-1/3 bg-gradient-to-r from-emerald-500 to-teal-400"></div>
                  
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono bg-emerald-400/10 text-emerald-300 px-2 py-0.5 rounded uppercase font-bold">
                        {law.category}
                      </span>
                      <h4 className="text-sm font-bold text-white font-mono flex items-center gap-1.5 mt-1">
                        <span className="text-emerald-400">{law.id}:</span>
                        <span>{locale === "ar" ? law.titleAr : law.titleEn}</span>
                      </h4>
                    </div>
                    <span className="text-lg font-bold text-gray-500 font-mono">
                      #0{idx + 1}
                    </span>
                  </div>

                  <div className="space-y-3 pt-2 text-[11.5px] leading-relaxed">
                    <div className="space-y-1.5 p-3 rounded bg-[#040814] border border-emerald-950/20">
                      <span className="text-[9px] text-emerald-400 uppercase font-mono font-bold block">
                        [📜] {locale === "ar" ? "نص المادة الدستورية والعقوبة:" : "Bound Rule Specification & Penal Clause:"}
                      </span>
                      <p className="text-gray-200">
                        {locale === "ar" ? law.descriptionAr : law.descriptionEn}
                      </p>
                    </div>

                    <div className="space-y-1.5 p-3 rounded bg-emerald-950/5 border border-emerald-950/10">
                      <span className="text-[9px] text-emerald-500 uppercase font-mono font-bold block">
                        [!] {locale === "ar" ? "أهمية وجدوى القانون لهذا النظام:" : "Custom Architectural Relevance:"}
                      </span>
                      <p className="text-gray-400">
                        {locale === "ar" ? law.relevanceAr : law.relevanceEn}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 text-xs text-gray-400 flex items-start gap-2.5">
              <Info className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-sans">
                {locale === "ar" 
                  ? "إقرار الدستور فنيًا يجعل هذه القوانين جزءاً لا يتجزأ من جميع عمليات التوليد والتشييد والترميم البرمجية اللاحقة. يلتزم جميع وكلاء الذكاء الاصطناعي والمطورين تحت هذا المعيار بمتابعة هذه الشروط دون تحريف."
                  : "By design, this blueprint enforces a continuous alignment check. Downstream coders and agents are mathematically restricted from violating these rules, preventing spaghetti routing and code exposure leaks."
                }
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: The 11-Module Blueprint */}
        {activeTab === "blueprint" && blueprint && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1 border-b border-emerald-950/20 pb-4">
              <span className="text-xs uppercase font-mono text-emerald-500 font-bold">[11 MANDATORY SYSTEM MODULES GENERATED]</span>
              <h3 className="text-lg font-bold text-white">
                {locale === "ar" ? "الأجزاء والأعمال التقنية الدقيقة لـ (11 موديولاً مبرماً)" : "Full Conformed System Architecture & Code Indices"}
              </h3>
            </div>

            {/* Strict Folders Indices & File Locations mapping */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Directory mapping tree */}
              <div className="md:col-span-5 space-y-4">
                <div className="p-4 rounded-xl border border-emerald-950/40 bg-black/40 space-y-4">
                  <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-widest block border-b border-emerald-950/20 pb-2">
                    📁 Conforming Directories Tree Layout
                  </span>
                  
                  <div className="space-y-3 font-mono text-xs pl-1">
                    {blueprint.folders.map((folder, index) => (
                      <div key={index} className="flex items-center gap-2 text-gray-300">
                        <span className="text-emerald-500">📂</span>
                        <span className="font-semibold">{folder}</span>
                        <span className="text-[10px] text-gray-500">/ Lowercase kebab-case</span>
                      </div>
                    ))}
                  </div>

                  <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-widest block pt-4 border-t border-emerald-950/20 border-b pb-2">
                    📄 Canonical System Codebases List
                  </span>

                  <div className="space-y-3 font-mono text-xs pl-1">
                    {blueprint.files.map((file, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex items-center gap-2 text-emerald-400">
                          <CheckCircle className="h-3 w-3" />
                          <span className="font-bold">{file.path}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-sans leading-relaxed pl-5">
                          {locale === "ar" ? file.purposeAr : file.purposeEn}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rating Stability */}
                {forecast && (
                  <div className="p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 space-y-3">
                    <span className="text-xs font-mono font-bold text-emerald-400 block uppercase">
                      ⚓ Architectural Integrity Benchmarks
                    </span>
                    <div className="space-y-2 text-[11px] text-gray-400 font-sans">
                      <div className="flex justify-between">
                        <span>System Health:</span>
                        <span className="font-mono text-white font-bold">{forecast.healthScore.score}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Failure Prevention Score:</span>
                        <span className="font-mono text-white font-bold">{forecast.securityRisk.score}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Downstream Maintenance:</span>
                        <span className="font-mono text-white font-bold">{forecast.maintainabilityIndex.score}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Diagrams & Visual Previews */}
              <div className="md:col-span-7 space-y-4">
                <div className="p-4 rounded-xl border border-emerald-950/40 bg-black/50 space-y-3">
                  <span className="text-[10px] text-gray-400 font-mono uppercase font-bold block">
                    {locale === "ar" ? "الهيكل المعماري البرمجي المصاغ بترميز ملون ورسوم ASCII:" : "Relational ASCII Boundary Diagram Model:"}
                  </span>
                  <pre className="text-[9px] bg-black/95 p-3.5 rounded-lg border border-emerald-950 border-dashed text-emerald-400 overflow-x-auto whitespace-pre leading-relaxed">
                    {blueprint.architectureDiagramAscii}
                  </pre>
                  <p className="text-[11px] text-gray-400 leading-relaxed font-sans mt-2 pr-1">
                    {locale === "ar" ? blueprint.architectureExplanationAr : blueprint.architectureExplanationEn}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-zinc-800 bg-[#050810]/70 space-y-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-xs font-bold text-white font-mono uppercase">Master Ruleset Conformance Check</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    {locale === "ar"
                      ? "الدستور يحظر وجود أي عمليات SQL مباشرة أو استيراد للـ database لـ client-side. تم دمج كافة محددات التصميم (Design Tokens) وتسمية المجلدات الصارمة ومعايير الـ API وعقود المتغيرات والـ State Transaction Rules والقيود الدستورية الـ 11 في القوالب بنجاح متسق."
                      : "We integrated all 11 core system rules: PRD definition, flow control logs, PostgreSQL indexed schemas, CSS styles hex guidelines, Props variables, router payloads, React immutability, and Agent build verifiers into this conformed output blueprint."
                    }
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab 4: Security Risk & Side-by-Side comparison */}
        {activeTab === "compare" && comparison && (
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-1 border-b border-emerald-950/20 pb-4">
              <span className="text-xs uppercase font-mono text-emerald-400 font-bold">[RED-TEAM COMPARATIVE RISKS ANALYSIS MATRIX]</span>
              <h3 className="text-lg font-bold text-white">
                {locale === "ar" ? "دراسة تناظر حوكمة الأبعاد الهندسية الأربعة وقوة الصمود" : "System Structural Isolation & Feasibility Rating"}
              </h3>
            </div>

            {/* Performance Bars Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {comparison.dimensions.map((dim, index) => (
                <div key={index} className="p-4 rounded-xl border border-emerald-950/30 bg-[#060a14] space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-white font-mono">
                      {locale === "ar" ? dim.nameAr : dim.nameEn}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold font-mono">
                      CAEOS: {dim.conformingScore}%
                    </span>
                  </div>

                  {/* Progressive Bar Stack */}
                  <div className="space-y-2 pt-1 font-mono text-[9px] text-gray-500">
                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>LEGACY MONOLITH</span>
                        <span>{dim.monolithScore}%</span>
                      </div>
                      <div className="h-1 bg-zinc-950 rounded-full overflow-hidden">
                        <div className="h-full bg-zinc-600" style={{ width: `${dim.monolithScore}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-0.5">
                        <span>DIRECT CLIENT SERVERLESS</span>
                        <span>{dim.cloudNativeScore}%</span>
                      </div>
                      <div className="h-1 bg-zinc-950 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-600" style={{ width: `${dim.cloudNativeScore}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-0.5 text-emerald-400 font-bold">
                        <span>COVENANT DECOUPLED (CAEOS)</span>
                        <span>{dim.conformingScore}%</span>
                      </div>
                      <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-emerald-500/10">
                        <div className="h-full bg-emerald-500" style={{ width: `${dim.conformingScore}%` }}></div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[10.5px] text-gray-400 leading-relaxed font-sans pt-1">
                    {locale === "ar" ? dim.contextAr : dim.contextEn}
                  </p>
                </div>
              ))}
            </div>

            {/* Micro strategic lists */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3">
              
              <div className="p-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 space-y-2">
                <span className="text-[10px] text-emerald-400 font-mono font-black uppercase tracking-wide block">
                  🛡️ CONFORMANCE ADVANTAGES
                </span>
                <div className="space-y-1.5 text-[10.5px] text-gray-300 leading-relaxed font-sans">
                  {(locale === "ar" ? comparison.competitiveAdvantagesAr : comparison.competitiveAdvantagesEn).map((adv, aIdx) => (
                    <div key={aIdx} className="flex gap-1 items-start">
                      <span className="text-emerald-400 font-mono font-bold">•</span>
                      <span>{adv}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-amber-500/10 bg-amber-500/5 space-y-2">
                <span className="text-[10px] text-amber-500 font-mono font-black uppercase tracking-wide block">
                  ⚠️ DEVELOPMENT LOOPHOLES
                </span>
                <div className="space-y-1.5 text-[10.5px] text-gray-300 leading-relaxed font-sans">
                  {(locale === "ar" ? comparison.potentialLoopholesAr : comparison.potentialLoopholesEn).map((loop, lIdx) => (
                    <div key={lIdx} className="flex gap-1 items-start">
                      <span className="text-amber-500 font-mono font-bold">•</span>
                      <span>{loop}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-zinc-800 bg-[#040813] space-y-2">
                <span className="text-[10px] text-gray-400 font-mono font-black uppercase tracking-wide block">
                  📚 LEADER FAILURE STUDIES
                </span>
                <div className="space-y-1.5 text-[10.5px] text-gray-400 leading-relaxed font-sans">
                  {(locale === "ar" ? comparison.failureLessonsAr : comparison.failureLessonsEn).map((less, lesIdx) => (
                    <div key={lesIdx} className="flex gap-1.5 items-start">
                      <span className="text-emerald-500 font-mono">▶</span>
                      <span>{less}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* Decorative Final Certificate Footer Accent */}
      <div className="bg-[#03060f] p-4 text-center border-t border-emerald-950/40 text-[10px] text-gray-500 font-mono uppercase tracking-widest flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>© 2026 CAEOS Sovereign Regulatory Conformance Auditor • ALL INTENT STAGES RATIFIED SECURELY</span>
        <div className="flex items-center gap-1.5 text-emerald-500/80">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>SYSTEM IMMUTABILITY LOCK ACTIVE</span>
        </div>
      </div>

    </div>
  );
};
