import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Zap, ArrowRight, Mic, MicOff, Sparkles, Search, Trash2,
  FileCode, ChevronDown, ChevronUp, CheckCircle, Loader2,
  Shield, Cpu, X, Clock, Star
} from "lucide-react";

// ─── SYSTEM TYPES ─────────────────────────────────────────────────────────────
const SYSTEM_TYPES = [
  { value: "Marketplace", labelAr: "منصة تجارية",        labelEn: "Marketplace",       icon: "🛒" },
  { value: "SaaS",        labelAr: "برمجيات كخدمة",       labelEn: "SaaS App",          icon: "☁️" },
  { value: "Mobile App",  labelAr: "تطبيق جوال",          labelEn: "Mobile App",        icon: "📱" },
  { value: "AI System",   labelAr: "نظام ذكاء اصطناعي",   labelEn: "AI System",         icon: "🤖" },
  { value: "E-Commerce",  labelAr: "تجارة إلكترونية",     labelEn: "E-Commerce",        icon: "🏪" },
  { value: "Internal Tool",labelAr: "أداة داخلية",        labelEn: "Internal Tool",     icon: "🔧" },
  { value: "API Platform", labelAr: "منصة API",           labelEn: "API Platform",      icon: "🔌" },
  { value: "Other",       labelAr: "أخرى",                labelEn: "Other",             icon: "💡" },
];

