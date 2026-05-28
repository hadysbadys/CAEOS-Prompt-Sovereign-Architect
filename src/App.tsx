import React, { useState, useEffect } from "react";
import {
  Shield,
  Cpu,
  FileText,
  CheckCircle,
  AlertTriangle,
  Activity,
  Terminal,
  ChevronRight,
  ChevronLeft,
  User,
  Lock,
  Database,
  Code,
  Sparkles,
  Globe,
  RefreshCw,
  FileCode,
  TrendingUp,
  Gauge,
  XCircle,
  ThumbsUp,
  ArrowRight
} from "lucide-react";
import {
  IntentAnalysis,
  InterrogationQuestion,
  RecommendationNode,
  ProjectConstitution,
  TechnicalBlueprint,
  SovereignForecast,
  ConstitutionComparison
} from "./types";
import { ArchitectureGraph } from "./components/ArchitectureGraph";
import { ZenAudioEngine } from "./components/ZenAudioEngine";
import { SovereignAgentGuide } from "./components/SovereignAgentGuide";
import { SovereignAuditor } from "./components/SovereignAuditor";
import { SovereignComparison } from "./components/SovereignComparison";
import { SovereignFinalReport } from "./components/SovereignFinalReport";

export default function App() {
  // Navigation & Pipeline State
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingText, setLoadingText] = useState<string>("");
  const [aiMode, setAiMode] = useState<{ connected: boolean; mode: string; isBackupActive?: boolean }>({
    connected: false,
    mode: "Sovereign Simulator Engine",
    isBackupActive: false
  });

  // Multilingual toggle - Bilingual UI
  const [locale, setLocale] = useState<"ar" | "en">("ar");

  // Input intent state
  const [rawIntent, setRawIntent] = useState<string>("");
  const [projectName, setProjectName] = useState<string>("");
  const [systemType, setSystemType] = useState<string>("Marketplace");
  
  // Pipeline output states
  const [analysis, setAnalysis] = useState<IntentAnalysis | null>(null);
  const [questions, setQuestions] = useState<InterrogationQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [decisions, setDecisions] = useState<RecommendationNode[]>([]);
  const [constitution, setConstitution] = useState<ProjectConstitution | null>(null);
  const [comparison, setComparison] = useState<ConstitutionComparison | null>(null);
  const [loadingCompare, setLoadingCompare] = useState<boolean>(false);
  const [ratified, setRatified] = useState<boolean>(false);
  const [ratifierName, setRatifierName] = useState<string>("");
  const [blueprint, setBlueprint] = useState<TechnicalBlueprint | null>(null);
  const [forecast, setForecast] = useState<SovereignForecast | null>(null);
  const [copiedFileIndex, setCopiedFileIndex] = useState<number | null>(null);

  // Red Team audit chat states
  const [chatMessage, setChatMessage] = useState<string>("");
  const [chatLog, setChatLog] = useState<Array<{ sender: 'user' | 'authority'; text: string; time: string }>>([
    {
      sender: 'authority',
      text: "سلطة الرقابة والتدقيق الدستوري نشطة الآن. اطرح أي مقترح برمي لتعديل الكود أو تلافي القيود وسنفحصه فوراً.\n\nSovereign Constitutional Audit system live. Input any code edit ideas to check conformity.",
      time: new Date().toLocaleTimeString()
    }
  ]);
  const [auditing, setAuditing] = useState<boolean>(false);

  // Helper to dynamically sense backup activation in the engine
  const checkBackupStatus = (data: any) => {
    if (data && data.isBackupMode) {
      setAiMode(prev => ({ ...prev, isBackupActive: true }));
    }
  };

  // Initial Check for API connection
  useEffect(() => {
    fetch("/api/health")
      .then(res => res.json())
      .then(data => {
        setAiMode({ 
          connected: data.aiConnected, 
          mode: data.mode,
          isBackupActive: !!data.isBackupActive
        });
      })
      .catch(() => {
        setAiMode({ connected: false, mode: "Sovereign Simulator Engine (Offline)", isBackupActive: false });
      });
  }, []);

  // System Types available for quick configuration
  const SYSTEM_TYPES = [
    { value: "Marketplace", labelAr: "منصة تجارية", labelEn: "Marketplace/Platform" },
    { value: "SaaS", labelAr: "برمجيات كخدمة", labelEn: "SaaS Application" },
    { value: "Internal Tool", labelAr: "أداة داخلية", labelEn: "Internal Tool" },
    { value: "Mobile App", labelAr: "تطبيق جوال", labelEn: "Mobile App" },
    { value: "API Platform", labelAr: "منصة API", labelEn: "API Platform" },
    { value: "AI System", labelAr: "نظام ذكاء اصطناعي", labelEn: "AI Integrated System" },
    { value: "E-Commerce", labelAr: "تجارة إلكترونية", labelEn: "E-Commerce System" },
    { value: "Other", labelAr: "أخرى", labelEn: "Other" }
  ];

  // Standard Presets to make it quick & delightful to test
  const PRESETS = [
    {
      titleAr: "تطبيق إدارة الخدمات المنزلية الفورية",
      titleEn: "On-demand Home Services Platform (Marketplace)",
      descAr: "سوق يربط العملاء بمزودي الخدمات مع تتبع حي للخرائط وإجراء تسويات الدفع وحل النزاعات.",
      descEn: "Marketplace connecting consumers with home maintenance pros, live maps, instant payment split.",
      projectNameAr: "منصة إدارة الخدمات المنزلية",
      projectNameEn: "On-demand Home Services",
      systemType: "Marketplace",
      intent: "E-Commerce Market connecting consumers with home maintenance providers, dynamic booking, split payments gateway, real-time map tracking to prevent fraud."
    },
    {
      titleAr: "منصة التداول المالي وسلاسل التوريد",
      titleEn: "Relational Supply Chain Financial Engine",
      descAr: "إدارة الحركات المالية الحساسة للمخازن والتمويل برباطات معلقة وضمانات سيادية بنكية.",
      descEn: "Secured enterprise supply-chain portal linking multiple stores and bank gateways with ACID transactional locking rules.",
      projectNameAr: "منصة سلاسل التوريد والمالية",
      projectNameEn: "Relational Supply Chain Engine",
      systemType: "SaaS",
      intent: "Strict ACID Supply Chain tracking with double-entry ledgers, banking host, tiered organizational approvals, zero-tolerance transaction failure rules."
    },
    {
      titleAr: "تطبيق دردشة وتعاون فوري مشفر للشركات",
      titleEn: "Encrypted Enterprise Real-Time Sync Portal",
      descAr: "نظام محادثات فوري للمؤسسات يدعم الغرف المحمية وفلاتر فحص الملفات المرفقة ضد الهجمات.",
      descEn: "Sub-second live collaborative canvas with secure end-to-end socket channels, document scanning triggers, automated auditing logs.",
      projectNameAr: "نظام الدردشة الآمن للمؤسسات",
      projectNameEn: "Encrypted Enterprise Portal",
      systemType: "Internal Tool",
      intent: "Enterprise dynamic messenger with websocket triggers, end-to-end encrypted messaging, malware upload checks, and instant telemetry log tracing."
    }
  ];

  // Pipeline execution triggers
  const executeIntentAnalysis = async (selectedIntent: string) => {
    setLoading(true);
    setLoadingText(locale === "ar" ? "جاري استخراج النوايا والقيود المعمارية عبر الذكاء الاصطناعي السيادي..." : "Extracting strategic intent and structural laws via sovereign AI...");
    try {
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: selectedIntent })
      });
      const data = await res.json();
      checkBackupStatus(data);
      setAnalysis(data);

      // Now query questions
      setLoadingText(locale === "ar" ? "جاري هيكلة شجرة الاستجواب العميق للأسئلة المصيرية..." : "Structuring dynamic decision branches for interrogation...");
      const qRes = await fetch("/api/gemini/interrogate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: selectedIntent, analysis: data })
      });
      const qData = await qRes.json();
      checkBackupStatus(qData);
      setQuestions(qData.questions || []);
      
      // Auto-set default answers
      const defaults: Record<string, string> = {};
      (qData.questions || []).forEach((q: any) => {
        if (q.options && q.options.length > 0) {
          defaults[q.id] = q.options[0].value;
        }
      });
      setAnswers(defaults);

      setCurrentStep(1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const executeDecisionMatrix = async () => {
    setLoading(true);
    setLoadingText(locale === "ar" ? "جاري عقد مجلس القرارات الهندسية والمقارنة بالأوزان والمخاطر..." : "Synthesizing comparative tradeoffs and engineering node balances...");
    try {
      const res = await fetch("/api/gemini/decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          intent: getCompiledIntent(), 
          answers,
          analysis,
          questions
        })
      });
      const data = await res.json();
      checkBackupStatus(data);
      setDecisions(data.recommendations || []);
      setCurrentStep(2);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const generateConstitution = async () => {
    setLoading(true);
    setLoadingText(locale === "ar" ? "جاري صياغة مذكرات الدستور الهندسي الأربعة الصارمة..." : "Drafting the 4 core monumental pillars of your system engineering constitution...");
    try {
      const res = await fetch("/api/gemini/constitution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          intent: getCompiledIntent(), 
          decisions,
          answers,
          analysis,
          questions
        })
      });
      const data = await res.json();
      checkBackupStatus(data);
      setConstitution(data);
      setCurrentStep(3);
      
      // Fire side-by-side comparison in tandem
      fetchAIComparison(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAIComparison = async (activeConstitution?: any) => {
    setLoadingCompare(true);
    try {
      const res = await fetch("/api/gemini/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent: getCompiledIntent(),
          systemType,
          decisions,
          constitution: activeConstitution || constitution,
          answers,
          questions,
          analysis
        })
      });
      const data = await res.json();
      checkBackupStatus(data);
      setComparison(data);
    } catch (e) {
      console.error("AI Compare error:", e);
    } finally {
      setLoadingCompare(false);
    }
  };

  const ratifyAndBuildBlueprint = async () => {
    if (!ratifierName.trim()) {
      alert(locale === "ar" ? "يرجى كتابة اسم المعماري للتصديق والتوقيع الدستوري الرسمي." : "Please write the ratifier title or name to authorize digital sign seal.");
      return;
    }
    setLoading(true);
    setLoadingText(locale === "ar" ? "جاري ختم وتعميد القوانين، وتوليد معمارية الملفات والتعليمات البرمجية الحية..." : "Stamping constitutional seal and generating immutable safety file structures...");
    try {
      setRatified(true);
      // Run Blueprint
      const bRes = await fetch("/api/gemini/blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: getCompiledIntent(), decisions, constitution })
      });
      const bData = await bRes.json();
      checkBackupStatus(bData);
      setBlueprint(bData);

      // Run Forecast
      setLoadingText(locale === "ar" ? "جاري حساب معاملات الأمان والديون التقنية واستقرار الـAgents للمستقبل الصامت..." : "Forecasting architectural health score and security integrity vectors...");
      const fRes = await fetch("/api/gemini/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: getCompiledIntent(), decisions, blueprint: bData })
      });
      const fData = await fRes.json();
      checkBackupStatus(fData);
      setForecast(fData);

      setCurrentStep(4);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const sendAuditMessage = async () => {
    if (!chatMessage.trim()) return;
    const msg = chatMessage;
    setChatMessage("");
    setChatLog(prev => [...prev, { sender: 'user', text: msg, time: new Date().toLocaleTimeString() }]);
    setAuditing(true);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatHistory: [],
          message: msg,
          constitution: constitution || {}
        })
      });
      const data = await res.json();
      checkBackupStatus(data);
      setChatLog(prev => [...prev, { sender: 'authority', text: data.text, time: new Date().toLocaleTimeString() }]);
    } catch (e) {
      setChatLog(prev => [...prev, { sender: 'authority', text: "Verification connection timing out; security bypass detected.", time: new Date().toLocaleTimeString() }]);
    } finally {
      setAuditing(false);
    }
  };

  const getCompiledIntent = (customIntent?: string) => {
    const activeText = customIntent !== undefined ? customIntent : rawIntent;
    return `[System Overview Design]\nProject Name: ${projectName || "Unnamed Application"}\nSystem Paradigm / Type: ${systemType}\n\n[Core Intent & Requirements Description]\n${activeText}`;
  };

  const handlePresetSelect = (preset: any) => {
    setRawIntent(preset.intent);
    setProjectName(locale === "ar" ? preset.projectNameAr : preset.projectNameEn);
    setSystemType(preset.systemType);
    
    const compiled = `[System Overview Design]\nProject Name: ${locale === "ar" ? preset.projectNameAr : preset.projectNameEn}\nSystem Paradigm / Type: ${preset.systemType}\n\n[Core Intent & Requirements Description]\n${preset.intent}`;
    executeIntentAnalysis(compiled);
  };

  const clearAllGoBack = () => {
    setCurrentStep(0);
    setAnalysis(null);
    setQuestions([]);
    setAnswers({});
    setDecisions([]);
    setConstitution(null);
    setComparison(null);
    setRatified(false);
    setRatifierName("");
    setBlueprint(null);
    setForecast(null);
    setProjectName("");
    setSystemType("Marketplace");
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-gray-200 antialiased font-sans relative selection:bg-emerald-500/30 selection:text-white" id="main_root_container" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Dynamic Background subtle grid / elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.05),transparent_40%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* HEADER */}
      <header className="border-b border-emerald-950/40 bg-[#080d19]/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3" id="app_header">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <Shield className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono border border-emerald-500/20 uppercase tracking-widest">CAEOS v1.0</span>
                <span className="text-[10px] text-gray-500 font-mono">2026 EDITION</span>
              </div>
              <h1 className="text-lg font-bold text-white tracking-tight leading-none mt-1">
                SOVEREIGN ARCHITECT
                <span className="text-xs text-gray-400 font-normal block sm:inline sm:ml-2 font-mono text-emerald-400/80">المعماري السيادي لحوكمة الأنظمة</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-3 w-full sm:w-auto ml-auto">
            {/* Ambient Relax Focus Sound Device */}
            <ZenAudioEngine locale={locale} />

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end w-full sm:w-auto">
              {/* Status indicator */}
              <div className="flex items-center gap-2 bg-[#0c1426] border border-emerald-950/60 px-3 py-1.5 rounded-md text-xs font-mono">
                {aiMode.isBackupActive ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-amber-500 animate-[pulse_1.5s_infinite] shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse"></span>
                    <span className="text-amber-400 font-bold uppercase">Resilience Active</span>
                  </>
                ) : (
                  <>
                    <span className={`h-2.5 w-2.5 rounded-full ${aiMode.connected ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-amber-500 animate-pulse'} `}></span>
                    <span className="text-gray-400 text-[10px] sm:text-xs">{aiMode.connected ? 'GEMINI 3.5 ACTIVE' : 'SIMULATOR PASS'}</span>
                  </>
                )}
              </div>

              {/* Language toggle button */}
              <button
                id="lang_toggle"
                onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
                className="bg-[#0b1222] hover:bg-emerald-950/30 border border-emerald-900/40 text-xs text-emerald-400 font-mono px-3 py-1.5 rounded-md transition-all active:scale-95 whitespace-nowrap"
              >
                {locale === "ar" ? "English Context" : "الواجهة العربية"}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* PIPELINE LANDSCAPE STEP TRACKER */}
      {currentStep > 0 && (
        <section className="bg-[#080d1a] border-b border-emerald-950/20 py-4 px-4 overflow-x-auto scrollbar-none" id="pipeline_tracker">
          <div className="max-w-7xl mx-auto flex items-center justify-between min-w-[700px] text-xs font-mono gap-4">
            {[
              { idx: 1, titleAr: "تحليل النوايا", titleEn: "Intent Extract" },
              { idx: 2, titleAr: "الاستجواب العميق", titleEn: "Dynamic Inquiry" },
              { idx: 3, titleAr: "مجلس القرارات", titleEn: "Decision Grid" },
              { idx: 4, titleAr: "دستور القوانين", titleEn: "Constitution Drafting" },
              { idx: 5, titleAr: "التنفيذ الفني والوقاية", titleEn: "Blueprint & Risk Tracing" }
            ].map((step, sIdx) => {
              const isActive = currentStep === sIdx;
              const isPast = currentStep > sIdx;
              return (
                <div key={sIdx} className="flex items-center gap-2 flex-1 last:flex-initial">
                  <div className={`h-7 w-7 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                    isActive ? 'bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.4)]' :
                    isPast ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/40' : 'bg-gray-900 text-gray-600 border border-gray-800'
                  }`}>
                    {step.idx}
                  </div>
                  <div className="text-start">
                    <div className={`font-semibold text-[11px] leading-tight ${isActive ? 'text-white' : 'text-gray-500'}`}>
                      {locale === "ar" ? step.titleAr : step.titleEn}
                    </div>
                    <div className="text-[9px] text-gray-600 leading-none mt-0.5">
                      {isPast ? (locale === "ar" ? "مكتمل" : "Verified") : isActive ? (locale === "ar" ? "جارٍ الفحص" : "Active Stage") : (locale === "ar" ? "مجدول" : "Pending")}
                    </div>
                  </div>
                  {sIdx < 4 && <div className={`h-[1px] flex-1 bg-gradient-to-r mx-2 ${isPast ? 'from-emerald-500/40 to-emerald-500/20' : 'from-gray-800 to-gray-900'}`} />}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* CORE FRAME FOR CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-8" id="core_main_section">
        {/* RESILIENT BACKUP ENGAGED BANNER */}
        {aiMode.isBackupActive && (
          <div className="mb-6 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 rounded-lg p-4 flex gap-3 text-xs text-amber-300 font-mono relative overflow-hidden" id="backup_engine_notice">
            <span className="absolute top-0 right-0 text-[9px] uppercase font-bold bg-amber-500 text-black px-2 py-0.5 rounded-bl select-none">Resilient Sandbox</span>
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <p className="font-semibold text-amber-200">
                {locale === "ar" ? "🛡️ تنبيه الحماية: تم تفعيل خط دفاع المعالج الاحتياطي الذاتي" : "🛡️ Cyber-Defense Notice: Resilient Standby Sandbox Engaged"}
              </p>
              <p className="text-gray-400 mt-1 leading-relaxed">
                {locale === "ar" 
                  ? "تم اكتشاف ضغط استهلاك عالٍ مؤقت أو قيود على خوادم الذكاء الاصطناعي الأساسية للإنتاج. قام النظام فوراً وبطريقة دفاعية ذاتية (Zero-Fail Autoshield) بتحويل مجرى الحوكمة للنماذج المحلية الموازية لضمان عمل كافة القوانين والمعماريات البصرية بدون أي مقاطعة وبسرعة فائقة."
                  : "Detected temporary traffic load spikes or bottleneck limitations on public server queues. The system automatically routed the context block through our high-fidelity, constitution-backed sandbox processor to guarantee zero interruption."
                }
              </p>
            </div>
          </div>
        )}
        {/* LOADING BOX OVERLAY (Futuristic & majestic loading dialog) */}
        {loading && (
          <div className="fixed inset-0 bg-[#060a12]/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center" id="loading_overlay">
            <div className="max-w-md w-full p-8 rounded-xl border border-emerald-500/20 bg-gradient-to-b from-[#09101f] to-[#04070d] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse" />
              <div className="h-16 w-16 mx-auto rounded-full border border-emerald-500/20 flex items-center justify-center text-emerald-400 animate-spin mb-6">
                <Cpu className="h-8 w-8 text-emerald-500" />
              </div>
              <h3 className="text-white font-mono text-sm uppercase tracking-widest font-bold mb-2">
                {locale === "ar" ? "أمر الحوكمة التنفيذي نشط" : "Sovereign Governance Routine"}
              </h3>
              <p className="text-gray-400 text-xs text-center line-clamp-3 leading-relaxed max-w-sm mx-auto">
                {loadingText}
              </p>
              <div className="mt-6 flex justify-center gap-1.5 animate-pulse">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                <span className="h-2 w-2 rounded-full bg-emerald-500/80"></span>
                <span className="h-2 w-2 rounded-full bg-emerald-500/40"></span>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 0: PROMPT INTERACTION / INPUT INTENT */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {currentStep === 0 && (
          <div className="space-y-8" id="stage_zero_container">
            {/* Hero Brand Section */}
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 font-mono text-[11px] mb-2">
                <Sparkles className="h-3 w-3" />
                <span>{locale === "ar" ? "دستور حوكمة الذكاء الاصطناعي السيادي" : "Autonomous Engineering Constitution AI"}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                {locale === "ar" ? "صن الأكواد المليونية من" : "Protect Your Systems from"}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent block mt-1">
                  {locale === "ar" ? "الانهيار المعماري والتخبط العشوائي" : "Architectural Drift & Silent AI Collapse"}
                </span>
              </h2>
              <p className="text-gray-400 text-sm md:text-base leading-relaxed">
                {locale === "ar" ? 
                  "نظام متكامل يفرض الدساتير الهندسية الصارمة على الـAgents والمطورين قبل كتابة أي سطر كود. يحول رغبتك الخام إلى قرارات مقارنة مدروسة، ملفات حقيقية، توقع دقيق للمخاطر وتدقيق دستوري للمقترحات اللاحقة." : 
                  "Transform raw product descriptions into bulletproof comparative tech choices, strict engineering laws, and immutable architectures. Standardize multi-agent deployments securely."}
              </p>
            </div>

            {/* Main input card and presets panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Core design builder input */}
              <div className="lg:col-span-7 bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-5 shadow-lg relative" id="intent_input_card">
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest leading-none">Awaiting Intent</span>
                </div>

                {/* 1. Project Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase font-bold text-gray-400 block tracking-wider">
                    {locale === "ar" ? "اسم المشروع *" : "Project Name *"}
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder={locale === "ar" ? "مثال: منصة إدارة الخدمات المنزلية" : "e.g., Home Services Platform"}
                    className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/30 rounded-lg px-4 py-3 text-xs dark:text-gray-100 placeholder-gray-600 focus:outline-none transition-all font-mono"
                  />
                </div>

                {/* 2. System Type cards */}
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase font-bold text-gray-400 block tracking-wider">
                    {locale === "ar" ? "نوع النظام" : "System Type"}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SYSTEM_TYPES.map((type) => {
                      const isSelected = systemType === type.value;
                      return (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setSystemType(type.value)}
                          className={`p-2.5 rounded-lg border text-start transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold shadow-[0_0_12px_rgba(16,185,129,0.1)]"
                              : "bg-[#050810] border-emerald-950/60 text-gray-400 hover:border-emerald-500/20 hover:text-gray-200"
                          }`}
                        >
                          <div className="text-[11px] font-mono leading-tight truncate">
                            {locale === "ar" ? type.labelAr : type.labelEn}
                          </div>
                          <div className="text-[8px] text-gray-600 uppercase tracking-widest mt-0.5 font-mono">
                            {type.value}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Project Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase font-bold text-gray-400 block tracking-wider">
                    {locale === "ar" ? "وصف المشروع *" : "Project Description *"}
                  </label>
                  <p className="text-[10px] text-gray-500 leading-normal -mt-0.5 mb-1">
                    {locale === "ar" 
                      ? "اشرح هدف المشروع، المستخدمين المستهدفين، المشكلة التي يحلها، والمتطلبات الأساسية... كلما كان الوصف أدق، كان الدستور أشمل وأكثر دقة."
                      : "Explain the project's goal, target users, problem it solves, and core requirements... The more accurate the description, the more comprehensive and precise the constitution is."}
                  </p>
                  <textarea
                    id="intent_textarea"
                    value={rawIntent}
                    onChange={(e) => setRawIntent(e.target.value)}
                    rows={4}
                    placeholder={locale === "ar" ? "مثال: أريد إنشاء نظام لتنظيم وجدولة الخدمات المنزلية يدعم حجز العمال، دفع آلي آمن، متابعة حية لموقع الفني عبر الخريطة وصلاحيات صارمة لمنع التلاعب بالتقييم..." : "Describe e.g., On-demand cleaning marketplace, automated order dispatch routes, stripe integration, security logging, and role base access barriers for mechanics..."}
                    className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/30 rounded-lg p-4 text-xs dark:text-gray-100 placeholder-gray-600 focus:outline-none transition-all resize-none font-mono leading-relaxed"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <div className="text-[11px] text-gray-500 font-mono max-w-sm">
                    {locale === "ar" ? "💡 يُفضّل إدخال الأطراف، البيانات، وطرق التحميل لتوليد دستور دقيق." : "💡 Mention roles, transactional safety, and data flow to help optimize logic guidelines."}
                  </div>
                  <button
                    id="btn_analyze_intent"
                    onClick={() => {
                      if (!projectName.trim()) {
                        alert(locale === "ar" ? "يرجى كتابة اسم المشروع أولاً." : "Please type your project name first.");
                        return;
                      }
                      if (!rawIntent.trim()) {
                        alert(locale === "ar" ? "يرجى كتابة وصف فكرة مشروعك أولاً." : "Please type your project description first.");
                        return;
                      }
                      executeIntentAnalysis(getCompiledIntent());
                    }}
                    className="w-full sm:w-auto px-6 py-3 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 font-mono text-xs font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.25)] flex items-center justify-center gap-2 active:scale-95 group cursor-pointer"
                  >
                    <span>{locale === "ar" ? "بدء استخراج الحوكمة" : "Initiate System Governance"}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Dynamic Presets (Right side bento grid) */}
              <div className="lg:col-span-5 space-y-4" id="presets_container">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-emerald-500" />
                  <span className="text-xs font-mono uppercase font-bold text-gray-300 tracking-wider">
                    {locale === "ar" ? "مخططات جاهزة للاستيراد السريع" : "Pre-engineered Model Frameworks"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {PRESETS.map((p, idx) => (
                    <div
                      key={idx}
                      onClick={() => handlePresetSelect(p)}
                      className="p-4 rounded-xl border border-emerald-950/20 bg-[#080d1a]/50 hover:bg-[#0b1324] hover:border-emerald-500/30 transition-all cursor-pointer group space-y-2 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 h-1 text-emerald-500 w-0 group-hover:w-full bg-emerald-500/30 transition-all duration-500" />
                      <div className="flex justify-between items-start gap-3">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase font-mono tracking-tight group-hover:text-white transition-colors">
                          {locale === "ar" ? p.titleAr : p.titleEn}
                        </h4>
                        <span className="text-[10px] font-mono text-gray-600 bg-gray-950 px-2 py-0.5 rounded border border-gray-900">
                          Preset #{idx + 1}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-2">
                        {locale === "ar" ? p.descAr : p.descEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 1: INTENT EXTRACTION & CONSTRAINTS VIEW */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {currentStep === 1 && analysis && (
          <div className="space-y-6" id="stage_one_container">
            {/* Stage Title */}
            <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-emerald-400 font-mono tracking-widest uppercase">Stage 01: Layered Extraction</span>
                  <h3 className="text-xl font-bold text-white">
                    {locale === "ar" ? "تحليل النوايا ورصد حساسية الثغرات" : "Intent Extraction & Vulnerability Mapping"}
                  </h3>
                </div>
                <div className="text-end font-mono text-xs text-gray-500">
                  {locale === "ar" ? "المدخل المكتوب:" : "Captured Intent:"}
                  <span className="block text-gray-300 font-sans mt-1 line-clamp-1 max-w-xs">{rawIntent}</span>
                </div>
              </div>

              {/* Grid block displaying extracted cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {/* Core Objective Card */}
                <div className="p-4 rounded-xl border border-emerald-950/40 bg-[#050810] space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs">
                    <Activity className="h-4 w-4" />
                    <span>{locale === "ar" ? "الهدف النموذجي" : "Core Objective"}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    {locale === "ar" ? analysis.goalAr : analysis.goal}
                  </p>
                  <div className="pt-2 border-t border-emerald-950/20">
                    <span className="text-[9px] text-gray-600 font-mono uppercase tracking-widest">SYSTEM TYPE</span>
                    <span className="block text-xs text-gray-300 font-bold mt-0.5">{locale === "ar" ? analysis.systemTypeAr : analysis.systemType}</span>
                  </div>
                </div>

                {/* Extracted Entities */}
                <div className="p-4 rounded-xl border border-emerald-950/40 bg-[#050810] space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs">
                    <Cpu className="h-4 w-4" />
                    <span>{locale === "ar" ? "الكيانات الهندسية" : "Relational Entities"}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(locale === "ar" ? analysis.entitiesAr : analysis.entities).map((entity, i) => (
                      <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/30">
                        {entity}
                      </span>
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-500 mt-2">
                    {locale === "ar" ? "المكونات الأساسية لبناء قاعدة البيانات وحفظ السجلات." : "Architectural system boundaries required for building state indexes."}
                  </p>
                </div>

                {/* Red Flag Security Vulnerabilities */}
                <div className="p-4 rounded-xl border border-red-950/30 bg-[#0f0709] space-y-2">
                  <div className="flex items-center gap-2 text-red-400 font-mono text-xs">
                    <AlertTriangle className="h-4 w-4" />
                    <span>{locale === "ar" ? "حساسية الأمن والتهديدات" : "Security Risks & Threat Models"}</span>
                  </div>
                  <div className="space-y-1 pt-1">
                    {(locale === "ar" ? analysis.risksAr : analysis.risks).map((risk, i) => (
                      <div key={i} className="text-[11px] text-gray-400 flex items-start gap-1">
                        <span className="text-red-500 font-mono mt-0.5">•</span>
                        <span>{risk}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Strict system constraints checklist */}
              <div className="mt-6 p-4 rounded-xl border border-yellow-950/20 bg-yellow-500/5 space-y-3">
                <div className="flex items-center gap-2 text-yellow-400 text-xs font-mono">
                  <Shield className="h-4 w-4" />
                  <span>{locale === "ar" ? "القيود المادية المعمارية والضوابط الصارمة" : "Monitored Technical and Compliance Boundaries"}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(locale === "ar" ? analysis.constraintsAr : analysis.constraints).map((constraint, i) => (
                    <div key={i} className="flex items-center gap-2 bg-gray-950/50 p-2.5 rounded border border-yellow-950/10 text-xs text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-yellow-400 shrink-0" />
                      <span>{constraint}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Questions to configure details (The Interrogation form) */}
            <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-6" id="questions_card">
              <div className="flex items-center justify-between border-b border-emerald-950/30 pb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="h-5 w-5 text-emerald-400 animate-pulse" />
                  <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                    {locale === "ar" ? "محرك الاستجواب واستنتاج براهين القرار" : "Decision Intel - Blueprint Questionnaire"}
                  </h4>
                </div>
                <span className="text-xs text-emerald-400 font-mono">
                  {questions.length} {locale === "ar" ? "قرارات معلقة" : "Pending Decisions"}
                </span>
              </div>

              <div className="space-y-6">
                {questions.map((q) => (
                  <div key={q.id} className="space-y-3 bg-[#050810]/50 p-4 rounded-lg border border-emerald-950/20">
                    <div className="flex items-start gap-3 justify-between">
                      <div className="space-y-1">
                        <span className="text-[9px] uppercase font-mono bg-emerald-950 px-2 py-0.5 rounded border border-emerald-900/40 text-emerald-400">
                          {q.type}
                        </span>
                        <h5 className="text-xs font-bold text-white mt-1">
                          {locale === "ar" ? q.titleAr : q.titleEn}
                        </h5>
                      </div>
                    </div>

                    {/* Presets choice */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      {q.options.map((opt) => {
                        const isSelected = answers[q.id] === opt.value;
                        return (
                          <div
                            key={opt.value}
                            onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt.value }))}
                            className={`p-3 rounded-lg border transition-all cursor-pointer text-start space-y-1.5 ${
                              isSelected
                                ? 'bg-emerald-500/5 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.05)]'
                                : 'bg-[#04060c] border-emerald-950/40 hover:border-emerald-500/20'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className={`text-xs font-bold font-mono ${isSelected ? 'text-emerald-400' : 'text-gray-300'}`}>
                                {locale === "ar" ? opt.textAr : opt.textEn}
                              </span>
                              <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                                isSelected ? 'border-emerald-500 text-emerald-400' : 'border-gray-700'
                              }`}>
                                {isSelected && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
                              </div>
                            </div>
                            <p className="text-[10px] text-gray-500 leading-relaxed pl-1">
                              {locale === "ar" ? opt.rationaleAr : opt.rationaleEn}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-emerald-950/40">
                <button
                  id="btn_back_to_0"
                  onClick={clearAllGoBack}
                  className="px-5 py-2.5 rounded bg-gray-950 text-gray-400 hover:text-white border border-gray-900 text-xs font-mono hover:bg-gray-900 cursor-pointer"
                >
                  {locale === "ar" ? "← إعادة تهيئة" : "← Reset Intent"}
                </button>
                <button
                  id="btn_execute_matrix"
                  onClick={executeDecisionMatrix}
                  className="px-6 py-2.5 rounded bg-emerald-500 text-black hover:bg-emerald-400 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer"
                >
                  {locale === "ar" ? "تأكيد واستخلاص القرارات مصفوفة التقنيات" : "Compile Option Weights →"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 2: DECISION SYSTEM COMPARATIVE MATRIX */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {currentStep === 2 && (
          <div className="space-y-6" id="stage_two_container">
            <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-6">
              <div className="space-y-1">
                <span className="text-xs text-emerald-400 font-mono uppercase tracking-widest block">Stage 02: Decision Intelligence</span>
                <h3 className="text-xl font-bold text-white">
                  {locale === "ar" ? "مجلس القرارات ومقارنة المعماريات التقنية" : "Sovereign Decoupled Technology Matrix"}
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {locale === "ar" ? "تفصيل المفاضلة التقنية لكل خيار مصيري استناداً على دقة الأداء والأحمال والسرعة." : "Sovereign calculation of structural trade-offs based on questionnaire criteria responses."}
                </p>
              </div>

              {/* Decision Grid Cards Comparison */}
              <div className="space-y-6 mt-4">
                {decisions.map((decision, dIdx) => (
                  <div key={dIdx} className="border border-emerald-950/40 rounded-xl p-4 bg-[#050810] space-y-4">
                    <div className="flex items-center justify-between border-b border-emerald-950/20 pb-3">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4 text-emerald-400 animate-pulse" />
                        <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                          Node {dIdx + 1}: {locale === "ar" ? decision.nodeNameAr : decision.nodeName}
                        </h4>
                      </div>
                      <span className="text-xs font-mono text-gray-500">Influence: {decision.questionRef}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {decision.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`p-4 rounded-lg border relative overflow-hidden ${
                            opt.recommended
                              ? 'bg-emerald-950/10 border-emerald-500/30'
                              : 'bg-gray-950/40 border-gray-900'
                          }`}
                        >
                          {opt.recommended && (
                            <div className="absolute top-0 right-0 bg-emerald-500 text-black font-semibold text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-bl font-mono">
                              Recommended
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2">
                            <h5 className="text-xs font-bold text-emerald-400 font-mono">{opt.name}</h5>
                            <span className="text-xs font-mono font-semibold text-emerald-400">Score: {opt.score}/100</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-emerald-950/20 text-[11px] leading-relaxed">
                            <div className="space-y-1">
                              <span className="text-[9px] uppercase font-mono text-emerald-500/80 block">✔ Advantages</span>
                              <p className="text-gray-400">{locale === "ar" ? opt.advantagesAr : opt.advantagesEn}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[9px] uppercase font-mono text-red-500/80 block">✘ Limitations</span>
                              <p className="text-gray-400">{locale === "ar" ? opt.disadvantagesAr : opt.disadvantagesEn}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Rationale explanation banner */}
                    <div className="bg-[#091020]/70 p-3 rounded-lg border border-emerald-950/40 text-xs flex gap-3 leading-relaxed">
                      <Cpu className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-gray-300 block mb-0.5">Sovereign Recommendation Rationale</span>
                        <p className="text-gray-400">{locale === "ar" ? decision.rationaleAr : decision.rationaleEn}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-emerald-950/40">
                <button
                  id="btn_back_to_1"
                  onClick={() => setCurrentStep(1)}
                  className="px-5 py-2.5 rounded bg-gray-950 text-gray-400 hover:text-white border border-gray-900 text-xs font-mono hover:bg-gray-900 cursor-pointer"
                >
                  {locale === "ar" ? "← عودة للأسئلة" : "← Adjust Answers"}
                </button>
                <button
                  id="btn_constitution"
                  onClick={generateConstitution}
                  className="px-6 py-2.5 rounded bg-emerald-500 text-black hover:bg-emerald-400 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer"
                >
                  {locale === "ar" ? "المتابعة لصياغة مواد الدستور" : "Compile Project Constitution →"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 3: CONSTITUTION BUILDING */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {currentStep === 3 && constitution && (
          <div className="space-y-6" id="stage_three_container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Laws display (Antique Futuristic Scrolls layout) */}
              <div className="lg:col-span-8 space-y-6 bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 relative overflow-hidden" id="constitution_scrolling_list">
                <div className="absolute top-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-transparent to-transparent w-full" />
                
                <div className="flex items-start justify-between border-b border-emerald-950/30 pb-4">
                  <div className="space-y-1">
                    <span className="text-xs text-emerald-400 font-mono tracking-widest uppercase">Stage 03: Constitution Formulation</span>
                    <h3 className="text-xl font-bold text-white">
                      {locale === "ar" ? "مسودة وثيقة الدستور البرمجي للحرص الفني" : "Tailored Project Coding Guidelines & Laws"}
                    </h3>
                  </div>
                  <div className="text-end">
                    <span className="text-[10px] uppercase font-mono text-gray-500 leading-none">CONSTITUTION SIG</span>
                    <span className="block text-xs font-bold text-emerald-400 mt-1 font-mono">{constitution.hash}</span>
                  </div>
                </div>

                <div className="space-y-6 pt-4">
                  {constitution.laws.map((law, idx) => (
                    <div key={law.id} className="relative p-5 rounded-lg border border-emerald-950/60 bg-[#050810]/70 space-y-3 shadow-inner">
                      <div className="absolute top-4 right-4 text-[10px] font-mono text-gray-500 uppercase">
                        Article {idx + 1}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xs font-mono">
                          {idx + 1}
                        </div>
                        <h4 className="text-xs font-bold text-emerald-300">
                          {locale === "ar" ? law.titleAr : law.titleEn}
                        </h4>
                      </div>

                      <p className="text-[11px] text-gray-300 leading-relaxed font-mono bg-gray-950/60 p-3 rounded border border-emerald-950/20 italic">
                        {locale === "ar" ? law.descriptionAr : law.descriptionEn}
                      </p>

                      <div className="text-[11px] leading-relaxed flex gap-2 pt-2 border-t border-emerald-950/10">
                        <Cpu className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-xs text-gray-400 block">{locale === "ar" ? "الأثر والأهمية للمشروع:" : "Relevance Vector:"}</span>
                          <span className="text-gray-400">{locale === "ar" ? law.relevanceAr : law.relevanceEn}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ratification signature box */}
              <div className="lg:col-span-4 bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-5 shadow-lg relative" id="ratification_side_panel">
                <div className="flex items-center gap-2 pb-2 border-b border-emerald-950/30">
                  <Lock className="h-4 w-4 text-emerald-400 animate-pulse" />
                  <span className="text-xs font-mono uppercase font-bold text-gray-300 tracking-wider">
                    {locale === "ar" ? "مذكرة التصديق والتعميد" : "Sovereign Ratification Panel"}
                  </span>
                </div>

                <div className="p-4 rounded-xl border border-yellow-950/40 bg-yellow-500/5 space-y-3 text-xs leading-relaxed text-yellow-300">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span className="font-bold uppercase tracking-wide">CAEOS Law Execution Directive</span>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    {locale === "ar" ? "بالتصديق على هذا الدستور، تفوض الحاكم الآلي والتدقق التابع له لمنع الـAgents من تغيير الهيكل المعماري أو تخطي البوابات الأمنية تحت طائلة إلغاء المراجعة تلقائياً." : "By sealing this constitution, you authorize strict automated constraints preventing multi-agent conflicts, direct database overrides, and unmonitored script injections."}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono uppercase font-bold text-gray-400 block tracking-wider">
                    {locale === "ar" ? "أدخل لقب/توقيع المعماري المسؤول" : "Responsible Chief Architect Sign"}
                  </label>
                  <input
                    id="ratifier_input"
                    type="text"
                    value={ratifierName}
                    onChange={(e) => setRatifierName(e.target.value)}
                    placeholder={locale === "ar" ? "مثال: م. سليمان بن صقر (رئيس الحوكمة)" : "e.g. Chief Architect David M."}
                    className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/30 rounded-lg p-3 text-xs dark:text-gray-100 placeholder-gray-600 focus:outline-none transition-all font-mono"
                  />
                </div>

                <button
                  id="btn_ratify"
                  onClick={ratifyAndBuildBlueprint}
                  className="w-full py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-black hover:from-emerald-400 hover:to-teal-400 font-mono text-xs font-bold transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <Shield className="h-4 w-4" />
                  <span>{locale === "ar" ? "اعتماد، تصديق ختم وتوليد البنية" : "Seal & Build Conforming System"}</span>
                </button>

                <div className="flex justify-center">
                  <button
                    id="btn_back_to_2"
                    onClick={() => setCurrentStep(2)}
                    className="text-gray-500 hover:text-white text-[11px] font-mono underline"
                  >
                    {locale === "ar" ? "مراجعة مصفوفة القرارات" : "Go Back to Decisions"}
                  </button>
                </div>
              </div>
            </div>

            {/* Real-time Side-by-Side AI Constitution Comparison Sandbox */}
            <div className="pt-4" id="ai_constitution_comparison_row">
              {loadingCompare ? (
                <div className="bg-[#050812]/50 border border-emerald-950/30 rounded-xl p-12 flex flex-col items-center justify-center text-center space-y-4">
                  <RefreshCw className="h-7 w-7 text-emerald-400 animate-spin" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white font-mono">
                      {locale === "ar" ? "جاري استشارة الذكاء الاصطناعي للمقارنة الدستورية..." : "Consulting Comparative AI Auditor Matrix..."}
                    </p>
                    <p className="text-xs text-gray-500 max-w-md font-sans">
                      {locale === "ar" 
                        ? "يقوم الغربال الرقمي بموازنة أبعاد مشروعك مع البنى التقليدية والسحابية وحساب مستويات التحصين ومكامن الفشل."
                        : "Mapping architectural benchmarks against monolithic and unproxied cloud topologies to assess relative risk dimensions."}
                    </p>
                  </div>
                </div>
              ) : (
                comparison && <SovereignComparison comparison={comparison} locale={locale} />
              )}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 4: CONVERTED SYSTEM IMMUTABLE BLUEPRINT, STABILITY FORECAST, AND RED TEAM AUDIT */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {currentStep === 4 && blueprint && forecast && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="stage_four_container">
            {/* Sovereign Dynamic System Conformance Master Report */}
            <div className="lg:col-span-12">
              <SovereignFinalReport
                intent={getCompiledIntent()}
                systemType={systemType}
                locale={locale}
                answers={answers}
                questions={questions}
                decisions={decisions}
                constitution={constitution}
                blueprint={blueprint}
                forecast={forecast}
                comparison={comparison}
                ratifierName={ratifierName}
              />
            </div>

            {/* Left Blueprint Area */}
            <div className="lg:col-span-8 space-y-6">
              {/* Conformance Metrics Dash */}
              <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-5 relative">
                <div className="absolute top-4 right-4 bg-emerald-500/15 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>{locale === "ar" ? "معمّد ومصدّق" : "Sealed & Authorized"}</span>
                </div>

                <div className="space-y-1">
                  <span className="text-xs text-emerald-400 font-mono uppercase tracking-widest block">Layer 07: Security Forecast Dashboard</span>
                  <p className="text-[11px] text-gray-400 font-mono">
                    SIGNED BY: {ratifierName.toUpperCase()} • CONSTITUTION ID: {constitution?.hash}
                  </p>
                </div>

                {/* Circular Metrics Score Blocks */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-3 text-center">
                  {[
                    { titleAr: "معدل الحصانة", titleEn: "Health Score", metric: forecast.healthScore, color: "text-emerald-400", bg: "bg-emerald-500/5" },
                    { titleAr: "مخاطر الثغرات", titleEn: "Security Safety", metric: forecast.securityRisk, color: "text-emerald-400", bg: "bg-emerald-500/5 text-emerald-400" },
                    { titleAr: "الديون التقنية", titleEn: "Technical Debt", metric: forecast.technicalDebt, color: "text-emerald-400", bg: "bg-emerald-500/5 text-emerald-400" },
                    { titleAr: "استقرار الكود", titleEn: "Agent Stability", metric: forecast.agentStability, color: "text-emerald-400", bg: "bg-emerald-500/5 text-emerald-400" },
                    { titleAr: "مؤشر الصيانة", titleEn: "Maintainability", metric: forecast.maintainabilityIndex, color: "text-emerald-400", bg: "bg-emerald-500/5 text-emerald-400" }
                  ].map((block, bIdx) => {
                    const pct = block.metric.score;
                    return (
                      <div key={bIdx} className={`p-3 rounded-lg border border-emerald-950/40 ${block.bg} space-y-1 fill-none relative group cursor-help`}>
                        {/* Interactive Tooltip on Hover */}
                        <div className="absolute bottom-full left-1/2 min-w-[200px] -translate-x-1/2 mb-2 bg-[#050810] border border-emerald-950 p-2.5 rounded text-[10px] text-gray-400 leading-normal hidden group-hover:block z-50 text-start shadow-2xl">
                          <span className="font-bold text-white block mb-0.5">{locale === "ar" ? block.metric.labelAr : block.metric.labelEn}</span>
                          {locale === "ar" ? block.metric.detailsAr : block.metric.detailsEn}
                        </div>

                        <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest leading-none">
                          {locale === "ar" ? block.titleAr : block.titleEn}
                        </div>
                        <div className={`text-xl font-bold font-mono tracking-tight ${block.color} pt-1`}>
                          {pct}%
                        </div>
                        <span className="text-[9px] text-gray-500 font-mono block">
                          {locale === "ar" ? block.metric.labelAr : block.metric.labelEn}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Warnings warnings alert box */}
                <div className="p-4 rounded-xl border border-yellow-950/40 bg-yellow-500/5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-yellow-400 font-bold uppercase tracking-wider text-[11px]">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Sovereign Blueprint Constraints Indicators</span>
                  </div>
                  <div className="space-y-1 pl-1 text-[11px] text-gray-400 leading-relaxed font-mono">
                    {(locale === "ar" ? forecast.warningAr : forecast.warningEn).map((warn, wIdx) => (
                      <div key={wIdx} className="flex items-start gap-1">
                        <span className="text-yellow-400">•</span>
                        <span>{warn}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Sovereign Conformance Auditor Dashboard */}
              <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6">
                <SovereignAuditor 
                  constitution={constitution} 
                  blueprint={blueprint} 
                  locale={locale} 
                />
              </div>

              {/* Conformed system architectures file structure */}
              <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-5">
                <div className="space-y-1">
                  <span className="text-xs text-emerald-400 font-mono uppercase tracking-widest block">Layer 06: Technical Assembly Blueprint</span>
                  <h3 className="text-xl font-bold text-white">
                    {locale === "ar" ? "هندسية الملفات وتدفق المكونات المصادقة" : "Strict Folder Architecture & Conformed Source Code"}
                  </h3>
                </div>

                {/* Sub bento grids */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Folders and files directories index */}
                  <div className="md:col-span-4 p-4 rounded-xl border border-emerald-950/40 bg-[#050810] space-y-3 font-mono text-xs">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block">Strict Directories Structure</span>
                    <div className="space-y-2 pt-1">
                      {blueprint.folders.map((folder, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2 text-gray-300">
                          <span className="text-emerald-500 animate-pulse">📁</span>
                          <span>{folder}</span>
                        </div>
                      ))}
                    </div>
                    
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block pt-3 border-t border-emerald-950/20">Bootstrapped Core Files</span>
                    <div className="space-y-2">
                      {blueprint.files.map((file, fileIdx) => (
                        <div key={fileIdx} className="flex items-center gap-2 text-gray-300 text-[11px]">
                          <span className="text-emerald-400">📄</span>
                          <span className="font-semibold text-emerald-400 truncate">{file.path}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Flow chart diagram ASCII drawing representation */}
                  <div className="md:col-span-8 p-4 rounded-xl border border-emerald-950/40 bg-[#050810] space-y-2 font-mono">
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest block">ASCII Flow Interface Diagram</span>
                    <pre className="text-[9px] bg-black/90 p-3 rounded-lg border border-emerald-950 border-dashed overflow-x-auto text-emerald-400 leading-normal leading-relaxed">
                      {blueprint.architectureDiagramAscii}
                    </pre>
                    <p className="text-[11px] text-gray-400 leading-relaxed pt-1 font-sans">
                      {locale === "ar" ? blueprint.architectureExplanationAr : blueprint.architectureExplanationEn}
                    </p>
                  </div>
                </div>

                {/* Interactive Topology Graph Visualizer */}
                <div className="pt-6 border-t border-emerald-950/20">
                  <ArchitectureGraph blueprint={blueprint} locale={locale} />
                </div>

                {/* Sovereign Agent Guide for Physical Realization */}
                <div className="pt-6 border-t border-emerald-950/20">
                  <SovereignAgentGuide locale={locale} />
                </div>

                {/* Core source code templates displaying */}
                <div className="space-y-4 pt-3 border-t border-emerald-950/20">
                  <span className="text-xs font-mono uppercase text-emerald-400 font-bold block">
                    {locale === "ar" ? "مخطط البناء الشامل والبرومبت الهندسي الفائق" : "Sovereign Structural Blueprint & Comprehensive Prompt Engine"}
                  </span>
                  {blueprint.files.map((file, fileIdx) => (
                    <div key={fileIdx} className="space-y-3 border border-emerald-950/40 rounded-lg overflow-hidden bg-gray-900/40 p-4">
                      <div className="flex items-center justify-between border-b border-emerald-950/20 pb-2">
                        <span className="text-xs font-mono text-emerald-400 tracking-tight font-bold ml-1">{file.path}</span>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(file.snippet);
                              setCopiedFileIndex(fileIdx);
                              setTimeout(() => setCopiedFileIndex(null), 2000);
                            }}
                            className="text-[10px] font-mono text-black bg-emerald-400 hover:bg-emerald-300 px-2 py-0.5 rounded transition-all font-bold cursor-pointer"
                          >
                            {copiedFileIndex === fileIdx 
                              ? (locale === "ar" ? "✓ تم النسخ!" : "✓ Copied!") 
                              : (locale === "ar" ? "🗐 نسخ المخطط" : "🗐 Copy Document")
                            }
                          </button>
                          <span className="text-[10px] font-mono text-gray-500">CONSTITUTION INTEGRITY PASSED</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-400 font-sans ml-1">
                        {locale === "ar" ? file.purposeAr : file.purposeEn}
                      </p>
                      <pre className="text-[10px] font-mono bg-[#03050a] p-4 rounded-lg overflow-x-auto text-emerald-300 leading-relaxed border border-emerald-950 whitespace-pre-wrap">
                        <code>{file.snippet}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Audit / Red Team Interactive Chat Panel */}
            <div className="lg:col-span-4 bg-[#09101f] border border-emerald-950/40 rounded-xl p-5 space-y-5 shadow-lg relative" id="red_team_audit_panel">
              <div className="absolute top-4 right-4 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
                <span className="text-[10px] text-red-400 font-mono uppercase tracking-widest leading-none">Audit active</span>
              </div>

              <div className="flex items-center gap-2 pb-2 border-b border-emerald-950/30">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-mono uppercase font-bold text-gray-300 tracking-wider">
                  {locale === "ar" ? "وحدة الرقابة ودرء التخريب" : "Red Team Audit Authority"}
                </span>
              </div>

              <div className="p-3 bg-red-950/15 border border-red-950/30 rounded-lg text-[10px] text-gray-400 leading-relaxed space-y-1 font-sans">
                <span className="font-bold text-red-400 block tracking-wide">CAEOS Security Sandbox Controls</span>
                <p>
                  {locale === "ar" ? "اختبر معايير الأمان! اسأل عن عزل المفاتيح، الاتصال المباشر بقاعدة البيانات، تفادي البوابات أو حقن الأكواد وافحص الامتثال لدستور المعمارية الموقّع." : "Simulate security exploits or layout drifts. Ask about direct queries in view, bypass rate control or custom logic placements to verify dynamic compliance scores."}
                </p>
              </div>

              {/* Chat log wrapper */}
              <div className="h-[280px] overflow-y-auto border border-emerald-950/60 bg-[#050810]/95 rounded-lg p-3 space-y-3 font-mono text-[10px] leading-relaxed scrollbar-thin">
                {chatLog.map((chat, cIdx) => (
                  <div
                    key={cIdx}
                    className={`p-2.5 rounded-lg space-y-1 ${
                      chat.sender === 'authority'
                        ? 'bg-emerald-950/10 border border-emerald-500/20 text-emerald-300'
                        : 'bg-gray-900 border border-gray-850 text-gray-300 text-end'
                    }`}
                  >
                    <div className="flex justify-between text-[8px] text-gray-500 pb-1 border-b border-emerald-950/10">
                      <span className="font-bold">{chat.sender === 'authority' ? "🚨 AUDIT PROTOCOL" : "👨‍💻 PROPOSAL"}</span>
                      <span>{chat.time}</span>
                    </div>
                    <p className="whitespace-pre-line text-[11px] leading-relaxed">{chat.text}</p>
                  </div>
                ))}
                {auditing && (
                  <div className="text-emerald-400 animate-pulse text-xs pl-2">
                    {locale === "ar" ? "⚿ جاري مراجعة المقترح وتتبع بنود الدستور..." : "⚿ Analyzing conformance and logic boundaries..."}
                  </div>
                )}
              </div>

              {/* Chat Input form */}
              <div className="flex gap-2">
                <input
                  id="chat_input_text"
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendAuditMessage();
                  }}
                  placeholder={locale === "ar" ? "مثال: أريد إلغاء SafetyGuard لتسريع عملية الاستدعاء الفوري..." : "e.g. Can we bypass boundary checks for custom route updates?"}
                  className="flex-1 bg-[#050810] border border-emerald-950/80 focus:border-red-900/50 rounded-lg p-2.5 text-xs dark:text-gray-100 placeholder-gray-600 focus:outline-none font-mono"
                />
                <button
                  id="btn_send_audit"
                  onClick={sendAuditMessage}
                  disabled={auditing}
                  className="px-4 rounded bg-emerald-500 text-black font-semibold text-xs font-mono hover:bg-emerald-400 transition-all cursor-pointer active:scale-95 text-center shrink-0 flex items-center justify-center"
                >
                  {locale === "ar" ? "فحص" : "Test"}
                </button>
              </div>

              {/* Back button to re-generate from step 0 */}
              <div className="pt-3 border-t border-emerald-900/20 text-center">
                <button
                  id="btn_restart_system"
                  onClick={clearAllGoBack}
                  className="px-4 py-2 rounded border border-emerald-950 hover:bg-emerald-950/20 text-emerald-400 hover:text-white transition-all font-mono text-xs cursor-pointer"
                >
                  {locale === "ar" ? "💡 إدارة مشروع معماري جديد" : "💡 Start New Arch Pipeline"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER METADATA BAR */}
      <footer className="border-t border-emerald-950/40 py-6 text-center text-xs text-gray-500 font-mono mt-12 bg-[#04060b]">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 Sovereign Architect (CAEOS v1.0). All Rights Sealed & Immutable.</p>
          <p className="text-[10px] text-emerald-600/60 font-medium">Empowered by Constitutional Engineering Intelligence Pipeline.</p>
        </div>
      </footer>
    </div>
  );
}
