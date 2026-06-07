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
  Info,
  FileJson,
  FileCode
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
  const [activeTab, setActiveTab] = useState<"summary" | "constitution" | "blueprint" | "compare" | "amendments">("summary");
  const [copied, setCopied] = useState(false);

  // Dynamic Conformance Amendments Registry State
  const [ratifiedAmendments, setRatifiedAmendments] = useState<any[]>([]);
  const [amendmentRequest, setAmendmentRequest] = useState("");
  const [amendmentReport, setAmendmentReport] = useState<any | null>(null);
  const [amendingLoading, setAmendingLoading] = useState(false);
  const [amendSuccessMsg, setAmendSuccessMsg] = useState("");

  const handleExportMarkdown = async () => {
    try {
      const res = await fetch("/api/ai/export-markdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: { rawIntent: intent, projectName: systemType }, constitution, blueprint, forecast, decisions }),
      });
      const text = await res.text();
      const blob = new Blob([text], { type: "text/markdown; charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const date = new Date().toISOString().slice(0, 10);
      a.href = url; a.download = `CAEOS-Constitution-${date}.md`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { alert("Markdown export failed"); }
  };

  const handleExportJsonSchema = async () => {
    if (!constitution) return;
    try {
      const res = await fetch("/api/ai/export-schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, projectName: systemType, systemType }),
      });
      const { schema, filename } = await res.json();
      const blob = new Blob([JSON.stringify(schema, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = filename || "constitution.schema.json"; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { alert("Export failed"); }
  };

  const handleVerifyAmendment = async () => {
    if (!amendmentRequest.trim()) return;
    setAmendingLoading(true);
    setAmendSuccessMsg("");
    setAmendmentReport(null);

    try {
      const response = await fetch("/api/ai/amend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent,
          systemType,
          amendmentRequest,
          constitution,
          blueprint,
          decisions
        })
      });
      const data = await response.json();
      setAmendmentReport(data);
    } catch (err) {
      console.error("[SovereignFinalReport] Amendment API error:", err);
      // Show a clear error state — do NOT fake a passing score
      setAmendmentReport(null);
      const errMsg = err instanceof Error ? err.message : String(err);
      alert(
        locale === "ar"
          ? `⚠️ فشل الاتصال بمحرك التدقيق: ${errMsg}\nتحقق من اتصالك بالإنترنت وأعد المحاولة.`
          : `⚠️ Amendment audit engine unreachable: ${errMsg}\nPlease check your connection and try again.`
      );
    } finally {
      setAmendingLoading(false);
    }
  };

  const handleCommitAmendment = () => {
    if (!amendmentReport) return;
    const newAm = {
      request: amendmentRequest,
      ...amendmentReport
    };
    setRatifiedAmendments(prev => [...prev, newAm]);
    
    // Reset inputs
    setAmendmentRequest("");
    setAmendmentReport(null);
    setAmendSuccessMsg(
      locale === "ar" 
        ? "✅ تم الاعتماد السيادي للمقترح الجديد، وجرى فحص سلامته وتصنيفه، وإدراجه فوراً في مصفوفة طبقات الكود والأقسام بنجاح!" 
        : "✅ Sovereign ratification completed. The custom amendment has been successfully merged into the technical blueprint specification list."
    );
    setTimeout(() => setAmendSuccessMsg(""), 5000);
  };

  const handleDownloadPresentation = () => {
    // Generate interactive slides structure
    let slidesHtml = "";
    
    // Slide 1: Welcome title & Identity
    slidesHtml += `
      <div class="slide active-slide" id="slide-1">
        <div class="flex flex-col items-center justify-center h-full text-center px-6">
          <span class="text-xs uppercase tracking-[0.4em] text-emerald-400 font-bold mb-4 font-mono">OFFICIAL DECOUPLED SYSTEMS PRESENTATION DECK</span>
          <h1 class="text-4xl md:text-5xl font-black text-white leading-tight uppercase mb-6 font-sans">
            ${locale === "ar" ? "مشروع ميثاق الحوكمة وسلامة النظم" : "Sovereign Framework System Integration Conformance Deck"}
          </h1>
          <p class="text-sm text-gray-400 max-w-2xl mb-12 leading-relaxed">
            ${locale === "ar" ? `تحليل البنية ومواصفات الكود المعمارية المعدة خصيصاً لطلبك: "${intent}"` : `Comprehensive design directives, system blueprint, and ratified laws generated for project: "${intent}"`}
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-left font-mono text-xs text-gray-300 w-full max-w-xl p-6 bg-black/40 border border-emerald-500/20 rounded-xl">
            <div><span class="text-gray-500">DIGNITARY RATIFIER:</span> <strong class="text-white">${ratifierName || "SYSTEM STANDARD"}</strong></div>
            <div><span class="text-gray-500">SYSTEM ARCHITECTURE:</span> <strong class="text-emerald-400 uppercase">${systemType}</strong></div>
            <div><span class="text-gray-500">COMPLIANCE STATS:</span> <strong class="text-emerald-400 font-bold">100% RATIFIED (CAEOS 2026)</strong></div>
            <div><span class="text-gray-500">CONSTITUTION SIGNATURE:</span> <strong class="text-zinc-400 font-bold truncate block">${constitution?.hash || "CAEOS-PENDING"}</strong></div>
          </div>
        </div>
      </div>
    `;

    // Slide 2: Interrogation Choices
    const choicesLogArr = (questions || []).map((q) => {
      const ansKey = answers[q.id];
      const option = (q.options || []).find((o: any) => o.value === ansKey);
      return `
        <div class="p-4 rounded-lg bg-black/30 border border-emerald-950/40 space-y-2 text-left">
          <div class="text-[10px] font-mono text-emerald-400 uppercase">Question: ${q.titleEn || "Interrogatory Question"}</div>
          <div class="text-xs font-bold text-white">Selection: ${option ? option.textEn : ansKey || "Default Conformance"}</div>
          <p class="text-[10.5px] text-gray-400 font-sans mt-1">Impact: ${option ? option.rationaleEn : "N/A"}</p>
        </div>
      `;
    }).join("");

    slidesHtml += `
      <div class="slide" id="slide-2">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 1: GENERATIVE DEVIATIONS & SELECTIONS]</span>
            <h2 class="text-2xl font-black text-white mt-1">${locale === "ar" ? "خيارات دراسة استجواب البنية التفاعلية" : "Genesis Choices & Architectural Decisions Matrix"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${choicesLogArr}
          </div>
        </div>
      </div>
    `;

    // Slide 3: Constitutional Laws
    const lawsArr = (constitution?.laws || []).map((law, idx) => {
      return `
        <div class="p-4 rounded-lg bg-[#060a14] border border-emerald-500/10 space-y-2 text-left">
          <div class="flex justify-between items-center">
            <span class="text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded uppercase">${law.category}</span>
            <span class="text-xs text-gray-500 font-mono">#0${idx + 1}</span>
          </div>
          <h4 class="text-xs font-bold text-white font-mono">${law.id}: ${law.titleEn}</h4>
          <p class="text-[11px] text-gray-300 font-sans leading-relaxed mt-1">${law.descriptionEn}</p>
          <p class="text-[10px] text-gray-400 italic">Relevance: ${law.relevanceEn}</p>
        </div>
      `;
    }).join("");

    slidesHtml += `
      <div class="slide" id="slide-3">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 2: THE SIGNED DIGITAL CONSTITUTION]</span>
            <h2 class="text-2xl font-black text-white mt-1">${locale === "ar" ? "قوانين الدستور المبرم ومواد الحماية الأربعة" : "Ratified Legislative Directives & Critical Rules"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${lawsArr}
          </div>
        </div>
      </div>
    `;

    // Slide 4: Blueprint Directories Tree
    const blueprintFoldersList = (blueprint?.folders || []).map(f => `
      <div class="flex items-center gap-2 text-gray-300 font-mono text-xs">
        <span class="text-emerald-500">📂</span>
        <span class="font-semibold">${f}</span>
      </div>
    `).join("");

    const blueprintFilesList = [
      ...(blueprint?.files || []),
      ...ratifiedAmendments.flatMap(am => am.proposedFilesUpdates || [])
    ].map((file) => `
      <div class="p-3 rounded-lg bg-black/40 border border-zinc-800 space-y-1 text-left text-xs font-mono">
        <div class="text-emerald-400 font-bold">${file.path}</div>
        <p class="text-[10px] text-gray-400 font-sans">${locale === "ar" ? file.purposeAr : file.purposeEn}</p>
      </div>
    `).join("");

    slidesHtml += `
      <div class="slide" id="slide-4">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 3: THE 11-MODULE BLUEPRINT AND INDEXES]</span>
            <h2 class="text-2xl font-black text-white mt-1">${locale === "ar" ? "الهيكل المعتمد وقائمة المحتويات وتدفق البيانات" : "Canonical Directives File list & Conforming Tree"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-12 gap-6 max-h-[60vh] overflow-y-auto pr-2">
            <div class="md:col-span-4 space-y-3">
              <h4 class="text-xs uppercase font-mono text-emerald-400 font-bold border-b border-emerald-950/20 pb-1.5">[Directory Structure]</h4>
              <div class="space-y-2 max-h-[50vh] overflow-y-auto">
                ${blueprintFoldersList}
              </div>
            </div>
            <div class="md:col-span-8 space-y-3">
              <h4 class="text-xs uppercase font-mono text-emerald-400 font-bold border-b border-emerald-950/20 pb-1.5">[Conformed Source Files INDEX]</h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-1">
                ${blueprintFilesList}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Slide 5: Stability Risk and Comparative Ratings
    let ratingsListHtml = "";
    if (forecast) {
      const scores = [
        { name: "System Health Score", val: forecast.healthScore },
        { name: "Technical Debt", val: forecast.technicalDebt },
        { name: "Raw Security Risk", val: forecast.securityRisk },
        { name: "Downstream Stability", val: forecast.agentStability },
        { name: "Maintainability index", val: forecast.maintainabilityIndex }
      ];
      ratingsListHtml = scores.map(s => `
        <div class="p-4 rounded-xl border border-emerald-950/30 bg-[#060a14] space-y-2 text-left">
          <div class="flex justify-between items-center">
            <span class="text-xs font-bold text-white font-mono">${s.name}</span>
            <span class="text-xs font-mono font-bold text-emerald-400">${s.val.score}%</span>
          </div>
          <div class="h-1.5 bg-zinc-950 rounded-full overflow-hidden">
            <div class="h-full bg-emerald-500" style="width: ${s.val.score}%"></div>
          </div>
          <p class="text-[10px] text-gray-400 mt-1">${locale === "ar" ? s.val.detailsAr : s.val.detailsEn}</p>
        </div>
      `).join("");
    }

    slidesHtml += `
      <div class="slide" id="slide-5">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[STAGE 4: SYSTEMS INTEGRITY SECURITY AUDITING]</span>
            <h2 class="text-2xl font-black text-white mt-1">${locale === "ar" ? "مستويات الأمان ومؤشرات الديون التقنية والتحميل" : "Security Threshold Index & Future Debt Prognosis"}</h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto">
            ${ratingsListHtml}
          </div>
        </div>
      </div>
    `;

    // Slide 6: Red-team comparative sandbox
    let comparisonHtml = "";
    if (comparison) {
      comparisonHtml = comparison.dimensions.map(dim => `
        <div class="p-4 rounded-xl border border-zinc-800/40 bg-zinc-950/30 text-xs text-left space-y-2">
          <div class="flex justify-between font-mono font-bold">
            <span class="text-white">${locale === "ar" ? dim.nameAr : dim.nameEn}</span>
            <span class="text-emerald-400">Score: ${dim.conformingScore}%</span>
          </div>
          <div class="space-y-1.5 font-mono text-[9.5px] text-gray-500">
            <div class="flex justify-between"><span>Legacy Monolith</span> <span>${dim.monolithScore}%</span></div>
            <div class="flex justify-between"><span>Direct Serverless</span> <span>${dim.cloudNativeScore}%</span></div>
            <div class="flex justify-between text-emerald-400 font-bold"><span>Covenant Decoupled (CAEOS)</span> <span>${dim.conformingScore}%</span></div>
          </div>
          <p class="text-[10px] text-gray-400 font-sans leading-relaxed pt-1">${locale === "ar" ? dim.contextAr : dim.contextEn}</p>
        </div>
      `).join("");
    }

    slidesHtml += `
      <div class="slide" id="slide-6">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[RED-TEAM COMPETITIVE SECURITY SANDBOX]</span>
            <h2 class="text-2xl font-black text-white mt-1">${locale === "ar" ? "تحليل الأبعاد ونمذجة خروقات الأنظمة المتنافسة" : "Architectural Comparative Isolation Metrics"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${comparisonHtml}
          </div>
        </div>
      </div>
    `;

    // Slide 7: Ratified Dynamic Amendments (if any)
    const amendmentsListHtml = ratifiedAmendments.length > 0 
      ? ratifiedAmendments.map((am, amId) => `
          <div class="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-3 text-left">
            <div class="flex justify-between items-center">
              <span class="text-xs font-mono font-bold text-white">AMENDMENT NODE #${amId + 1}</span>
              <span class="text-[10px] uppercase font-mono tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded px-1.5 py-0.5">${am.status}</span>
            </div>
            <p class="text-xs font-bold text-emerald-400">"${am.request}"</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[10.5px] text-gray-300">
              <div>
                <span class="text-gray-500">TECHNICAL DECISION:</span>
                <p class="font-sans font-bold text-white">${locale === "ar" ? am.decisionAr : am.decisionEn}</p>
              </div>
              <div>
                <span class="text-gray-500">CONSTITUTION IMPACT:</span>
                <p class="font-sans text-gray-400">${locale === "ar" ? am.constitutionImpactAr : am.constitutionImpactEn}</p>
              </div>
            </div>
          </div>
        `).join("")
      : `
        <div class="col-span-2 text-center py-16 text-gray-500 font-sans text-sm border border-dashed border-zinc-800 rounded-xl">
          ${locale === "ar" ? "لا توجد تعديلات مبرمة مدخلة لهذا الميثاق الفني حتى الآن." : "No custom strategic amendments were ratified throughout the lifecycle negotiations."}
        </div>
      `;

    slidesHtml += `
      <div class="slide" id="slide-7">
        <div class="flex flex-col justify-center h-full px-8 md:px-16 py-8">
          <div class="mb-4">
            <span class="text-xs uppercase tracking-widest text-emerald-400 font-bold font-mono">[NEGOTIATION PHASE: CUSTOM RATIFIED AMENDMENTS]</span>
            <h2 class="text-2xl font-black text-white mt-1">${locale === "ar" ? "التعديلات والتحسينات المخصصة المبرمة بطلب المستخدم" : "Dynamic Negotiated Engineering Amendments & Custom Modules"}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            ${amendmentsListHtml}
          </div>
        </div>
      </div>
    `;

    // Compile presentation deck HTML workbook
    const fullHtmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Sovereign System Alignment Presentation Deck</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      font-family: "Inter", sans-serif;
      background-color: #03050f;
    }
    .slide {
      display: none;
      height: 100vh;
      animation: fadeIn 0.4s ease-in-out forwards;
    }
    .active-slide {
      display: block;
    }
    .progress-bar {
      transition: width 0.3s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.98); }
      to { opacity: 1; transform: scale(1); }
    }
    ::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #02040b;
    }
    ::-webkit-scrollbar-thumb {
      background: #10b98133;
      border-radius: 4px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #10b981aa;
    }
  </style>
</head>
<body class="text-white select-none overflow-hidden h-screen flex flex-col justify-between">

  <!-- Interactive top nav HUD -->
  <header class="p-6 bg-gradient-to-b from-[#060a17] to-transparent border-b border-emerald-500/10 flex items-center justify-between text-xs font-mono">
    <div class="flex items-center gap-3">
      <span class="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
      <span class="text-emerald-400 font-bold uppercase tracking-widest">CAEOS 2026 Sovereign Audit Presentation</span>
    </div>
    <div class="text-gray-400">Slide <span id="current-slide-label" class="text-white font-bold">1</span> / <span id="total-slides-label" class="text-gray-500">7</span></div>
  </header>

  <!-- Interactive slide display canvas -->
  <main class="flex-grow">
    ${slidesHtml}
  </main>

  <!-- Bottom interactive dashboard controls HUD -->
  <footer class="p-6 bg-gradient-to-t from-[#02040a] to-transparent border-t border-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-gray-500">
    <div>
      ${locale === "ar" ? "وثيقة عرض تقديمي تفاعلية سيادية مستقلة" : "SOVEREIGN SYSTEM ARCHITECTURE REPORT • INTERACTIVE DECK"}
    </div>
    
    <div class="flex items-center gap-4">
      <button onclick="prevSlide()" class="px-4 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all font-bold cursor-pointer">
        &larr; Prev
      </button>

      <button id="autoplay-btn" onclick="togglePlay()" class="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-gray-300 transition-all border border-zinc-800 font-bold cursor-pointer">
         Play Auto
      </button>

      <button onclick="nextSlide()" class="px-4 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 transition-all font-bold cursor-pointer">
        Next &rarr;
      </button>
    </div>

    <div class="text-right flex items-center gap-2">
      <span class="text-emerald-500">✔</span> Conforming Core
    </div>
  </footer>

  <!-- HUD indicator progress timeline bar -->
  <div class="w-full bg-zinc-950 h-1">
    <div id="timeline" class="h-full bg-emerald-500 progress-bar" style="width: 14.28%"></div>
  </div>

  <script>
    let currentSlide = 1;
    const totalSlides = 7;
    let autoInterval = null;

    function updateHUD() {
      // Hide all slides
      document.querySelectorAll('.slide').forEach(s => s.classList.remove('active-slide'));
      // Show active slide
      const activeObj = document.getElementById('slide-' + currentSlide);
      if (activeObj) activeObj.classList.add('active-slide');

      // Update Labels
      document.getElementById('current-slide-label').innerText = currentSlide;
      
      // Update Progress Timeline
      const progressPercent = (currentSlide / totalSlides) * 100;
      document.getElementById('timeline').style.width = progressPercent + '%';
    }

    function nextSlide() {
      if (currentSlide < totalSlides) {
        currentSlide++;
      } else {
        currentSlide = 1; // loop
      }
      updateHUD();
    }

    function prevSlide() {
      if (currentSlide > 1) {
        currentSlide--;
      } else {
        currentSlide = totalSlides;
      }
      updateHUD();
    }

    function togglePlay() {
      const btn = document.getElementById('autoplay-btn');
      if (autoInterval) {
        clearInterval(autoInterval);
        autoInterval = null;
        btn.innerText = 'Play Auto';
        btn.classList.replace('bg-emerald-500/10', 'bg-zinc-950');
        btn.classList.replace('text-emerald-400', 'text-gray-300');
      } else {
        autoInterval = setInterval(nextSlide, 5000);
        btn.innerText = 'PAUSE';
        btn.classList.replace('bg-zinc-950', 'bg-emerald-500/10');
        btn.classList.replace('text-gray-300', 'text-emerald-400');
      }
    }

    // Keyboard support
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        prevSlide();
      }
    });

    // Init
    updateHUD();
  </script>
</body>
</html>`;

    const blob = new Blob([fullHtmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Sovereign_System_Deck_\${ratifierName || "Presentation"}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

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
            {constitution && (
              <button
                onClick={handleExportMarkdown}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 transition-all cursor-pointer"
                title={locale === "ar" ? "تصدير الدستور كـ Markdown جاهز للـ GitHub README" : "Export as Markdown (GitHub README ready)"}
              >
                <FileCode className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "Markdown" : "Markdown"}</span>
              </button>
            )}
            {constitution && (
              <button
                onClick={handleExportJsonSchema}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 transition-all cursor-pointer"
                title={locale === "ar" ? "تصدير الدستور كـ JSON Schema للاستخدام في VSCode/Zod" : "Export Constitution as JSON Schema (VSCode/Zod compatible)"}
              >
                <FileJson className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "JSON Schema" : "JSON Schema"}</span>
              </button>
            )}
            <button
              onClick={handleDownloadPresentation}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-all cursor-pointer shadow-lg shadow-emerald-500/5"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
              <span>{locale === "ar" ? "تنزيل العرض التقديمي السيادي" : "Download Presentation Deck (.HTML)"}</span>
            </button>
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
      <div className="flex flex-wrap bg-[#040711] border-b border-emerald-950/20 select-none">
        {[
          { id: "summary", labelAr: "ملخص المسيرة وتوليد الفكرة", labelEn: "Genesis & Directives" },
          { id: "constitution", labelAr: "دستور القوانين المبرم", labelEn: "The Complete Constitution" },
          { id: "blueprint", labelAr: "الـ 11 موديولاً والمخطط الهيكلي", labelEn: "The 11-Module Blueprint" },
          { id: "compare", labelAr: "تحليل الأبعاد ومستويات التحصين", labelEn: "Security Comparison Matrix" },
          { id: "amendments", labelAr: "تعديلات البنية المخصصة", labelEn: "Custom Scope Amendments" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 min-w-[120px] py-3 text-xs font-semibold border-b-2 text-center transition-all cursor-pointer ${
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
                    {[
                      ...(blueprint.files || []),
                      ...ratifiedAmendments.flatMap(am => am.proposedFilesUpdates || [])
                    ].map((file, index) => (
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

        {/* Tab 5: Dynamic Scope Amendments & Custom Changes */}
        {activeTab === "amendments" && (
          <div className="space-y-6 animate-fade-in text-sans">
            <div className="space-y-1 border-b border-emerald-950/20 pb-4">
              <span className="text-xs uppercase font-mono text-emerald-400 font-bold">[CAEOS SYSTEM AMENDMENTS & RATIFICATION INTERFACE]</span>
              <h3 className="text-lg font-bold text-white">
                {locale === "ar" ? "مدير التعديلات الفورية للمواصفات المعمارية" : "Negotiated Architectural & Logical Project Amendments"}
              </h3>
              <p className="text-xs text-gray-400">
                {locale === "ar" 
                  ? "أدخل أي تعديل أو موديول جديد (مثال: إضافة نظام تنبيه WebSockets، تبديل لوحة التحكم لـ MUI) وسيتم فحص الطلب عبر مراحل CAEOS الأربعة وإعطاء تقرير عما إذا كان مطابقاً للدستور لاعتماده مباشرة في الهيكل الفني للمشروع."
                  : "Type any custom Scope change (e.g., 'Add SMS auth notifications', 'Switch backend proxy to Kotlin Ktor') to run a 4-stage conformance check and conditionally merge newly produced files into the project specification report."
                }
              </p>
            </div>

            {/* Input area */}
            <div className="p-5 rounded-xl border border-emerald-500/20 bg-black/40 space-y-4">
              <label className="text-xs font-mono font-bold text-gray-300 block">
                {locale === "ar" ? "✍️ مقترح البنية أو الإلغاء أو التعديل المخصص:" : "✍️ Proposed Feature Addition, Removal or Modification Request:"}
              </label>
              <textarea
                value={amendmentRequest}
                onChange={(e) => setAmendmentRequest(e.target.value)}
                placeholder={locale === "ar" ? "أدخل طلبك بالتفصيل هنا... (مثال: إلغاء PostgreSQL واستخدام SQLite للمحاكاة المحلية السريعة)" : "Enter amendment details... (e.g. 'Add real-time websocket notifications to log client telemetry safely')"}
                className="w-full h-24 p-3 bg-[#03060f] border border-emerald-500/10 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500 transition-all font-mono"
              />

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  disabled={amendingLoading || !amendmentRequest.trim()}
                  onClick={handleVerifyAmendment}
                  className="px-5 py-2.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {amendingLoading ? (
                    <>
                      <div className="h-3 w-3 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                      <span>{locale === "ar" ? "جاري تدقيق التوافق..." : "Auditing Conformance..."}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>{locale === "ar" ? "التحقق وتمرير التعديل الدستوري" : "Run Conformance Audit"}</span>
                    </>
                  )}
                </button>
                <span className="text-[10px] text-gray-500 font-mono">Powered by CAEOS Auditor Core v2026</span>
              </div>
            </div>

            {/* Verification Loading States */}
            {amendingLoading && (
              <div className="p-6 rounded-xl border border-emerald-500/10 bg-emerald-950/5 space-y-4 text-center">
                <div className="flex justify-center">
                  <div className="h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-emerald-400 font-bold animate-pulse">
                    {locale === "ar" ? "جاري فحص التعديل عبر المراحل الأربعة الشاملة والتحقق من عدم تعرض قاعدة البيانات لعزل مباشر..." : "Running 4-stage pipeline alignment checklist ..."}
                  </p>
                  <p className="text-[10px] text-gray-500 font-mono">
                    [1] Database Injection Scan • [2] Separation-of-concerns Rules • [3] Law conformance • [4] File diff mapping list
                  </p>
                </div>
              </div>
            )}

            {/* Error Message or Success Message */}
            {amendSuccessMsg && (
              <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>{amendSuccessMsg}</span>
              </div>
            )}

            {/* Review and Results display */}
            {amendmentReport && !amendingLoading && (
              <div className="space-y-6 p-6 rounded-2xl border border-emerald-500/10 bg-[#040812] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-emerald-400/20">AUDIT SCORE CARD</div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-950/20 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">[CONFORMANCE RULING]</span>
                    <h4 className="text-base font-bold text-white flex items-center gap-2 font-sans">
                      {locale === "ar" ? "نتيجة التدقيق الفني:" : "System Auditor Decision:"}
                      <span className={`px-2 py-0.5 rounded text-xs font-mono uppercase tracking-wider font-extrabold ${
                        amendmentReport.status === "APPROVED" 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                          : amendmentReport.status === "WARNING_APPROVED"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}>
                        {amendmentReport.status === "APPROVED" ? (locale === "ar" ? "✅ مطابق ومعتمد" : "Approved") :
                         amendmentReport.status === "WARNING_APPROVED" ? (locale === "ar" ? "⚠️ معتمد بشروط وقائية" : "Approved with Warns") :
                         (locale === "ar" ? "❌ مرفوض لمخالفة المعايير" : "Rejected")}
                      </span>
                    </h4>
                  </div>

                  <div className="p-3 bg-black/40 rounded-lg border border-emerald-950/30 text-center font-mono">
                    <div className="text-[9px] text-gray-500 leading-none">SUITABILITY</div>
                    <div className="text-lg font-black text-white">{amendmentReport.suitabilityScore}%</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Arabic Summary block */}
                  <div className="space-y-2 p-4 rounded-xl bg-black/20 border border-emerald-950/25">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">[التحليل المعماري بالعربية]</span>
                    <p className="text-xs text-gray-300 leading-relaxed font-sans font-medium whitespace-pre-line">{amendmentReport.analysisAr}</p>
                    <div className="text-[11px] text-emerald-400 font-mono mt-2 bg-emerald-950/15 p-2 rounded">
                      <strong>القرار الفني:</strong> {amendmentReport.decisionAr}
                    </div>
                  </div>

                  {/* English Summary block */}
                  <div className="space-y-2 p-4 rounded-xl bg-black/20 border border-emerald-950/25">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">[ENGLISH ARCHITECTURAL ANALYSIS]</span>
                    <p className="text-xs text-gray-300 leading-relaxed font-sans whitespace-pre-line">{amendmentReport.analysisEn}</p>
                    <div className="text-[11px] text-emerald-400 font-mono mt-2 bg-emerald-950/15 p-2 rounded">
                      <strong>Technical Ruling:</strong> {amendmentReport.decisionEn}
                    </div>
                  </div>
                </div>

                {/* 4 Constitutional Rules Evaluation */}
                <div className="p-4 rounded-xl border border-zinc-800 bg-[#030610] space-y-3">
                  <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                    <span className="text-xs font-mono font-bold text-gray-300 uppercase flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      {locale === "ar" ? "مدى التأثير والالتزام بدستور القوانين الأربعة:" : "Constitution Safeguard Alignment Assessment:"}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">Security Score: {amendmentReport.securityComplianceScore}%</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                    <div className="space-y-1 text-left">
                      <span className="text-gray-500 block text-[10px]">CONSTITUTION IMPACT SUMMARY:</span>
                      <p className="text-gray-300 font-sans leading-relaxed">{amendmentReport.constitutionImpactEn}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-gray-500 block text-[10px]">:موجز التأثير الدستوري المحلي</span>
                      <p className="text-gray-300 font-sans leading-relaxed text-right">{amendmentReport.constitutionImpactAr}</p>
                    </div>
                  </div>
                </div>

                {/* Proposed Changes list files indices */}
                {amendmentReport.proposedFilesUpdates && amendmentReport.proposedFilesUpdates.length > 0 && (
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-emerald-400 block uppercase">[PROPOSED DIRECTORY MODIFICATIONS]</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                      {amendmentReport.proposedFilesUpdates.map((file: any, fIdx: number) => (
                        <div key={fIdx} className="p-3 bg-[#03050d] rounded-lg border border-emerald-950/40 text-xs font-mono flex items-start gap-2.5 justify-between">
                          <div className="space-y-1">
                            <span className={`text-[9px] font-bold px-1 rounded uppercase tracking-wider ${
                              file.action === "CREATE" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" :
                              file.action === "DELETE" ? "bg-red-500/10 text-red-400 border border-red-500/10" :
                              "bg-amber-500/10 text-amber-400 border border-amber-500/10"
                            }`}>
                              {file.action}
                            </span>
                            <div className="text-white font-bold break-all">{file.path}</div>
                            <p className="text-[10px] text-gray-400 font-sans mt-0.5">{locale === "ar" ? file.purposeAr : file.purposeEn}</p>
                          </div>
                          <Terminal className="h-4 w-4 text-gray-600 shrink-0 mt-0.5" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CTA RATIFICATION BUTTON to commit amendment if status APPROVED or WARNING_APPROVED */}
                {(amendmentReport.status === "APPROVED" || amendmentReport.status === "WARNING_APPROVED") && (
                  <div className="pt-4 border-t border-emerald-950/20 flex justify-end">
                    <button
                      onClick={handleCommitAmendment}
                      className="px-5 py-2.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-950/30 font-sans cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle className="h-4 w-4" />
                      <span>{locale === "ar" ? "اعتماد وإدماج التعديل الدستوري في التقرير النهائي" : "Ratify & Integrate Conformed Proposed Files"}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* List of successfully Ratified custom additions */}
            {ratifiedAmendments.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-mono font-bold text-emerald-400 block uppercase">[RATIFIED AMENDMENTS REGISTRY HISTORY / سجل التعديلات المعتمدة والمدمجة]</span>
                <div className="space-y-2 font-sans">
                  {ratifiedAmendments.map((am, amIdx) => (
                    <div key={amIdx} className="p-4 rounded-xl border border-emerald-950/40 bg-[#040813] flex items-center justify-between text-xs font-sans">
                      <div className="space-y-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold">RATIFIED</span>
                          <span className="font-bold text-white text-xs">AMENDMENT {amIdx + 1}: "{am.request}"</span>
                        </div>
                        <p className="text-[11px] text-gray-400">{locale === "ar" ? am.decisionAr : am.decisionEn}</p>
                      </div>
                      <span className="p-1 px-1.5 rounded bg-emerald-500/10 text-emerald-400 font-mono text-[9px] font-bold">V{amIdx + 2}.0</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