// ─── 12 RICH QUICK-START TEMPLATES ────────────────────────────────────────────
const TEMPLATES = [
  {
    icon: "🛒", accent: "#10b981",
    titleAr: "سوق الخدمات المنزلية الفوري",
    titleEn: "On-demand Home Services Platform",
    tagAr: "سوق تجاري", tagEn: "Marketplace",
    systemType: "Marketplace",
    projectNameAr: "منصة إدارة الخدمات المنزلية",
    projectNameEn: "Home Services Marketplace",
    intentAr: "أريد إنشاء سوق إلكتروني يربط العملاء بمزودي الخدمات المنزلية (سباكة، كهرباء، نظافة). يجب أن يدعم حجز العمال بالتوقيت المطلوب، بوابة دفع آمنة مع تقسيم العمولة، تتبع حي لموقع الفني عبر GPS، نظام تقييم وتعليقات مضاد للتلاعب، لوحة تحكم للعمال والعملاء والمشرفين، إشعارات فورية عبر SMS وPush، ومنع الحجز المزدوج عبر قفل قاعدة البيانات.",
    intentEn: "An on-demand home services marketplace connecting clients with vetted professionals (plumbing, electrical, cleaning). Must support real-time booking with slot-locking, Stripe split payment with commission handling, live GPS tracking for technicians, anti-manipulation review system, separate dashboards for workers/clients/admins, SMS and push notifications, and database-level double-booking prevention.",
  },
  {
    icon: "💳", accent: "#06b6d4",
    titleAr: "منصة المدفوعات المالية والمحفظة الرقمية",
    titleEn: "FinTech Payment & Digital Wallet Platform",
    tagAr: "مالية وتقنية", tagEn: "FinTech",
    systemType: "SaaS",
    projectNameAr: "منصة المدفوعات الرقمية",
    projectNameEn: "Digital Payment Platform",
    intentAr: "منصة مدفوعات مالية تدعم المحافظ الرقمية، تحويل الأموال الفوري بين المستخدمين، دفع الفواتير، شراء وبيع العملات الأجنبية. يجب استخدام ACID transactions لضمان عدم فقدان أي معاملة، نظام KYC للتحقق من الهوية، سجل تدقيق كامل لكل حركة مالية، حدود يومية قابلة للتخصيص، تشفير AES-256 لبيانات الدفع، وامتثال PCI-DSS.",
    intentEn: "A FinTech digital wallet platform supporting peer-to-peer transfers, bill payment, and FX trading. Requires strict ACID transactions with double-entry ledger, KYC identity verification flow, immutable audit trail for every transaction, customizable daily limits per user tier, AES-256 encryption for payment data, PCI-DSS compliance, and real-time fraud detection scoring.",
  },
  {
    icon: "🔐", accent: "#a855f7",
    titleAr: "بوابة التعاون المؤسسي المشفرة",
    titleEn: "Encrypted Enterprise Collaboration Portal",
    tagAr: "أمان مؤسسي", tagEn: "Enterprise Security",
    systemType: "Internal Tool",
    projectNameAr: "بوابة التعاون المشفر",
    projectNameEn: "Encrypted Enterprise Portal",
    intentAr: "نظام تعاون داخلي مؤسسي يدعم الرسائل الفورية المشفرة end-to-end، مشاركة الملفات مع فحص أمني تلقائي، غرف نقاش بصلاحيات محددة، سجل نشاط كامل للمراجعة، تكامل مع Active Directory، مصادقة ثنائية إلزامية، وجدار صلاحيات دقيق بمستويات: Super Admin، Admin، Manager، User، Guest.",
    intentEn: "Enterprise internal collaboration system with end-to-end encrypted messaging, file sharing with automatic malware scanning, permission-gated discussion rooms, complete activity audit log, Active Directory/LDAP integration, mandatory 2FA, granular RBAC with 5 levels (Super Admin/Admin/Manager/User/Guest), and automatic session expiry for idle users.",
  },
  {
    icon: "🏥", accent: "#ef4444",
    titleAr: "نظام إدارة السجلات الطبية والمستشفيات",
    titleEn: "Hospital & Medical Records Management System",
    tagAr: "رعاية صحية", tagEn: "Healthcare",
    systemType: "Internal Tool",
    projectNameAr: "نظام إدارة المستشفى",
    projectNameEn: "Hospital Management System",
    intentAr: "نظام شامل لإدارة المستشفيات يشمل: السجلات الطبية الإلكترونية للمرضى مع تاريخ كامل، جدولة المواعيد مع فحص تعارض الأطباء، إدارة المخزون الدوائي مع تنبيهات الانتهاء، نظام الفوترة والتأمين الصحي، صلاحيات صارمة (طبيب، ممرض، إداري، مريض)، تشفير كامل لبيانات المرضى امتثالاً لـ HIPAA، وتقارير إحصائية للإدارة.",
    intentEn: "Comprehensive hospital management system with electronic health records, appointment scheduling with doctor conflict detection, pharmaceutical inventory with expiry alerts, billing and health insurance integration, strict RBAC (Doctor/Nurse/Admin/Patient), full HIPAA-compliant encryption for all patient data, audit trails for every medical action, and statistical reporting dashboard.",
  },
  {
    icon: "🎓", accent: "#f59e0b",
    titleAr: "منصة التعليم الإلكتروني التفاعلية",
    titleEn: "Interactive E-Learning & LMS Platform",
    tagAr: "تعليم رقمي", tagEn: "EdTech",
    systemType: "SaaS",
    projectNameAr: "منصة التعلم الإلكتروني",
    projectNameEn: "E-Learning Platform",
    intentAr: "منصة تعليم إلكتروني تدعم: رفع الدورات بالفيديو مع تتبع التقدم، اختبارات تفاعلية مع نظام درجات، شهادات قابلة للتحقق، نظام اشتراكات شهرية وسنوية، لوحة تحكم للمعلمين لمتابعة أداء الطلاب، منتدى نقاش لكل دورة، دعم المحتوى بالعربية والإنجليزية، وحماية المحتوى من التنزيل غير المصرح.",
    intentEn: "E-learning platform with video course hosting and CDN delivery, progress tracking per lesson, interactive quizzes with auto-grading, verifiable digital certificates with QR codes, monthly/annual subscription billing via Stripe, instructor analytics dashboard, per-course discussion forums, multilingual content support (Arabic/English), and DRM-based content protection against unauthorized downloads.",
  },
  {
    icon: "🚗", accent: "#14b8a6",
    titleAr: "منصة التوصيل والخدمات اللوجستية الذكية",
    titleEn: "Smart Delivery & Logistics Platform",
    tagAr: "لوجستيات", tagEn: "Logistics",
    systemType: "Marketplace",
    projectNameAr: "منصة التوصيل الذكي",
    projectNameEn: "Smart Delivery Platform",
    intentAr: "منصة توصيل لوجستية تربط المتاجر بالسائقين والعملاء. تحتاج: خوارزمية توزيع الطلبات الذكية حسب الموقع والتوافر، تتبع GPS حي متعدد السائقين على خريطة، نظام تسعير ديناميكي حسب المسافة والوقت وحجم الطلب، إدارة الأسطول مع تقارير الأداء، دعم الطلبات المجمعة، ونظام تقييم ثنائي الاتجاه.",
    intentEn: "Last-mile delivery platform connecting stores, drivers, and customers. Requires intelligent order dispatch algorithm based on proximity and availability, real-time multi-driver GPS tracking on map, dynamic pricing by distance/time/package size, fleet management with performance analytics, batch order support, bidirectional rating system, and automatic payout calculations with commission splits.",
  },
  {
    icon: "🏨", accent: "#8b5cf6",
    titleAr: "نظام حجز الفنادق والإقامة",
    titleEn: "Hotel Booking & Hospitality Management",
    tagAr: "سياحة وضيافة", tagEn: "Hospitality",
    systemType: "SaaS",
    projectNameAr: "نظام حجز الفنادق",
    projectNameEn: "Hotel Booking System",
    intentAr: "نظام متكامل لإدارة حجوزات الفنادق: تقويم حجوزات مع قفل الغرف لمنع التضارب، تسعير ديناميكي حسب الموسم والطلب، بوابة دفع متعددة العملات، لوحة تحكم الاستقبال لتسجيل الوصول والمغادرة، إدارة الخدمات الإضافية (مطعم، سبا، نقل)، تقارير الإيرادات اليومية والشهرية، وتكامل مع منصات الحجز العالمية (Booking.com API).",
    intentEn: "Integrated hotel management system with real-time room reservation calendar and conflict-preventing locks, dynamic seasonal pricing, multi-currency payment gateway, front desk check-in/check-out dashboard, ancillary service management (restaurant/spa/transport), daily and monthly revenue reports, OTA channel management, and Booking.com API integration for inventory sync.",
  },
  {
    icon: "📊", accent: "#3b82f6",
    titleAr: "منصة تحليلات الأعمال والبيانات الضخمة",
    titleEn: "Business Intelligence & Analytics Dashboard",
    tagAr: "تحليل بيانات", tagEn: "Analytics",
    systemType: "Internal Tool",
    projectNameAr: "منصة تحليلات الأعمال",
    projectNameEn: "Business Analytics Platform",
    intentAr: "منصة تحليل بيانات تجمع بيانات من مصادر متعددة (قواعد بيانات، APIs، ملفات CSV)، تعالجها وتعرضها في لوحات تحكم تفاعلية بـ charts متعددة، تدعم تقارير مجدولة تلقائياً بالبريد، تنبيهات عند تجاوز عتبات معينة (KPIs)، صلاحيات عرض مختلفة لكل فريق، وتصدير البيانات بصيغ متعددة (Excel، PDF، CSV).",
    intentEn: "Multi-source analytics platform ingesting data from databases, REST APIs, and CSV uploads. Requires ETL pipeline, interactive dashboards with Chart.js/D3 visualizations, scheduled automated reports via email, configurable KPI threshold alerts, team-based view permissions, data drill-down capabilities, and export to Excel/PDF/CSV with custom date ranges.",
  },
  {
    icon: "🤖", accent: "#ec4899",
    titleAr: "منصة SaaS لتطبيقات الذكاء الاصطناعي",
    titleEn: "AI-Powered SaaS Application Platform",
    tagAr: "ذكاء اصطناعي", tagEn: "AI SaaS",
    systemType: "AI System",
    projectNameAr: "منصة الذكاء الاصطناعي SaaS",
    projectNameEn: "AI SaaS Platform",
    intentAr: "منصة SaaS مبنية على نماذج الذكاء الاصطناعي لتقديم خدمات متعددة (توليد نصوص، تحليل صور، ترجمة). تحتاج: نظام API keys للعملاء مع حدود استخدام، قياس التكلفة لكل طلب وفوترة دقيقة، streaming للردود الطويلة، caching ذكي لتقليل التكلفة، لوحة تحكم للمستخدمين لمتابعة استهلاكهم، واستدعاء نماذج متعددة مع fallback تلقائي.",
    intentEn: "Multi-tenant AI SaaS platform offering text generation, image analysis, and translation services. Requires per-customer API key management with usage quotas and rate limiting, per-request cost metering with accurate billing, SSE streaming for long responses, intelligent semantic caching to reduce costs, user consumption dashboard, multi-model routing with automatic fallback on errors, and webhook notifications for quota warnings.",
  },
  {
    icon: "🛡️", accent: "#f97316",
    titleAr: "نظام مراقبة الأمن السيبراني",
    titleEn: "Cybersecurity Monitoring & SIEM System",
    tagAr: "أمن سيبراني", tagEn: "CyberSec",
    systemType: "Internal Tool",
    projectNameAr: "نظام مراقبة الأمن السيبراني",
    projectNameEn: "Security Monitoring System",
    intentAr: "نظام SIEM لمراقبة الأمن السيبراني: جمع logs من خوادم متعددة في الوقت الحقيقي، كشف الأنماط المشبوهة بقواعد مخصصة، تنبيهات فورية للحوادث الأمنية، تحقيق تلقائي وتصنيف الحوادث (Critical/High/Medium/Low)، تقارير امتثال SOC2 وISO27001، لوحة تحكم أمنية للمختصين مع خريطة تهديدات، وتكامل مع Slack وPagerDuty للتنبيهات.",
    intentEn: "Real-time SIEM system collecting logs from multiple server sources, detecting suspicious patterns using customizable rules with ML anomaly detection, instant security incident alerts with automated triage and severity classification (Critical/High/Medium/Low), SOC2/ISO27001 compliance reporting, security analyst dashboard with threat map visualization, Slack/PagerDuty integration, and incident response playbook automation.",
  },
  {
    icon: "📱", accent: "#06b6d4",
    titleAr: "شبكة اجتماعية للمجتمعات المهنية",
    titleEn: "Professional Community Social Network",
    tagAr: "شبكة اجتماعية", tagEn: "Social",
    systemType: "Mobile App",
    projectNameAr: "الشبكة الاجتماعية المهنية",
    projectNameEn: "Professional Social Network",
    intentAr: "شبكة اجتماعية مهنية للمجتمعات التقنية: ملفات شخصية مفصلة مع مهارات وخبرات، نظام متابعة ومتابَعين، تغذية إخبارية ذكية خوارزمية، مشاركة المقالات والمشاريع مع تحليلات التفاعل، مجموعات ومجتمعات بإدارة ذاتية، نظام رسائل خاصة مشفر، إشعارات فورية، وحماية من المحتوى المسيء بفلتر AI.",
    intentEn: "Professional community social network with detailed profiles (skills/experience/portfolio), follow system with algorithmic feed ranking, article and project sharing with engagement analytics, self-managed groups and communities, encrypted private messaging with read receipts, real-time notifications via WebSockets, AI-powered content moderation to filter harmful content, and mobile-first responsive design.",
  },
  {
    icon: "🏭", accent: "#84cc16",
    titleAr: "نظام تخطيط موارد المؤسسة (ERP) وسلسلة التوريد",
    titleEn: "ERP & Supply Chain Management System",
    tagAr: "تخطيط مؤسسي", tagEn: "ERP/Supply Chain",
    systemType: "Internal Tool",
    projectNameAr: "نظام ERP وسلسلة التوريد",
    projectNameEn: "ERP & Supply Chain System",
    intentAr: "نظام ERP شامل يدير: المشتريات والموردين مع نظام موافقات متدرجة، إدارة المخزون متعدد المستودعات مع تنبيهات الحد الأدنى، الإنتاج وتتبع خطوط التجميع، المحاسبة والقوائم المالية، إدارة الموارد البشرية والرواتب، CRM لمتابعة العملاء والعقود، وربط كل الأقسام بتقارير تنفيذية موحدة.",
    intentEn: "Comprehensive ERP system managing procurement with multi-level approval workflows, multi-warehouse inventory with minimum stock alerts, production planning and assembly line tracking, full accounting and financial statements (P&L, balance sheet), HR and payroll management, CRM for client contracts and follow-ups, inter-department integration with executive reporting dashboard, and role-based access per department.",
  },
];

// ─── QUALITY SCORE CALCULATOR ─────────────────────────────────────────────────
function calcQualityScore(intent: string): { score: number; label: string; color: string } {
  if (!intent.trim()) return { score: 0, label: "", color: "#374151" };

  let score = 0;
  const text = intent;

  // Length contribution (0-35)
  score += Math.min(35, text.length / 6);

  // Word diversity (0-10)
  const words = text.trim().split(/\s+/).length;
  if (words >= 30) score += 10;
  else if (words >= 15) score += 6;
  else if (words >= 8)  score += 3;

  // Has numbers/metrics
  if (/\d+/.test(text)) score += 8;

  // User types mentioned
  if (/(user|admin|customer|client|employee|operator|vendor|مستخدم|عميل|مدير|موظف)/i.test(text)) score += 8;

  // Security/auth terms
  if (/(secur|auth|encrypt|permiss|role|jwt|oauth|تشفير|صلاحية|مصادقة)/i.test(text)) score += 8;

  // Scale/performance terms
  if (/(scale|load|concurrent|performance|real.?time|websocket|سرعة|أداء)/i.test(text)) score += 6;

  // Specific technologies
  if (/(postgresql|mysql|mongodb|redis|stripe|paypal|firebase|aws|gcp|react|vue|node|django|laravel)/i.test(text)) score += 8;

  // Business logic terms
  if (/(payment|billing|invoice|subscription|checkout|دفع|فاتورة|اشتراك)/i.test(text)) score += 7;

  const s = Math.min(100, Math.round(score));
  if (s >= 80) return { score: s, label: "ممتاز", color: "#10b981" };
  if (s >= 60) return { score: s, label: "جيد",    color: "#06b6d4" };
  if (s >= 40) return { score: s, label: "مقبول",  color: "#f59e0b" };
  return          { score: s, label: "ضعيف",   color: "#ef4444" };
}

// ─── PROPS ────────────────────────────────────────────────────────────────────
interface IntentComposerProps {
  projectName: string;
  setProjectName: (v: string) => void;
  systemType: string;
  setSystemType: (v: string) => void;
  rawIntent: string;
  setRawIntent: (v: string) => void;
  locale: "ar" | "en";
  onSubmit: () => void;
  loading: boolean;
  addToast: (type: string, msg: string) => void;
  previousProjects: any[];
  onLoadProject: (proj: any) => void;
  onClearProjects: () => void;
}

export const IntentComposer: React.FC<IntentComposerProps> = ({
  projectName, setProjectName,
  systemType, setSystemType,
  rawIntent, setRawIntent,
  locale, onSubmit, loading,
  addToast,
  previousProjects, onLoadProject, onClearProjects
}) => {
  const [enhancing, setEnhancing]         = useState(false);
  const [isListening, setIsListening]     = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");
  const recognitionRef = useRef<any>(null);
  const textareaRef   = useRef<HTMLTextAreaElement>(null);

  const quality = calcQualityScore(rawIntent);

  // ── Keyboard: Ctrl+Enter to submit ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (!loading && projectName.trim() && rawIntent.trim()) {
          handleSubmit();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [loading, projectName, rawIntent]);

  // ── AI Intent Enhancer ──
  const enhanceIntent = async () => {
    if (!rawIntent.trim()) {
      addToast("warn", locale === "ar" ? "اكتب فكرة أولاً قبل التعزيز" : "Write an idea first before enhancing");
      return;
    }
    setEnhancing(true);
    try {
      const res = await fetch("/api/ai/enhance-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: rawIntent, systemType, locale })
      });
      if (!res.ok) throw new Error("Enhancement failed");
      const data = await res.json();
      if (data.enhancedIntent) {
        setRawIntent(data.enhancedIntent);
        addToast("success", locale === "ar" ? "✨ تم تعزيز النية بنجاح — جودة أعلى!" : "✨ Intent enhanced — much more specific!");
        textareaRef.current?.focus();
      }
    } catch {
      addToast("error", locale === "ar" ? "فشل تعزيز النية — حاول مجدداً" : "Enhancement failed — please retry");
    } finally {
      setEnhancing(false);
    }
  };

  // ── Voice-to-Text ──
  const toggleVoice = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      addToast("warn", locale === "ar" ? "متصفحك لا يدعم الإدخال الصوتي" : "Your browser doesn't support voice input");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = locale === "ar" ? "ar-EG" : "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const transcript = Array.from(e.results)
        .map((r: any) => r[0].transcript)
        .join(" ");
      setRawIntent(prev => prev + (prev ? " " : "") + transcript);
    };
    rec.onerror = () => { setIsListening(false); };
    rec.onend   = () => { setIsListening(false); };
    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
    addToast("info", locale === "ar" ? "🎤 الاستماع... تكلم الآن" : "🎤 Listening... speak now");
  }, [isListening, locale, addToast]);

  const handleSubmit = () => {
    if (!projectName.trim()) {
      addToast("warn", locale === "ar" ? "يرجى كتابة اسم المشروع أولاً" : "Please enter a project name first");
      return;
    }
    if (!rawIntent.trim()) {
      addToast("warn", locale === "ar" ? "يرجى كتابة وصف المشروع أولاً" : "Please enter a project description first");
      return;
    }
    onSubmit();
  };

  const applyTemplate = (tpl: typeof TEMPLATES[0]) => {
    setProjectName(locale === "ar" ? tpl.projectNameAr : tpl.projectNameEn);
    setSystemType(tpl.systemType);
    setRawIntent(locale === "ar" ? tpl.intentAr : tpl.intentEn);
    setShowTemplates(false);
    addToast("success", locale === "ar" ? `✓ تم تحميل قالب "${tpl.titleAr}"` : `✓ Template "${tpl.titleEn}" loaded`);
    textareaRef.current?.focus();
  };

  const filteredProjects = previousProjects.filter(p =>
    !projectSearch ||
    p.name?.toLowerCase().includes(projectSearch.toLowerCase()) ||
    p.type?.toLowerCase().includes(projectSearch.toLowerCase())
  );

  const filteredTemplates = TEMPLATES.filter(t =>
    !templateSearch ||
    (locale === "ar" ? t.titleAr : t.titleEn).toLowerCase().includes(templateSearch.toLowerCase()) ||
    (locale === "ar" ? t.tagAr : t.tagEn).toLowerCase().includes(templateSearch.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

      {/* ── LEFT: Intent Input Panel ── */}
      <div className="lg:col-span-7 glass-card-elevated rounded-2xl p-7 space-y-5 relative" id="intent_input_card">

        {/* Status badge */}
        <div className="absolute top-5 right-5 flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="text-[9px] text-emerald-400/70 font-mono uppercase tracking-widest">{locale === "ar" ? "جاهز" : "Ready"}</span>
        </div>

        {/* Card title */}
        <div className="space-y-1 border-b border-emerald-950/40 pb-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Cpu className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <h3 className="text-sm font-bold text-white">{locale === "ar" ? "محرك استخراج الحوكمة" : "Governance Extraction Engine"}</h3>
          </div>
          <p className="text-[11px] text-gray-500 font-mono">
            {locale === "ar" ? "أدخل فكرتك ← سيحللها الذكاء الاصطناعي ← ويُصدر دستوراً هندسياً كاملاً" : "Input idea → AI analyzes → Full engineering constitution generated"}
          </p>
        </div>

        {/* 1. Project Name */}
        <div className="space-y-2">
          <label className="text-[10px] font-mono uppercase font-bold text-gray-400 block tracking-widest flex items-center gap-2">
            <span className="h-1 w-3 bg-emerald-500 rounded-full inline-block" />
            {locale === "ar" ? "اسم المشروع *" : "Project Name *"}
          </label>
          <input
            type="text"
            value={projectName}
            onChange={e => setProjectName(e.target.value)}
            placeholder={locale === "ar" ? "مثال: منصة إدارة الخدمات المنزلية" : "e.g., Home Services Platform"}
            className="input-glow w-full bg-[#040710]/80 border border-emerald-950/60 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-700 focus:outline-none transition-all font-mono"
          />
        </div>

        {/* 2. System Type */}
        <div className="space-y-2">
          <label className="text-[10px] font-mono uppercase font-bold text-gray-400 block tracking-widest flex items-center gap-2">
            <span className="h-1 w-3 bg-cyan-500 rounded-full inline-block" />
            {locale === "ar" ? "نوع النظام" : "System Type"}
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {SYSTEM_TYPES.map(type => {
              const isSelected = systemType === type.value;
              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setSystemType(type.value)}
                  className={`p-2 rounded-lg border text-center transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-emerald-500/10 border-emerald-500/60 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.12)]"
                      : "bg-[#040710]/60 border-emerald-950/40 text-gray-500 hover:border-emerald-500/25 hover:text-gray-300"
                  }`}
                >
                  <div className="text-base mb-0.5">{type.icon}</div>
                  <div className="text-[9px] font-mono leading-tight truncate">{locale === "ar" ? type.labelAr : type.labelEn}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Intent Textarea */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-mono uppercase font-bold text-gray-400 tracking-widest flex items-center gap-2">
              <span className="h-1 w-3 bg-purple-500 rounded-full inline-block" />
              {locale === "ar" ? "وصف المشروع *" : "Project Description *"}
            </label>
            <div className="flex items-center gap-3">
              {/* Quality Score Badge */}
              {rawIntent.length > 10 && (
                <div className="flex items-center gap-1.5">
                  <div className="h-1.5 w-20 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${quality.score}%`, backgroundColor: quality.color }}
                    />
                  </div>
                  <span className="text-[9px] font-mono font-bold" style={{ color: quality.color }}>
                    {quality.score}% {quality.label}
                  </span>
                </div>
              )}
              <span className={`text-[9px] font-mono transition-colors ${rawIntent.length > 1000 ? "text-amber-400" : "text-gray-700"}`}>
                {rawIntent.length}/1500
              </span>
            </div>
          </div>

          <div className="relative">
            <textarea
              ref={textareaRef}
              id="intent_textarea"
              value={rawIntent}
              onChange={e => setRawIntent(e.target.value)}
              rows={6}
              placeholder={
                locale === "ar"
                  ? "صف مشروعك بتفاصيل دقيقة: الهدف، المستخدمين، المشكلة، الميزات المطلوبة، متطلبات الأمان، التقنيات المفضلة...\n\nكلما كان الوصف أدق، كان الدستور الهندسي أشمل وأقوى."
                  : "Describe your project with precision: goal, users, problem, required features, security needs, preferred technologies...\n\nThe more specific, the more comprehensive and powerful the engineering constitution."
              }
              className="input-glow w-full bg-[#040710]/80 border border-emerald-950/60 rounded-xl p-4 pb-10 text-sm text-gray-100 placeholder-gray-600 focus:outline-none transition-all resize-none font-mono leading-relaxed"
            />
            {/* Bottom toolbar inside textarea */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                {/* Voice button */}
                <button
                  type="button"
                  onClick={toggleVoice}
                  title={locale === "ar" ? "إدخال صوتي" : "Voice input"}
                  className={`h-6 w-6 rounded-md flex items-center justify-center transition-all cursor-pointer text-[10px] ${
                    isListening
                      ? "bg-red-500/20 border border-red-500/50 text-red-400 animate-pulse"
                      : "bg-white/5 border border-white/10 text-gray-500 hover:text-emerald-400 hover:border-emerald-900"
                  }`}
                >
                  {isListening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                </button>

                {/* Enhance button */}
                <button
                  type="button"
                  onClick={enhanceIntent}
                  disabled={enhancing || !rawIntent.trim()}
                  title={locale === "ar" ? "عزّز النية بالذكاء الاصطناعي" : "AI-enhance your intent"}
                  className="h-6 px-2 rounded-md flex items-center gap-1 transition-all cursor-pointer disabled:opacity-40 bg-purple-500/10 border border-purple-500/20 text-purple-400 hover:bg-purple-500/20 hover:border-purple-500/40 text-[9px] font-mono font-bold"
                >
                  {enhancing
                    ? <><Loader2 className="h-2.5 w-2.5 animate-spin" /><span>{locale === "ar" ? "جاري..." : "..."}</span></>
                    : <><Sparkles className="h-2.5 w-2.5" /><span>{locale === "ar" ? "عزّز AI" : "Enhance AI"}</span></>
                  }
                </button>
              </div>
              <span className="text-[8px] text-gray-700 font-mono">
                {locale === "ar" ? "Ctrl+Enter للتحليل" : "Ctrl+Enter to analyze"}
              </span>
            </div>
          </div>

          {/* Quality hint */}
          {rawIntent.length > 0 && rawIntent.length < 80 && (
            <p className="text-[9px] text-amber-500/70 font-mono flex items-center gap-1">
              ⚠ {locale === "ar" ? "وصف قصير — أضف المزيد من التفاصيل للحصول على دستور أقوى" : "Short description — add more details for a stronger constitution"}
            </p>
          )}
        </div>

        {/* Submit row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-2 text-[10px] text-gray-600 font-mono">
            <Shield className="h-3 w-3 text-emerald-700" />
            <span>{locale === "ar" ? "يعمل بمحرك qwen3-max — لا حفظ للبيانات الشخصية" : "Powered by qwen3-max — no personal data stored"}</span>
          </div>
          <button
            id="btn_analyze_intent"
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary w-full sm:w-auto px-7 py-3 rounded-xl font-mono text-sm flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-60"
          >
            <Zap className="h-4 w-4" />
            <span>{locale === "ar" ? "بدء استخراج الحوكمة" : "Initiate Governance"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* ── RIGHT: Templates + Projects ── */}
      <div className="lg:col-span-5 space-y-5" id="presets_container">

        {/* Templates Panel */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <button
            onClick={() => setShowTemplates(o => !o)}
            className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <Star className="h-3 w-3 text-amber-400" />
              </div>
              <span className="text-xs font-mono uppercase font-bold text-gray-300 tracking-wider">
                {locale === "ar" ? `قوالب جاهزة (${TEMPLATES.length})` : `Quick Templates (${TEMPLATES.length})`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-gray-600">{locale === "ar" ? "اضغط لعرض" : "click to expand"}</span>
              {showTemplates ? <ChevronUp className="h-3.5 w-3.5 text-gray-500" /> : <ChevronDown className="h-3.5 w-3.5 text-gray-500" />}
            </div>
          </button>

          {showTemplates && (
            <div className="border-t border-emerald-950/30 p-4 space-y-3">
              {/* Template search */}
              <div className="relative">
                <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-600 pointer-events-none" />
                <input
                  type="text"
                  value={templateSearch}
                  onChange={e => setTemplateSearch(e.target.value)}
                  placeholder={locale === "ar" ? "ابحث في القوالب..." : "Search templates..."}
                  className="w-full bg-black/40 border border-emerald-950/40 rounded-lg pr-8 pl-3 py-1.5 text-[10px] text-gray-300 placeholder-gray-700 font-mono focus:outline-none focus:border-emerald-900"
                  dir="auto"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 max-h-72 overflow-y-auto scrollbar-thin pr-1">
                {filteredTemplates.map((tpl, i) => (
                  <button
                    key={i}
                    onClick={() => applyTemplate(tpl)}
                    className="group p-3 bg-[#050810] border border-emerald-950/40 hover:border-emerald-800/60 rounded-xl text-start transition-all cursor-pointer relative overflow-hidden hover:bg-[#071015]"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl transition-all" style={{ backgroundColor: tpl.accent + "80" }} />
                    <div className="flex items-center justify-between gap-2 pl-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{tpl.icon}</span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-gray-200 group-hover:text-white leading-tight truncate">
                            {locale === "ar" ? tpl.titleAr : tpl.titleEn}
                          </p>
                          <span className="text-[8px] font-mono uppercase tracking-widest" style={{ color: tpl.accent + "99" }}>
                            {locale === "ar" ? tpl.tagAr : tpl.tagEn}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-3 w-3 text-gray-700 group-hover:text-emerald-400 transition-colors shrink-0" />
                    </div>
                  </button>
                ))}
                {filteredTemplates.length === 0 && (
                  <p className="text-center text-[10px] text-gray-600 font-mono py-4">
                    {locale === "ar" ? "لا نتائج" : "No results"}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Saved Projects */}
        {previousProjects.length > 0 && (
          <div className="glass-card rounded-2xl overflow-hidden" id="historical_projects_registry">
            <div className="p-4 border-b border-emerald-950/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileCode className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-[11px] font-mono uppercase font-bold text-gray-400 tracking-wider">
                    {locale === "ar" ? "المشاريع المحفوظة" : "Saved Projects"} ({previousProjects.length})
                  </span>
                </div>
                <button
                  onClick={() => {
                    if (confirm(locale === "ar" ? "حذف جميع المشاريع المحفوظة؟" : "Clear all saved projects?")) {
                      onClearProjects();
                    }
                  }}
                  className="text-[9px] font-mono text-red-400/50 hover:text-red-400 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 className="h-2.5 w-2.5" />
                  <span>{locale === "ar" ? "مسح الكل" : "Clear all"}</span>
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-600 pointer-events-none" />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={e => setProjectSearch(e.target.value)}
                  placeholder={locale === "ar" ? "ابحث في مشاريعك..." : "Search your projects..."}
                  className="w-full bg-black/40 border border-emerald-950/40 rounded-lg pr-8 pl-3 py-1.5 text-[10px] text-gray-300 placeholder-gray-700 font-mono focus:outline-none focus:border-emerald-900"
                  dir="auto"
                />
                {projectSearch && (
                  <button onClick={() => setProjectSearch("")} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 cursor-pointer">
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="p-3 max-h-64 overflow-y-auto scrollbar-thin space-y-1.5">
              {filteredProjects.length === 0 && (
                <p className="text-center text-[10px] text-gray-600 font-mono py-4">
                  {locale === "ar" ? "لا نتائج تطابق البحث" : "No matching projects"}
                </p>
              )}
              {filteredProjects.map((proj, pIdx) => (
                <div
                  key={proj.id || pIdx}
                  onClick={() => onLoadProject(proj)}
                  className="feature-card glass-card rounded-xl p-3 cursor-pointer group space-y-1.5 relative text-start overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-emerald-500/30 rounded-full group-hover:bg-emerald-500/60 transition-colors" />
                  <div className="flex justify-between items-center pl-2">
                    <span className="text-[9px] font-mono text-emerald-500/80 font-bold tracking-tight truncate max-w-[120px]">
                      {proj.id || `CAEOS-${pIdx}`}
                    </span>
                    <span className="text-[8px] text-gray-700 font-mono flex items-center gap-1">
                      <Clock className="h-2 w-2" />{proj.timestamp}
                    </span>
                  </div>
                  <div className="pl-2">
                    <h4 className="text-[10px] font-bold text-gray-200 group-hover:text-white transition-colors leading-tight">{proj.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[8px] bg-emerald-500/8 text-emerald-400 px-1.5 py-0.5 rounded font-mono uppercase border border-emerald-500/15">
                        {proj.type}
                      </span>
                      <span className="text-[8px] text-emerald-600/60 font-mono">✓ {locale === "ar" ? "معمّد" : "Sealed"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tip card */}
        <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-3.5">
          <p className="text-[10px] font-mono text-emerald-400/70 leading-relaxed">
            💡 {locale === "ar"
              ? "أفضل النوايا تذكر: نوع المستخدمين، متطلبات الأمان، التقنيات المفضلة، والقيود التشغيلية."
              : "Best intents mention: user types, security requirements, preferred technologies, and operational constraints."}
          </p>
        </div>
      </div>

    </div>
  );
};
