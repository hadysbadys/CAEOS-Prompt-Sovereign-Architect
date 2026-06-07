import React, { useState, useEffect, useRef, Suspense, lazy } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  Sliders,
  Key,
  Trash2,
  Settings,
  Play,
  Sparkles,
  Globe,
  RefreshCw,
  FileCode,
  TrendingUp,
  Gauge,
  XCircle,
  ThumbsUp,
  ArrowRight,
  Download,
  PackageOpen,
  FileDown,
  Share2,
  Github,
  ExternalLink,
  X,
  Sun,
  Moon,
  DollarSign,
  Zap,
  Server,
  History,
  GitBranch,
  BookOpen,
  BarChart3,
  LayoutGrid,
  FolderOpen,
  Copy,
  RotateCcw,
  Users,
  Briefcase,
  Upload,
  FileJson,
  Bot,
  GitPullRequest,
  Calendar,
  Store,
  GitFork,
  Scale,
  Gavel,
  Swords,
  Dna,
  Trophy,
  Gamepad2,
  PieChart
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
// ── Custom hooks ──
import { usePipelineActions } from "./hooks/usePipelineActions";
import { useExportActions } from "./hooks/useExportActions";
import { useConstitutionVersioning } from "./hooks/useConstitutionVersioning";
// ── Eager imports (small, critical-path components) ──
import { ZenAudioEngine } from "./components/ZenAudioEngine";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { StageLoadingSkeleton } from "./components/StageLoadingSkeleton";
import { OnboardingGuide } from "./components/OnboardingGuide";
import { KeyboardShortcutsPanel } from "./components/KeyboardShortcutsPanel";
import { IntentComposer } from "./components/IntentComposer";
import { QuickTemplates } from "./components/QuickTemplates";
import { ProjectsDashboard } from "./components/ProjectsDashboard";
import { ConstitutionStrengthMeter } from "./components/ConstitutionStrengthMeter";
import { CollaborationHub } from "./components/CollaborationHub";

// ── Lazy imports (heavy components — loaded on demand) ──
const ArchitectureGraph   = lazy(() => import("./components/ArchitectureGraph").then(m => ({ default: m.ArchitectureGraph })));
const SovereignAgentGuide = lazy(() => import("./components/SovereignAgentGuide").then(m => ({ default: m.SovereignAgentGuide })));
const SovereignAuditor    = lazy(() => import("./components/SovereignAuditor").then(m => ({ default: m.SovereignAuditor })));
const SovereignComparison = lazy(() => import("./components/SovereignComparison").then(m => ({ default: m.SovereignComparison })));
const SovereignFinalReport= lazy(() => import("./components/SovereignFinalReport").then(m => ({ default: m.SovereignFinalReport })));
const SovereignVoiceNarrator = lazy(() => import("./components/SovereignVoiceNarrator").then(m => ({ default: m.SovereignVoiceNarrator })));
const VideoModal          = lazy(() => import("./components/VideoModal").then(m => ({ default: m.VideoModal })));
const TutorialModal       = lazy(() => import("./components/TutorialModal").then(m => ({ default: m.TutorialModal })));
const HealthScoreWidget   = lazy(() => import("./components/HealthScoreWidget").then(m => ({ default: m.HealthScoreWidget })));
const AIAdvisor           = lazy(() => import("./components/AIAdvisor").then(m => ({ default: m.AIAdvisor })));
const DriftDetector       = lazy(() => import("./components/DriftDetector").then(m => ({ default: m.DriftDetector })));
const SovereignRoadmap    = lazy(() => import("./components/SovereignRoadmap").then(m => ({ default: m.SovereignRoadmap })));
const MarketplacePage     = lazy(() => import("./components/MarketplacePage").then(m => ({ default: m.MarketplacePage })));
const JudgePanel          = lazy(() => import("./components/JudgePanel").then(m => ({ default: m.JudgePanel })));
const DebatePanel         = lazy(() => import("./components/DebatePanel").then(m => ({ default: m.DebatePanel })));
const TestGenerator       = lazy(() => import("./components/TestGenerator").then(m => ({ default: m.TestGenerator })));
const MultiReviewPanel    = lazy(() => import("./components/MultiReviewPanel").then(m => ({ default: m.default })));
const ComplianceDashboard = lazy(() => import("./components/ComplianceDashboard").then(m => ({ default: m.default })));
const DNAExtractor        = lazy(() => import("./components/DNAExtractor").then(m => ({ default: m.DNAExtractor })));
const LeaderboardPanel    = lazy(() => import("./components/LeaderboardPanel").then(m => ({ default: m.LeaderboardPanel })));
const GameMode            = lazy(() => import("./components/GameMode").then(m => ({ default: m.GameMode })));
const AnalyticsDashboard  = lazy(() => import("./components/AnalyticsDashboard").then(m => ({ default: m.AnalyticsDashboard })));
const AutonomousBuilder   = lazy(() => import("./components/AutonomousBuilder").then(m => ({ default: m.AutonomousBuilder })));
const MigrationAssistant  = lazy(() => import("./components/MigrationAssistant").then(m => ({ default: m.MigrationAssistant })));
const ComplexityGauge     = lazy(() => import("./components/ComplexityGauge").then(m => ({ default: m.ComplexityGauge })));
const PodcastPlayer       = lazy(() => import("./components/PodcastPlayer").then(m => ({ default: m.PodcastPlayer })));
const CertificateModal    = lazy(() => import("./components/CertificateModal").then(m => ({ default: m.CertificateModal })));
const TimelineView        = lazy(() => import("./components/TimelineView").then(m => ({ default: m.TimelineView })));
const TechDebtModal       = lazy(() => import("./components/TechDebtModal").then(m => ({ default: m.TechDebtModal })));
const PRDescModal         = lazy(() => import("./components/PRDescModal").then(m => ({ default: m.PRDescModal })));
const ADRModal            = lazy(() => import("./components/ADRModal").then(m => ({ default: m.ADRModal })));
const READMEModal         = lazy(() => import("./components/READMEModal").then(m => ({ default: m.READMEModal })));
const ConstitutionCoach   = lazy(() => import("./components/ConstitutionCoach").then(m => ({ default: m.default })));
const BadgeModal          = lazy(() => import("./components/BadgeModal").then(m => ({ default: m.default })));
const ImportConstitution  = lazy(() => import("./components/ImportConstitution").then(m => ({ default: m.default })));
const LawTemplateLibrary  = lazy(() => import("./components/LawTemplateLibrary").then(m => ({ default: m.default })));

// ── Moved outside component to prevent recreation on every render ──
const DEFAULT_SETTINGS = {
  architectSignature: "م. سليمان بن صقر (رئيس الحوكمة السيادية)",
  cloudProvider: "Google Cloud (GCP)",
  multiAgentGuard: "High Compliance (أمان جداري صارم)",
  strictLevel: "95% Egyptian Dialect",
  latencyToleranceMs: 150,
  voiceEngine: "Egypt Real-Life Space Pro",
  narratorSpeed: 1.0,
  autoPlaySummary: false,
  theme: "Sovereign Deep",
  isolationMode: "Serializable Isolation",
  logRetentionDays: 30,
  ttsProvider: "auto",
  googleVoice: "ar-XA-Neural2-B",
  elevenLabsVoiceId: "pNInz6obpgDQGcFmaJgB",
  dashscopeVoice: "alloy",
  dashscopeApiKeyOverride: "",
  geminiApiKeyOverride: "",
  googleTtsKeyOverride: "",
  elevenLabsKeyOverride: "",
  githubTokenOverride: "",
  hasDashscopeKey: false,
  hasGeminiKey: false,
  hasGoogleTtsKey: false,
  hasElevenLabsKey: false,
  hasGithubToken: false,
};

// ── Toast type ──
type ToastType = 'success' | 'error' | 'warn' | 'info';
interface ToastItem { id: number; type: ToastType; msg: string; }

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

  // Current global view tab: 'compiler' | 'api' | 'dashboard' | 'marketplace'
  const [activeTab, setActiveTab] = useState<'compiler' | 'api' | 'dashboard' | 'marketplace'>('compiler');
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showQuickTemplates, setShowQuickTemplates] = useState<boolean>(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const settingsSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const [stageElapsed, setStageElapsed] = useState<number>(0);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);
  const [showBuilder, setShowBuilder]         = useState<boolean>(false);
  const [showMigration, setShowMigration]     = useState<boolean>(false);
  const [meetingAgenda, setMeetingAgenda]     = useState<string>("");
  const [loadingMeeting, setLoadingMeeting]   = useState<boolean>(false);
  const [showMeetingModal, setShowMeetingModal] = useState<boolean>(false);
  const [showJudge, setShowJudge]             = useState<boolean>(false);
  const [showDebate, setShowDebate]           = useState<boolean>(false);
  const [showTests, setShowTests]             = useState<boolean>(false);
  const [showDNA, setShowDNA]                 = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showGame, setShowGame]               = useState<boolean>(false);
  const [showAnalytics, setShowAnalytics]     = useState<boolean>(false);
  const [showPodcast, setShowPodcast]         = useState<boolean>(false);
  const [showCertificate, setShowCertificate] = useState<boolean>(false);
  const [showTimeline, setShowTimeline]       = useState<boolean>(false);
  const [showTechDebt, setShowTechDebt]       = useState<boolean>(false);
  const [showPRDesc, setShowPRDesc]           = useState<boolean>(false);
  const [showADR, setShowADR]                 = useState<boolean>(false);
  const [showREADME, setShowREADME]           = useState<boolean>(false);
  const [pwaInstallPrompt, setPwaInstallPrompt] = useState<any>(null);
  const [exportingMd, setExportingMd] = useState<boolean>(false);
  const [exportingJson, setExportingJson] = useState<boolean>(false);
  const [copiedLawIdx, setCopiedLawIdx] = useState<number | null>(null);
  const [stageTimes, setStageTimes] = useState<Record<number, number>>({});
  const [teamStructure, setTeamStructure] = useState<any>(null);
  const [loadingTeam, setLoadingTeam] = useState<boolean>(false);
  const [showExportCenter, setShowExportCenter] = useState<boolean>(false);
  const [showMultiReview, setShowMultiReview] = useState<boolean>(false);
  const [showComplianceDash, setShowComplianceDash] = useState<boolean>(false);
  const [showCoach, setShowCoach] = useState<boolean>(false);
  const [showBadge, setShowBadge] = useState<boolean>(false);
  const [showImport, setShowImport] = useState<boolean>(false);
  const [showLawTemplates, setShowLawTemplates] = useState<boolean>(false);
  const [keysBannerDismissed, setKeysBannerDismissed] = useState<boolean>(() => {
    try { return localStorage.getItem("caeos_keys_banner_dismissed") === "1"; } catch { return false; }
  });

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const updateSettings = (newSettings: typeof DEFAULT_SETTINGS) => {
    setSettings(newSettings);
    try { localStorage.setItem("caeos_settings", JSON.stringify(newSettings)); } catch (_) {}
  };
  const [previousProjects, setPreviousProjects] = useState<any[]>([]);

  // Live API Sandbox Playground States
  const [sandboxPath, setSandboxPath] = useState<string>("/api/ai/analyze");
  const [sandboxPayload, setSandboxPayload] = useState<string>(
    JSON.stringify({ intent: "A secure split payments ecosystem with real-time audit triggers." }, null, 2)
  );
  const [sandboxResponse, setSandboxResponse] = useState<string>("");
  const [sandboxLoading, setSandboxLoading] = useState<boolean>(false);

  // Multilingual toggle - Bilingual UI
  const [locale, setLocale] = useState<"ar" | "en">("ar");

  // Input intent state
  const [rawIntent, setRawIntent] = useState<string>("");
  const [projectName, setProjectName] = useState<string>("");
  const [systemType, setSystemType] = useState<string>("Marketplace");
  
  // Pipeline output states
  const [analysis, setAnalysis] = useState<IntentAnalysis | null>(null);
  const [questions, setQuestions] = useState<InterrogationQuestion[]>([]);
  const [questionsVoiceSummaryAr, setQuestionsVoiceSummaryAr] = useState<string>("");
  const [questionsVoiceSummaryEn, setQuestionsVoiceSummaryEn] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [decisions, setDecisions] = useState<RecommendationNode[]>([]);
  const [decisionsVoiceSummaryAr, setDecisionsVoiceSummaryAr] = useState<string>("");
  const [decisionsVoiceSummaryEn, setDecisionsVoiceSummaryEn] = useState<string>("");
  const [constitution, setConstitution] = useState<ProjectConstitution | null>(null);
  const [comparison, setComparison] = useState<ConstitutionComparison | null>(null);
  const [loadingCompare, setLoadingCompare] = useState<boolean>(false);
  const [ratified, setRatified] = useState<boolean>(false);
  const [ratifierName, setRatifierName] = useState<string>("");
  const [blueprint, setBlueprint] = useState<TechnicalBlueprint | null>(null);
  const [forecast, setForecast] = useState<SovereignForecast | null>(null);
  const [streamingText, setStreamingText] = useState<string>("");
  const [copiedFileIndex, setCopiedFileIndex] = useState<number | null>(null);
  const [exportingZip, setExportingZip] = useState<boolean>(false);
  const [exportingPdf, setExportingPdf] = useState<boolean>(false);
  const [showGithubModal, setShowGithubModal] = useState<boolean>(false);
  const [githubToken, setGithubToken] = useState<string>(() => localStorage.getItem("caeos_gh_token") || "");
  const [githubRepoName, setGithubRepoName] = useState<string>("");
  const [githubStatus, setGithubStatus] = useState<null | "loading" | "success" | "error">(null);
  const [githubRepoUrl, setGithubRepoUrl] = useState<string>("");

  // Dark/Light Mode
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem("caeos_dark_mode") !== "false");

  // Code Generator
  const [codegenResult, setCodegenResult] = useState<any>(null);
  const [showCodegenModal, setShowCodegenModal] = useState<boolean>(false);
  const [loadingCodegen, setLoadingCodegen] = useState<boolean>(false);
  const [copiedCodegenIndex, setCopiedCodegenIndex] = useState<number | null>(null);

  // Cost Estimator
  const [costEstimate, setCostEstimate] = useState<any>(null);
  const [loadingCost, setLoadingCost] = useState<boolean>(false);

  // Onboarding Guide — shows on first visit
  const [showOnboarding, setShowOnboarding] = useState<boolean>(
    () => !localStorage.getItem("caeos_onboarding_done")
  );

  // Video & Tutorial modals
  const [showVideoModal, setShowVideoModal] = useState<boolean>(false);
  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(false);

  // Phase 9: Starter export
  const [exportingStarter, setExportingStarter] = useState<boolean>(false);

  // v2.0: Sprint Roadmap Generator
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState<boolean>(false);
  const [showRoadmapSection, setShowRoadmapSection] = useState<boolean>(false);

  // v2.0: Blueprint Constitutional Compliance Validator
  const [blueprintValidation, setBlueprintValidation] = useState<any>(null);
  const [loadingValidation, setLoadingValidation] = useState<boolean>(false);
  const [showValidationSection, setShowValidationSection] = useState<boolean>(false);

  // v2.0: Obsidian/Notion Export
  const [exportingObsidian, setExportingObsidian] = useState<boolean>(false);

  // Pipeline State Persistence — resume session
  const [showResumeBar, setShowResumeBar] = useState<boolean>(false);
  const [savedSession, setSavedSession] = useState<any>(null);

  // New Project confirmation dialog
  const [showNewProjectDialog, setShowNewProjectDialog] = useState<boolean>(false);

  // Constitution Versioning
  const [constitutionVersions, setConstitutionVersions] = useState<any[]>([]);
  const [showVersionHistory, setShowVersionHistory] = useState<boolean>(false);
  const [compareVersionA, setCompareVersionA] = useState<any>(null);
  const [compareVersionB, setCompareVersionB] = useState<any>(null);
  const [loadingVersions, setLoadingVersions] = useState<boolean>(false);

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

  // ── Toast helper ──
  const addToast = (type: ToastType, msg: string) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev.slice(-4), { id, type, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4200);
  };

  // ── Compiled intent (needed by hooks — defined early) ──
  const getCompiledIntent = (customIntent?: string) => {
    const activeText = customIntent !== undefined ? customIntent : rawIntent;
    return `[System Overview Design]\nProject Name: ${projectName || "Unnamed Application"}\nSystem Paradigm / Type: ${systemType}\n\n[Core Intent & Requirements Description]\n${activeText}`;
  };

  // ── Constitution Versioning hook ──────────────────────────────────────────
  const { saveConstitutionVersion, fetchConstitutionVersions, computeLawDiff } = useConstitutionVersioning({
    constitution, locale,
    setConstitutionVersions, setLoadingVersions, setCompareVersionA, setCompareVersionB,
    addToast,
  });

  // ── Pipeline Actions hook ─────────────────────────────────────────────────
  const {
    streamAICall, cancelAIStream, checkBackupStatus,
    executeIntentAnalysis, executeDecisionMatrix,
    generateConstitution, fetchAIComparison, ratifyAndBuildBlueprint,
    generateCode, fetchCostEstimate, fetchTeamStructure,
    generateRoadmap: _pipelineGenerateRoadmap,
    validateBlueprint: _pipelineValidateBlueprint,
    sendAuditMessage: _pipelineSendAuditMessage,
  } = usePipelineActions({
    locale, rawIntent, projectName, systemType, answers, analysis, questions,
    decisions, constitution, blueprint, ratifierName, settings,
    abortControllerRef,
    setLoading, setLoadingText, setStreamingText, setCurrentStep,
    setAnalysis, setQuestions, setAnswers, setDecisions, setConstitution,
    setBlueprint, setForecast, setRatified, setAiMode, setComparison,
    setLoadingCompare, setCodegenResult, setShowCodegenModal, setLoadingCodegen,
    setCostEstimate, setLoadingCost, setTeamStructure, setLoadingTeam,
    setQuestionsVoiceSummaryAr, setQuestionsVoiceSummaryEn,
    setDecisionsVoiceSummaryAr, setDecisionsVoiceSummaryEn,
    setPreviousProjects,
    addToast, getCompiledIntent, saveConstitutionVersion,
  });

  // ── Export Actions hook ───────────────────────────────────────────────────
  const {
    copyLawToClipboard, exportConstitutionJson, exportMarkdown,
    exportObsidian, exportProjectZip, exportProjectPdf,
    createGithubRepo, exportCursorRules, exportCopilotInstructions,
    exportStarterZip,
  } = useExportActions({
    locale, projectName, constitution, blueprint, forecast, decisions, analysis,
    rawIntent, githubToken, githubRepoName,
    getCompiledIntent,
    setExportingMd, setExportingJson, setExportingZip, setExportingPdf,
    setExportingObsidian, setExportingStarter,
    setGithubStatus, setGithubRepoUrl, setCopiedLawIdx, setCopiedFileIndex,
    setCopiedCodegenIndex,
    addToast,
  });

  // ── ESLint Config Export — from Constitution Laws ──────────────────────────
  const exportEslintConfig = async () => {
    if (!constitution) return;
    try {
      const res = await fetch("/api/export/eslint", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, projectName, techStack: decisions?.[0]?.recommendation || "TypeScript" }),
      });
      if (!res.ok) throw new Error("ESLint export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = ".eslintrc.cjs";
      a.click();
      URL.revokeObjectURL(url);
      addToast("success", locale === "ar" ? "✅ تم تصدير ESLint config من الدستور" : "✅ ESLint config exported from constitution");
    } catch { addToast("error", locale === "ar" ? "فشل تصدير ESLint" : "ESLint export failed"); }
  };

  // ── Pre-commit Hooks Export — Husky + Constitutional Guard ─────────────────
  const exportPrecommitHooks = async () => {
    if (!constitution) return;
    try {
      const res = await fetch("/api/export/precommit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution, projectName, locale }),
      });
      if (!res.ok) throw new Error("Pre-commit export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(projectName || "caeos").replace(/\s+/g, "-").toLowerCase()}-precommit-hooks.zip`;
      a.click();
      URL.revokeObjectURL(url);
      addToast("success", locale === "ar" ? "✅ تم تصدير Pre-commit Hooks الدستورية" : "✅ Constitutional pre-commit hooks exported");
    } catch { addToast("error", locale === "ar" ? "فشل تصدير الـ hooks" : "Pre-commit export failed"); }
  };

  // ── toggleBackupMode — hits /api/settings/backup to toggle simulation mode ──
  const toggleBackupMode = async (enable: boolean) => {
    try {
      const res = await fetch("/api/settings/backup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enable }),
      });
      const data = await res.json();
      setAiMode(prev => ({ ...prev, isBackupActive: enable, mode: data.mode || prev.mode }));
      addToast("success", locale === "ar"
        ? (enable ? "⚙ وضع المحاكاة مُفعَّل" : "⚙ وضع المحاكاة مُعطَّل")
        : (enable ? "⚙ Simulation mode enabled" : "⚙ Simulation mode disabled")
      );
    } catch { addToast("error", "Failed to toggle backup mode"); }
  };

  // ── Thin wrappers for hooks with extra local state ────────────────────────
  const generateRoadmap = async () => {
    await _pipelineGenerateRoadmap(setLoadingRoadmap, setRoadmap, setShowRoadmapSection);
  };

  const generateMeetingAgenda = async () => {
    if (!constitution) { addToast("error", locale === "ar" ? "يجب إكمال الدستور أولاً" : "Complete constitution first"); return; }
    setLoadingMeeting(true);
    try {
      const res = await fetch("/api/ai/meeting-agenda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectName, systemType, constitution, blueprint, decisions, locale })
      });
      const data = await res.json();
      setMeetingAgenda(data.agenda || "");
      setShowMeetingModal(true);
      addToast("success", locale === "ar" ? "✅ تم توليد جدول الاجتماع!" : "✅ Meeting agenda generated!");
    } catch (e: any) {
      addToast("error", e.message);
    } finally {
      setLoadingMeeting(false);
    }
  };
  const validateBlueprint = async () => {
    await _pipelineValidateBlueprint(setLoadingValidation, setBlueprintValidation, setShowValidationSection);
  };
  const sendAuditMessage = async () => {
    await _pipelineSendAuditMessage(chatMessage, setChatMessage, setChatLog, setAuditing);
  };

  // Platform live stats
  const [platformStats, setPlatformStats] = useState({ total_projects: 0, total_constitutions: 0, total_blueprints: 0, total_amendments: 0 });
  useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(d => {
      if (d?.totals) setPlatformStats({
        total_projects: parseInt(d.totals.total_projects || "0"),
        total_constitutions: parseInt(d.totals.total_constitutions || "0"),
        total_blueprints: parseInt(d.totals.total_blueprints || "0"),
        total_amendments: parseInt(d.totals.total_amendments || "0"),
      });
    }).catch(() => {});
  }, [currentStep]);

  // Dark mode persistence effect
  useEffect(() => {
    localStorage.setItem("caeos_dark_mode", String(darkMode));
  }, [darkMode]);

  // PWA Install Prompt — Suggestion 8
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPwaInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // ── Global Keyboard Shortcuts ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || (e.target as HTMLElement)?.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      switch (e.key.toLowerCase()) {
        case "k": e.preventDefault(); setShowShortcuts(s => !s); break;
        case "s": e.preventDefault(); setShowSettings(s => !s); break;
        case "m": e.preventDefault(); setActiveTab("marketplace"); break;
        case "b": e.preventDefault(); setShowBuilder(s => !s); break;
        case "j": e.preventDefault(); if (constitution) setShowJudge(s => !s); break;
        case "e": e.preventDefault(); if (blueprint || constitution) setShowExportCenter(s => !s); break;
        case "r": e.preventDefault(); if (constitution) setShowMultiReview(s => !s); break;
        case "c": e.preventDefault(); if (constitution) setShowComplianceDash(s => !s); break;
        case "g": e.preventDefault(); if (blueprint) setShowGame(s => !s); break;
        case "o": e.preventDefault(); if (constitution) setShowCoach(s => !s); break;
        case "i": e.preventDefault(); setShowImport(s => !s); break;
        case "t": e.preventDefault(); setShowLawTemplates(s => !s); break;
        case "d": e.preventDefault(); if (constitution) setShowBadge(s => !s); break;
        case "escape":
          setShowSettings(false); setShowShortcuts(false); setShowExportCenter(false);
          setShowMultiReview(false); setShowComplianceDash(false); setShowJudge(false);
          setShowBuilder(false); setShowCoach(false); setShowBadge(false);
          setShowImport(false); setShowLawTemplates(false);
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [constitution, blueprint]);

  // ── Pipeline State: Check for saved session on mount ──
  useEffect(() => {
    try {
      const raw = localStorage.getItem("caeos_pipeline_session");
      if (!raw) return;
      const session = JSON.parse(raw);
      if (session && session.currentStep > 0 && session.rawIntent) {
        setSavedSession(session);
        setShowResumeBar(true);
      }
    } catch {}
  }, []);

  // ── Pipeline State: Auto-save on every meaningful change ──
  useEffect(() => {
    if (currentStep === 0 && !analysis) return;
    try {
      const session = {
        currentStep, rawIntent, projectName, systemType,
        analysis, questions, answers, decisions, constitution, blueprint, forecast, ratified,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem("caeos_pipeline_session", JSON.stringify(session));
    } catch {}
  }, [currentStep, rawIntent, projectName, systemType, analysis, questions, answers, decisions, constitution, blueprint, forecast, ratified]);

  // ── Resume saved session ──
  const resumeSession = () => {
    if (!savedSession) return;
    setRawIntent(savedSession.rawIntent || "");
    setProjectName(savedSession.projectName || "");
    setSystemType(savedSession.systemType || "Marketplace");
    setAnalysis(savedSession.analysis || null);
    setQuestions(savedSession.questions || []);
    setAnswers(savedSession.answers || {});
    setDecisions(savedSession.decisions || []);
    setConstitution(savedSession.constitution || null);
    setBlueprint(savedSession.blueprint || null);
    setForecast(savedSession.forecast || null);
    setRatified(savedSession.ratified || false);
    setCurrentStep(savedSession.currentStep || 0);
    setShowResumeBar(false);
    addToast('success', locale === "ar" ? "✓ تم استئناف جلسة العمل السابقة" : "✓ Previous session restored");
  };

  // ── Discard saved session ──
  const discardSession = () => {
    localStorage.removeItem("caeos_pipeline_session");
    setShowResumeBar(false);
    setSavedSession(null);
  };

  // cancelAIStream — provided by usePipelineActions hook (also resets stageElapsed via loading useEffect)

  // ── Stage elapsed timer — counts seconds while loading; records per-stage times ──
  useEffect(() => {
    if (!loading) {
      // Record elapsed time for the stage that just completed
      if (stageElapsed > 0) {
        setStageTimes(prev => ({ ...prev, [currentStep]: stageElapsed }));
      }
      setStageElapsed(0);
      return;
    }
    setStageElapsed(0);
    const timer = setInterval(() => setStageElapsed(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, [loading]);


  const loadProjectIntoState = (proj: any) => {
    setProjectName(proj.name);
    setSystemType(proj.type);
    setRawIntent(proj.intent);
    setAnalysis(proj.analysis);
    setQuestions(proj.questions);
    setAnswers(proj.answers);
    setDecisions(proj.decisions);
    setConstitution(proj.constitution);
    setBlueprint(proj.blueprint);
    setForecast(proj.forecast);
    setRatified(true);
    setCurrentStep(4);
    setActiveTab('compiler');
  };

  const handleDeleteProject = async (idOrName: string, displayName: string) => {
    // Remove from localStorage
    const updated = previousProjects.filter(p => (p.id || p.name) !== idOrName);
    setPreviousProjects(updated);
    localStorage.setItem("caeos_projects_registry", JSON.stringify(updated));
    // Try to delete from DB if it's a UUID
    if (idOrName.includes('-')) {
      try { await fetch(`/api/projects/${idOrName}`, { method: 'DELETE' }); } catch (_) {}
    }
    addToast('success', locale === "ar" ? `🗑️ تم حذف "${displayName}"` : `🗑️ "${displayName}" deleted`);
  };

  const handleClearAllProjects = () => {
    setPreviousProjects([]);
    localStorage.removeItem("caeos_projects_registry");
    addToast('success', locale === "ar" ? "تم حذف جميع المشاريع المحلية" : "All local projects cleared");
  };

  const runSandboxInvoke = async () => {
    setSandboxLoading(true);
    setSandboxResponse("");
    try {
      let parsed;
      try {
        parsed = JSON.parse(sandboxPayload);
      } catch (jsonErr) {
        setSandboxResponse(JSON.stringify({ error: "Invalid JSON format inside payload. Please verify braces and variables." }, null, 2));
        setSandboxLoading(false);
        return;
      }

      const response = await fetch(sandboxPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed)
      });
      const data = await response.json();
      setSandboxResponse(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setSandboxResponse(JSON.stringify({ error: e.message || "Failed to contact secure local sandbox routing core." }, null, 2));
    } finally {
      setSandboxLoading(false);
    }
  };

  // Initial Check for API connection & Settings load
  useEffect(() => {
    const storedSet = localStorage.getItem("caeos_settings");
    if (storedSet) {
      try {
        const parsed = JSON.parse(storedSet);
        setSettings(prev => ({ ...prev, ...parsed }));
        if (parsed.architectSignature) {
          setRatifierName(parsed.architectSignature);
        }
      } catch (e) {
        console.warn("Recovering defaults for settings.");
      }
    } else {
      localStorage.setItem("caeos_settings", JSON.stringify(DEFAULT_SETTINGS));
      setRatifierName(DEFAULT_SETTINGS.architectSignature);
    }
    // Load key status flags and overrides from DB
    fetch("/api/health").then(r => r.ok ? r.json() : null).catch(() => null);

    const storedProjs = localStorage.getItem("caeos_projects_registry");
    let localProjects: any[] = [];
    if (storedProjs) {
      try {
        localProjects = JSON.parse(storedProjs);
        setPreviousProjects(localProjects);
      } catch (e) {
        console.warn("Recovering project list parsing.");
      }
    }

    // Merge with PostgreSQL projects
    fetch("/api/projects")
      .then(r => r.json())
      .then(({ projects: dbProjects }) => {
        if (!Array.isArray(dbProjects) || dbProjects.length === 0) return;
        const localIds = new Set(localProjects.map((p: any) => p.dbId).filter(Boolean));
        const newFromDb = dbProjects
          .filter((dp: any) => !localIds.has(dp.id))
          .map((dp: any) => ({
            id: `CAEOS-DB-${dp.id.slice(0, 6).toUpperCase()}`,
            dbId: dp.id,
            name: dp.name,
            type: dp.system_type || "Unknown",
            timestamp: new Date(dp.created_at).toLocaleDateString("ar-EG"),
            intent: dp.intent || "",
            analysis: null, questions: [], answers: {}, decisions: [],
            constitution: { laws: [], hash: "" }, blueprint: null, forecast: null
          }));
        if (newFromDb.length > 0) {
          setPreviousProjects(prev => [...prev, ...newFromDb]);
        }
      })
      .catch(() => {});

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
    setRawIntent("");
    localStorage.removeItem("caeos_pipeline_session");
  };

  const handleNewProject = () => {
    if (currentStep > 0 || analysis) {
      setShowNewProjectDialog(true);
    } else {
      clearAllGoBack();
    }
  };

  return (
    <div
      className="min-h-screen bg-[#070b13] text-gray-200 antialiased font-sans relative selection:bg-emerald-500/30 selection:text-white"
      id="main_root_container"
      dir={locale === "ar" ? "rtl" : "ltr"}
      style={!darkMode ? { filter: "invert(1) hue-rotate(180deg) saturate(0.85) brightness(1.04)" } : {}}
    >
      {/* Dynamic Background subtle grid / elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.05),transparent_40%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      {/* ─── HEADER ─── */}
      <header className="border-b border-emerald-950/30 bg-[#06090f]/95 backdrop-blur-xl sticky top-0 z-50" id="app_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">

          {/* LEFT — Brand Identity */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-600/10 border border-emerald-500/25 flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.12)] shrink-0">
              <Shield className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-bold text-white tracking-tight font-mono">CAEOS</span>
                <span className="text-[9px] bg-emerald-500/12 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono font-bold tracking-widest uppercase">v1.5</span>
                <span className="hidden lg:inline text-[9px] text-gray-600 font-mono uppercase tracking-widest">2026</span>
              </div>
              <p className="text-[10px] text-emerald-400/50 mt-0.5 hidden sm:block" style={{fontFamily:"Tajawal,sans-serif", fontWeight:500}}>
                {locale === "ar" ? "المعماري السيادي لحوكمة الأنظمة" : "Sovereign Engineering Constitution Engine"}
              </p>
            </div>
          </div>

          {/* CENTER — AI Engine Status (hidden on small screens) */}
          <div className="hidden md:flex items-center gap-2 flex-1 justify-center max-w-xs">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all ${
              aiMode.isBackupActive
                ? "bg-amber-950/30 border-amber-500/30 text-amber-300"
                : aiMode.connected
                  ? "bg-emerald-950/30 border-emerald-500/20 text-emerald-300"
                  : "bg-[#0b1525] border-emerald-950/50 text-gray-400"
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                aiMode.isBackupActive ? "bg-amber-400 animate-pulse" :
                aiMode.connected ? "bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.5)]" : "bg-amber-400 animate-pulse"
              }`} />
              <span className="font-bold uppercase tracking-wide text-[10px]">
                {aiMode.isBackupActive ? "RESILIENCE MODE" :
                 aiMode.mode?.includes("Gemini") ? "GEMINI 2.0 ACTIVE" :
                 aiMode.mode?.includes("Qwen") ? "QWEN3-MAX ACTIVE" :
                 aiMode.connected ? "AI ACTIVE" : "SIMULATOR"}
              </span>
            </div>
          </div>

          {/* RIGHT — Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Export Command Center Button */}
            {(blueprint || constitution) && (
              <button
                onClick={() => setShowExportCenter(true)}
                title={locale === "ar" ? "مركز التصدير (E)" : "Export Command Center (E)"}
                className="h-8 px-2 rounded-lg bg-[#0b1222]/80 hover:bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 flex items-center gap-1 transition-all active:scale-95 text-[10px] font-mono font-bold"
              >
                <Upload className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Export</span>
              </button>
            )}
            {/* Music Engine */}
            <ZenAudioEngine locale={locale} />

            {/* Dark / Light Toggle */}
            <button
              id="btn_dark_mode_toggle"
              onClick={() => setDarkMode(d => !d)}
              title={darkMode ? (locale === "ar" ? "الوضع الفاتح" : "Light Mode") : (locale === "ar" ? "الوضع الداكن" : "Dark Mode")}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 flex items-center justify-center transition-all active:scale-95"
            >
              {darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            {/* Language Toggle */}
            <button
              id="lang_toggle"
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="h-8 px-2.5 rounded-lg bg-[#0b1222]/80 hover:bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 text-[10px] font-bold font-mono transition-all active:scale-95 whitespace-nowrap uppercase tracking-wide"
            >
              {locale === "ar" ? "EN" : "ع"}
            </button>

            {/* Keyboard Shortcuts (K) */}
            <button
              onClick={() => setShowShortcuts(s => !s)}
              title={locale === "ar" ? "اختصارات لوحة المفاتيح (اضغط K)" : "Keyboard Shortcuts (press K)"}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-emerald-950/40 border border-emerald-900/30 text-emerald-400/70 hover:text-emerald-300 flex items-center justify-center transition-all active:scale-95 font-mono text-[11px] font-bold"
            >
              ⌨
            </button>

            {/* Guide (?) */}
            <button
              onClick={() => setShowOnboarding(true)}
              title={locale === "ar" ? "دليل الاستخدام (اضغط ?)" : "User Guide (press ?)"}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-emerald-950/40 border border-emerald-900/30 text-emerald-400/70 hover:text-emerald-300 flex items-center justify-center transition-all active:scale-95 font-mono text-[12px] font-bold"
            >
              ?
            </button>

            {/* Analytics */}
            <button
              onClick={() => setShowAnalytics(true)}
              title={locale === "ar" ? "لوحة التحليلات الدستورية" : "Constitutional Analytics"}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-blue-950/40 border border-blue-900/30 text-blue-400/70 hover:text-blue-300 flex items-center justify-center transition-all active:scale-95"
            >
              <PieChart className="h-3.5 w-3.5" />
            </button>

            {/* Game Mode */}
            <button
              onClick={() => setShowGame(true)}
              title={locale === "ar" ? "الوضع التنافسي الدستوري" : "Constitutional Game Mode"}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-violet-950/40 border border-violet-900/30 text-violet-400/70 hover:text-violet-300 flex items-center justify-center transition-all active:scale-95"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
            </button>

            {/* DNA Extractor */}
            <button
              onClick={() => setShowDNA(true)}
              title={locale === "ar" ? "استخرج DNA دستوري من GitHub" : "Extract Constitutional DNA from GitHub"}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-teal-950/40 border border-teal-900/30 text-teal-400/70 hover:text-teal-300 flex items-center justify-center transition-all active:scale-95"
            >
              <Dna className="h-3.5 w-3.5" />
            </button>

            {/* Leaderboard */}
            <button
              onClick={() => setShowLeaderboard(true)}
              title={locale === "ar" ? "الترتيب العالمي الدستوري" : "Constitutional Leaderboard"}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-yellow-950/40 border border-yellow-900/30 text-yellow-400/70 hover:text-yellow-300 flex items-center justify-center transition-all active:scale-95"
            >
              <Trophy className="h-3.5 w-3.5" />
            </button>

            {/* Coach Button — shows only when constitution exists */}
            {constitution && (
              <button
                onClick={() => setShowCoach(c => !c)}
                title={locale === "ar" ? "المدرّب الدستوري" : "Constitution Coach"}
                className="h-8 px-2.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 transition-all active:scale-95 text-[10px] font-bold"
              >
                <span style={{ fontSize: 13 }}>🎓</span>
                <span className="hidden sm:inline">{locale === "ar" ? "مدرّب" : "Coach"}</span>
              </button>
            )}

            {/* ＋ New Project */}
            <button
              onClick={handleNewProject}
              title={locale === "ar" ? "مشروع جديد" : "New Project"}
              className="h-8 px-2.5 rounded-lg border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-400/50 flex items-center gap-1.5 transition-all active:scale-95 text-[10px] font-bold uppercase tracking-wide"
              style={{ background: "rgba(16,185,129,0.06)" }}
            >
              <span style={{ fontSize: 14, lineHeight: 1 }}>＋</span>
              <span className="hidden sm:inline">{locale === "ar" ? "جديد" : "New"}</span>
            </button>

            {/* Settings */}
            <button
              id="btn_settings_open"
              onClick={() => setShowSettings(true)}
              title={locale === "ar" ? "الإعدادات" : "Settings"}
              className="h-8 w-8 rounded-lg bg-[#0b1222]/80 hover:bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 flex items-center justify-center transition-all active:scale-95"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>

        </div>
      </header>

      {/* ── Resume Session Banner ── */}
      <AnimatePresence>
        {showResumeBar && savedSession && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{
              background: "linear-gradient(90deg,rgba(16,185,129,0.12) 0%,rgba(6,182,212,0.08) 100%)",
              borderBottom: "1px solid rgba(16,185,129,0.2)",
              padding: "10px 24px",
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap",
            }}
          >
            <div className="flex items-center gap-3">
              <span style={{ fontSize: 18 }}>💾</span>
              <div>
                <p style={{ color: "#00e5a0", fontSize: 12, fontWeight: 700, fontFamily: "Tajawal,sans-serif" }}>
                  {locale === "ar" ? "جلسة عمل محفوظة — هل تريد الاستكمال؟" : "Saved session found — want to continue?"}
                </p>
                <p style={{ color: "#4a7c6b", fontSize: 11, fontFamily: "Tajawal,sans-serif" }}>
                  {savedSession.projectName && `${locale === "ar" ? "المشروع: " : "Project: "}${savedSession.projectName} · `}
                  {locale === "ar" ? `المرحلة ${savedSession.currentStep} من 5` : `Stage ${savedSession.currentStep} of 5`}
                  {savedSession.savedAt && ` · ${new Date(savedSession.savedAt).toLocaleTimeString(locale === "ar" ? "ar-EG" : "en-US")}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resumeSession}
                style={{ background: "#00e5a0", color: "#000", fontWeight: 700, fontSize: 12, padding: "6px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "Tajawal,sans-serif" }}
              >
                {locale === "ar" ? "✓ استكمال" : "✓ Resume"}
              </button>
              <button
                onClick={discardSession}
                style={{ background: "rgba(255,255,255,0.06)", color: "#888", fontSize: 12, padding: "6px 14px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer", fontFamily: "Tajawal,sans-serif" }}
              >
                {locale === "ar" ? "تجاهل" : "Dismiss"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── New Project Confirmation Dialog ── */}
      <AnimatePresence>
        {showNewProjectDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
            onClick={e => e.target === e.currentTarget && setShowNewProjectDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              style={{
                background: "linear-gradient(145deg,#0e1422,#080c14)",
                border: "1px solid rgba(16,185,129,0.2)",
                borderRadius: 16, padding: "28px 32px", maxWidth: 440, width: "90%", textAlign: "center",
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔄</div>
              <h3 style={{ color: "#fff", fontSize: 16, fontWeight: 800, fontFamily: "Tajawal,sans-serif", marginBottom: 8 }}>
                {locale === "ar" ? "بدء مشروع جديد" : "Start New Project"}
              </h3>
              <p style={{ color: "#6b8c7a", fontSize: 13, fontFamily: "Tajawal,sans-serif", lineHeight: 1.6, marginBottom: 24 }}>
                {locale === "ar"
                  ? "ستُحذف جميع بيانات المشروع الحالي من الذاكرة المؤقتة. إذا كنت قد أكملت الدستور، فهو محفوظ في قاعدة البيانات."
                  : "All current pipeline data will be cleared from memory. If you completed the constitution, it's already saved in the database."}
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => { clearAllGoBack(); setShowNewProjectDialog(false); addToast('info', locale === "ar" ? "تم مسح المشروع — ابدأ مشروعاً جديداً" : "Project cleared — start a new one"); }}
                  style={{ background: "#ef4444", color: "#fff", fontWeight: 700, fontSize: 13, padding: "9px 20px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "Tajawal,sans-serif" }}
                >
                  {locale === "ar" ? "🗑️ ابدأ من جديد" : "🗑️ Start Fresh"}
                </button>
                <button
                  onClick={() => setShowNewProjectDialog(false)}
                  style={{ background: "rgba(255,255,255,0.06)", color: "#aaa", fontSize: 13, padding: "9px 20px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer", fontFamily: "Tajawal,sans-serif" }}
                >
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PIPELINE LANDSCAPE STEP TRACKER */}
      {currentStep > 0 && (
        <section className="border-b border-emerald-950/25 py-4 px-4 overflow-x-auto scrollbar-none" style={{ background: "linear-gradient(180deg, rgba(5,10,20,0.9) 0%, rgba(4,6,11,0.95) 100%)" }} id="pipeline_tracker">
          {/* Pipeline progress bar + badge */}
          <div className="max-w-7xl mx-auto mb-3 flex items-center gap-3">
            <div className="flex-1 h-[3px] rounded-full bg-emerald-950/50 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                style={{ width: `${Math.round((currentStep / 5) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] font-mono font-bold text-emerald-400 shrink-0 tabular-nums">
              {currentStep}/5 · {Math.round((currentStep / 5) * 100)}%
            </span>
          </div>
          <div className="max-w-7xl mx-auto flex items-center justify-between min-w-[680px] text-xs font-mono gap-2">
            {[
              { idx: 1, titleAr: "تحليل النوايا", titleEn: "Intent", icon: "🔍", navigateTo: 1 },
              { idx: 2, titleAr: "الاستجواب", titleEn: "Interrogation", icon: "🎯", navigateTo: 1 },
              { idx: 3, titleAr: "مجلس القرارات", titleEn: "Decisions", icon: "⚖️", navigateTo: 2 },
              { idx: 4, titleAr: "الدستور", titleEn: "Constitution", icon: "📜", navigateTo: 3 },
              { idx: 5, titleAr: "البلوبرنت", titleEn: "Blueprint", icon: "🏗️", navigateTo: 4 }
            ].map((step, sIdx) => {
              const isActive = currentStep === sIdx;
              const isPast = currentStep > sIdx;
              const canNavigate = isPast && currentStep !== step.navigateTo;
              return (
                <div key={sIdx} className="flex items-center gap-1.5 flex-1 last:flex-initial">
                  {/* Step circle — clickable when done */}
                  <div
                    className={`flex items-center gap-2 shrink-0 ${canNavigate ? 'cursor-pointer group/step' : ''}`}
                    onClick={canNavigate ? () => setCurrentStep(step.navigateTo) : undefined}
                    title={canNavigate ? (locale === "ar" ? `العودة لمرحلة: ${step.titleAr}` : `Go back to: ${step.titleEn}`) : undefined}
                  >
                    <div className={`relative h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-500 ${
                      isActive
                        ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-black shadow-[0_0_16px_rgba(16,185,129,0.5),0_0_32px_rgba(16,185,129,0.2)]'
                        : isPast
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 group-hover/step:border-emerald-400/70 group-hover/step:bg-emerald-900/40 group-hover/step:shadow-[0_0_8px_rgba(16,185,129,0.3)]'
                        : 'bg-[#0a1020] text-gray-600 border border-gray-800/60'
                    }`}>
                      {isPast ? <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> : <span>{step.icon}</span>}
                      {isActive && <span className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping" />}
                    </div>
                    <div className="text-start">
                      <div className={`font-bold text-[11px] leading-tight transition-colors ${isActive ? 'text-white' : isPast ? 'text-emerald-500/70 group-hover/step:text-emerald-300' : 'text-gray-600'}`}>
                        {locale === "ar" ? step.titleAr : step.titleEn}
                      </div>
                      <div className={`text-[9px] leading-none mt-0.5 font-mono ${isActive ? 'text-emerald-400' : isPast ? 'text-emerald-600/60 group-hover/step:text-emerald-500' : 'text-gray-700'}`}>
                        {isPast
                          ? (canNavigate
                              ? (locale === "ar" ? "← عودة" : "← click")
                              : (locale === "ar" ? "✓ مكتمل" : "✓ Done"))
                          : isActive
                          ? (locale === "ar" ? "● نشط" : "● Active")
                          : (locale === "ar" ? "○ انتظار" : "○ Pending")}
                      </div>
                      {isPast && stageTimes[sIdx + 1] > 0 && (
                        <div className="text-[8px] font-mono text-emerald-700/60 leading-none mt-0.5 tabular-nums">
                          ↳ {stageTimes[sIdx + 1]}s
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Connector */}
                  {sIdx < 4 && (
                    <div className={`flex-1 h-[2px] mx-2 rounded-full transition-all duration-700 ${isPast ? 'pipeline-line-active' : 'bg-gray-800/60'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* CORE FRAME FOR CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-8" id="core_main_section">
      <Suspense fallback={<StageLoadingSkeleton variant="analysis" locale={locale} />}>
        {/* NO API KEYS — prominent setup banner (shown only when not connected and not backup) */}
        {!aiMode.connected && !aiMode.isBackupActive && (
          <div className="mb-6 bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-transparent border border-blue-500/25 rounded-xl p-4 flex gap-3 relative overflow-hidden" id="no_keys_banner">
            <span className="absolute top-0 right-0 text-[9px] uppercase font-bold bg-blue-500 text-black px-2 py-0.5 rounded-bl select-none">إعداد مطلوب</span>
            <Key className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-blue-200 text-xs font-mono">
                {locale === "ar" ? "🔑 لا توجد مفاتيح API — سيعمل التطبيق بوضع المحاكاة فقط" : "🔑 No API Keys Found — App is running in Simulation Mode"}
              </p>
              <p className="text-gray-400 mt-1 leading-relaxed text-xs">
                {locale === "ar"
                  ? "أضف مفاتيح DashScope أو Gemini لتفعيل محرك الذكاء الاصطناعي الحقيقي. افتح الإعدادات ← قسم مفاتيح API."
                  : "Add your DashScope or Gemini API key to enable real AI analysis. Open Settings → API Keys section."}
              </p>
            </div>
            <button
              onClick={() => setShowSettings(true)}
              className="shrink-0 self-center px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 text-blue-300 text-[10px] font-bold rounded-lg transition-all font-mono whitespace-nowrap"
            >
              {locale === "ar" ? "⚙️ الإعدادات" : "⚙️ Settings"}
            </button>
          </div>
        )}
        {/* RESILIENT BACKUP ENGAGED BANNER — shows when backup toggled */}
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
        {/* LOADING BOX OVERLAY — with live AI streaming display (T001) */}
        {loading && (
          <div className="fixed inset-0 bg-[#060a12]/92 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center" id="loading_overlay">
            <div className="max-w-xl w-full p-7 rounded-xl border border-emerald-500/20 bg-gradient-to-b from-[#09101f] to-[#04070d] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse" />
              <div className="h-14 w-14 mx-auto rounded-full border border-emerald-500/20 flex items-center justify-center text-emerald-400 animate-spin mb-5">
                <Cpu className="h-7 w-7 text-emerald-500" />
              </div>
              <h3 className="text-white font-mono text-xs uppercase tracking-widest font-bold mb-2">
                {locale === "ar" ? "أمر الحوكمة التنفيذي نشط" : "Sovereign Governance Routine Active"}
              </h3>

              {/* Elapsed timer */}
              {stageElapsed > 0 && (
                <div className="mb-2 flex items-center justify-center gap-1.5 text-[10px] font-mono text-emerald-500/60">
                  <span className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{stageElapsed}s elapsed</span>
                </div>
              )}

              <p className="text-gray-400 text-xs text-center leading-relaxed max-w-sm mx-auto">
                {loadingText}
              </p>

              {/* Live streaming panel — shows AI tokens as they arrive */}
              {streamingText && (
                <div className="mt-4 text-left bg-black/50 border border-emerald-900/40 rounded-lg p-3 max-h-36 overflow-hidden relative" dir="ltr">
                  <div className="absolute top-0 left-0 right-0 h-5 bg-gradient-to-b from-black/50 to-transparent pointer-events-none z-10 rounded-t-lg" />
                  <pre className="text-[9px] font-mono text-emerald-300/65 whitespace-pre-wrap break-all leading-relaxed overflow-hidden" style={{ maxHeight: "112px" }}>
                    {streamingText.length > 900 ? "…" + streamingText.slice(-900) : streamingText}
                  </pre>
                  <span className="inline-block w-1.5 h-3 bg-emerald-400 animate-pulse ml-0.5 align-bottom rounded-sm" />
                </div>
              )}

              <div className="mt-5 flex justify-center gap-1.5 animate-pulse">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/80"></span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/40"></span>
              </div>

              {/* Cancel button */}
              <div className="mt-5 flex justify-center">
                <button
                  onClick={cancelAIStream}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/30 bg-red-500/8 text-red-400 hover:bg-red-500/15 hover:border-red-400/50 text-[11px] font-mono font-bold transition-all cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  {locale === "ar" ? "إلغاء الطلب" : "Cancel Request"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MASTER SERVICE TAB SWITCHER */}
        <div className="flex items-center gap-2 border-b border-emerald-950/30 pb-5 mb-8 flex-wrap sm:flex-nowrap" id="master_tab_switcher">
          <button
            onClick={() => setActiveTab('compiler')}
            className={`relative flex-1 sm:flex-initial py-2.5 px-6 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
              activeTab === 'compiler'
                ? 'bg-gradient-to-r from-emerald-500/12 to-teal-500/8 border border-emerald-500/35 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.08)]'
                : 'glass-card text-gray-500 hover:text-gray-300 hover:border-emerald-950/60'
            }`}
          >
            {activeTab === 'compiler' && <span className="absolute -bottom-[1.25rem] left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500 to-transparent rounded-full" />}
            <Cpu className="h-3.5 w-3.5" />
            <span>{locale === "ar" ? "مجمّع النظم السيادي" : "Sovereign Compiler"}</span>
            {activeTab === 'compiler' && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className={`relative flex-1 sm:flex-initial py-2.5 px-6 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
              activeTab === 'api'
                ? 'bg-gradient-to-r from-emerald-500/12 to-teal-500/8 border border-emerald-500/35 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.08)]'
                : 'glass-card text-gray-500 hover:text-gray-300 hover:border-emerald-950/60'
            }`}
            id="tab_api_gateway"
          >
            {activeTab === 'api' && <span className="absolute -bottom-[1.25rem] left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500 to-transparent rounded-full" />}
            <Terminal className="h-3.5 w-3.5" />
            <span>{locale === "ar" ? "بوابة المطورين" : "Developer Gateway"}</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`relative flex-1 sm:flex-initial py-2.5 px-6 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-emerald-500/12 to-teal-500/8 border border-emerald-500/35 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.08)]'
                : 'glass-card text-gray-500 hover:text-gray-300 hover:border-emerald-950/60'
            }`}
            id="tab_dashboard"
          >
            {activeTab === 'dashboard' && <span className="absolute -bottom-[1.25rem] left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500 to-transparent rounded-full" />}
            <BarChart3 className="h-3.5 w-3.5" />
            <span>{locale === "ar" ? "لوحة المشاريع" : "Projects"}</span>
            {previousProjects.length > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-bold">
                {previousProjects.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('marketplace')}
            className={`relative flex-1 sm:flex-initial py-2.5 px-6 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-2.5 cursor-pointer ${
              activeTab === 'marketplace'
                ? 'bg-gradient-to-r from-emerald-500/12 to-teal-500/8 border border-emerald-500/35 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.08)]'
                : 'glass-card text-gray-500 hover:text-gray-300 hover:border-emerald-950/60'
            }`}
            id="tab_marketplace"
          >
            {activeTab === 'marketplace' && <span className="absolute -bottom-[1.25rem] left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-500 to-transparent rounded-full" />}
            <Store className="h-3.5 w-3.5" />
            <span>{locale === "ar" ? "متجر الدساتير" : "Marketplace"}</span>
            {activeTab === 'marketplace' && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
          </button>

          {/* Spacer + stats */}
          <div className="hidden sm:flex flex-1 items-center justify-end gap-3">
            <span className="text-[10px] font-mono text-gray-700 flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-emerald-500/50" />
              {locale === "ar" ? "قيد التشغيل" : "LIVE"}
            </span>
          </div>
        </div>

        {/* (Settings moved to modal — opened via gear icon in header) */}

        {/* MARKETPLACE TAB */}
        {activeTab === 'marketplace' && (
          <Suspense fallback={<div className="py-20 text-center text-gray-500 font-mono text-sm animate-pulse">جارٍ تحميل المتجر...</div>}>
            <MarketplacePage
              locale={locale}
              constitution={constitution}
              projectName={projectName}
              addToast={addToast}
              onForkConstitution={(mc) => {
                const forkedConst = {
                  hash: mc.constitution_hash,
                  laws: mc.laws || [],
                  voiceSummaryAr: locale === "ar" ? `دستور منسوخ من ${mc.title}` : `Forked constitution from ${mc.title}`,
                  voiceSummaryEn: `Forked constitution from ${mc.title}`,
                };
                setConstitution(forkedConst);
                setCurrentStep(4);
                setActiveTab('compiler');
                addToast("success", locale === "ar" ? `✓ تم تحميل دستور "${mc.title}" في خط الأنابيب` : `✓ Loaded "${mc.title}" into pipeline`);
              }}
              onPublishConstitution={() => {
                addToast("success", locale === "ar" ? "🎉 دستورك الآن متاح للمجتمع!" : "🎉 Your constitution is now public!");
              }}
            />
          </Suspense>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-2 border-b border-emerald-950/30">
              <BarChart3 className="h-5 w-5 text-emerald-400" />
              <div>
                <h2 className="text-sm font-bold text-white font-mono">
                  {locale === "ar" ? "لوحة إدارة المشاريع" : "Projects Dashboard"}
                </h2>
                <p className="text-[10px] text-gray-500 font-mono">
                  {locale === "ar" ? "جميع مشاريعك المحفوظة محلياً وفي قاعدة البيانات" : "All locally saved & database projects"}
                </p>
              </div>
              <button
                onClick={() => { setActiveTab('compiler'); clearAllGoBack(); }}
                className="mr-auto flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl py-2 px-4 text-xs font-bold font-mono transition-all cursor-pointer"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                {locale === "ar" ? "مشروع جديد" : "New Project"}
              </button>
            </div>
            <ProjectsDashboard
              projects={previousProjects}
              locale={locale}
              onLoadProject={loadProjectIntoState}
              onDeleteProject={handleDeleteProject}
              onClearAll={handleClearAllProjects}
              onNewProject={() => { setActiveTab('compiler'); clearAllGoBack(); }}
            />
          </div>
        )}

        {/* API WORKSPACE TAB CONTROLLER */}
        {activeTab === 'api' && (
          <div className="space-y-6" id="api_workspace_tab_content">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Collapsible details column */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-emerald-950/30">
                    <Terminal className="h-5 w-5 text-emerald-400" />
                    <div className="text-start">
                      <h3 className="text-xs font-bold text-white font-mono uppercase tracking-widest">
                        Documentation & Endpoints Index
                      </h3>
                      <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                        Interactive REST calls compiled securely inside current container server.
                      </p>
                    </div>
                  </div>

                  {/* Route docs map */}
                  <div className="space-y-3 font-mono text-[11px] leading-relaxed">
                    {[
                      {
                        method: "POST",
                        p: "/api/ai/analyze",
                        descAr: "يقوم بقبول هدف المشروع واستخلاص النوايا المهيكلة، الأدوار، الحساسيات، والمخاطر المعمارية عبر الاستنتاج الطبيعي.",
                        descEn: "Receives project prompt intent string and returns structured risk variables and strict architecture sensitivity logs.",
                        payload: { intent: "E-commerce platform..." }
                      },
                      {
                        method: "POST",
                        p: "/api/ai/interrogate",
                        descAr: "يستقبل النوايا والمخرجات السابقة ويولد شجرة أسئلة مصيرية متأقلمة مع الإجابات لحل الديون والخيارات الفنية.",
                        descEn: "Generates custom responsive interrogation question arrays to explore trade-off architectures dynamically.",
                        payload: { intent: "Home booking SaaS...", analysis: {} }
                      },
                      {
                        method: "POST",
                        p: "/api/ai/constitution",
                        descAr: "يقوم بصياغة 4 قوانين دستورية فولاذية غير قابلة للخرق تشمل الهيكل، الأمان، الجودة، والحوكمة التقنية.",
                        descEn: "Formulates exactly 4 unbreakable, highly specific secure governance laws tailored to specified technology choices.",
                        payload: { intent: "Cryptocurrency ledger...", decisions: [] }
                      },
                      {
                        method: "POST",
                        p: "/api/ai/blueprint",
                        descAr: "يقوم بإصدار معمارية الملفات بالكامل، والبرومبت الهندسي الشامل لبدء البناء التلقائي لشركاء البناء الآلي.",
                        descEn: "Outputs full folder layouts, sequence diagrams, database structures, templates, and master prompts for agents.",
                        payload: { intent: "Enterprise system...", decisions: [], constitution: {} }
                      }
                    ].map((route, rIdx) => (
                      <div key={rIdx} className="p-3 bg-[#050810] border border-emerald-950 rounded-lg space-y-2 text-start">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9px] font-bold bg-emerald-500 text-black px-1.5 py-0.5 rounded">
                              {route.method}
                            </span>
                            <span className="text-gray-300 font-bold">{route.p}</span>
                          </div>
                          <span className="text-[9px] text-emerald-600 font-medium">HTTP/1.1</span>
                        </div>
                        <p className="text-gray-400 text-[10px] sm:text-[10.5px] leading-relaxed font-sans">
                          {locale === "ar" ? route.descAr : route.descEn}
                        </p>
                        
                        {/* copy curl */}
                        <div className="bg-black/50 p-2 rounded border border-emerald-950/40 text-[9px] text-[#22c55e] flex items-center justify-between font-mono max-w-full overflow-x-auto whitespace-nowrap scrollbar-thin select-all">
                          <code>
                            curl -X POST http://localhost:3000{route.p} \<br />
                            &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                            &nbsp;&nbsp;-d '{JSON.stringify(route.payload)}'
                          </code>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interactive runnable sandbox playhouse */}
              <div className="lg:col-span-6 bg-[#09101f] border border-emerald-950/40 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-950/30">
                  <div className="flex items-center gap-2 text-start">
                    <Key className="h-5 w-5 text-emerald-400" />
                    <div>
                      <h3 className="text-xs font-bold text-white font-mono uppercase tracking-widest">
                        Sovereign Live Playground Sandbox
                      </h3>
                      <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                        Mutate the parameters and invoke the server controller route instantly.
                      </p>
                    </div>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>

                <div className="space-y-4 text-start font-mono text-xs">
                  {/* Select Endpoint dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                      Select Endpoint Routing Node
                    </label>
                    <select
                      value={sandboxPath}
                      onChange={(e) => {
                        const path = e.target.value;
                        setSandboxPath(path);
                        // pre-fill correct sample JSON config
                        if (path === "/api/ai/analyze") {
                          setSandboxPayload(JSON.stringify({ intent: "A secure split payments ecosystem with real-time audit triggers." }, null, 2));
                        } else if (path === "/api/ai/interrogate") {
                          setSandboxPayload(JSON.stringify({ intent: "Enterprise dashboard for inventory tracking", analysis: { goal: "Automated logistics tracking" } }, null, 2));
                        } else if (path === "/api/ai/constitution") {
                          setSandboxPayload(JSON.stringify({ intent: "High volume stock feed portal", decisions: [{ nodeName: "Database", nodeNameAr: "قاعدة بيانات", options: [{ name: "Redis Cache", recommended: true }] }] }, null, 2));
                        } else if (path === "/api/ai/blueprint") {
                          setSandboxPayload(JSON.stringify({ intent: "Secure API proxy with rate limiting rules", decisions: [], constitution: { laws: [{ id: "SEC_1", titleEn: "API SSL enforced rules" }] } }, null, 2));
                        }
                      }}
                      className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/35 rounded-lg p-2.5 text-xs text-gray-200 focus:outline-none transition-all cursor-pointer font-mono"
                    >
                      <option value="/api/ai/analyze">POST /api/ai/analyze</option>
                      <option value="/api/ai/interrogate">POST /api/ai/interrogate</option>
                      <option value="/api/ai/constitution">POST /api/ai/constitution</option>
                      <option value="/api/ai/blueprint">POST /api/ai/blueprint</option>
                    </select>
                  </div>

                  {/* Config payload editor */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">
                        Configure HTTP JSON Payload
                      </label>
                      <span className="text-[9px] text-gray-600 font-sans">INPUT DATA BODY</span>
                    </div>
                    <textarea
                      value={sandboxPayload}
                      onChange={(e) => setSandboxPayload(e.target.value)}
                      rows={6}
                      className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/35 text-emerald-300 rounded-lg p-3 text-xs focus:outline-none transition-all resize-none font-mono"
                    />
                  </div>

                  {/* Send call request button */}
                  <button
                    onClick={runSandboxInvoke}
                    disabled={sandboxLoading}
                    className="w-full py-2.5 rounded bg-emerald-500 text-black hover:bg-emerald-400 font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.25)] flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    {sandboxLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>{locale === "ar" ? "جاري الاستدعاء..." : "Executing Call..."}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{locale === "ar" ? "إرسال واستدعاء سيادي مفعّل" : "Invoke Safe REST Agent Route"}</span>
                      </>
                    )}
                  </button>

                  {/* Response black terminal window */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-gray-400 font-bold uppercase">Response Standard Output (JSON)</span>
                      <span className={`px-1.5 rounded font-mono ${sandboxResponse.includes("error") ? "bg-red-950 text-red-400" : "bg-emerald-950 text-emerald-400"}`}>
                        {sandboxLoading ? "PENDING..." : sandboxResponse ? "200 OK" : "IDLE"}
                      </span>
                    </div>

                    <div className="bg-[#030509] border border-emerald-950/60 rounded-lg p-3 max-h-[180px] overflow-y-auto font-mono text-[9.5px] leading-relaxed text-emerald-400 shadow-inner select-all scrollbar-thin">
                      {sandboxLoading ? (
                        <div className="flex items-center gap-2 text-gray-500 py-4 justify-center">
                          <RefreshCw className="h-4 w-4 animate-spin text-emerald-500" />
                          <span>Streaming node content buffer...</span>
                        </div>
                      ) : sandboxResponse ? (
                        <pre className="whitespace-pre">{sandboxResponse}</pre>
                      ) : (
                        <span className="text-gray-600 italic">// Invoke the REST action to print server-rendered data buffer keys.</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 0: PROMPT INTERACTION / INPUT INTENT */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {activeTab === 'compiler' && currentStep === 0 && (
          <div className="space-y-10" id="stage_zero_container">

            {/* ══════════════════════════════════════════════════════
                HERO SECTION — Modern Redesign
            ══════════════════════════════════════════════════════ */}
            <div className="relative overflow-hidden rounded-3xl" id="hero_section">

              {/* Background layers */}
              <div className="absolute inset-0 hero-grid-bg opacity-60 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/20 via-transparent to-transparent pointer-events-none" />

              {/* Background Network Video */}
              <div
                className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none select-none"
                style={!darkMode ? { filter: "invert(1) hue-rotate(180deg)" } : {}}
              >
                <video
                  src="/videos/bg-network.mp4"
                  autoPlay muted loop playsInline
                  className="absolute inset-0 w-full h-full object-cover scale-110"
                  style={{ opacity: darkMode ? 0.22 : 0.16 }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#04060b]/20 via-transparent to-[#04060b]/80" />
              </div>

              {/* Glow orbs */}
              <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/6 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none" />

              {/* Hero Content */}
              <div className="relative z-10 px-6 pt-12 pb-10 text-center max-w-4xl mx-auto">

                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/8 text-emerald-400 font-mono text-[11px] mb-5 animate-fade-down shimmer">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{locale === "ar" ? "نظام حوكمة الذكاء الاصطناعي الدستوري  · v1.5" : "Constitutional AI Governance System · v1.5"}</span>
                  <Sparkles className="h-3 w-3 opacity-70" />
                </div>

                {/* Main Headline */}
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.1] tracking-tight mb-4 animate-fade-up">
                  {locale === "ar" ? (
                    <>
                      <span className="block">حوّل أفكارك إلى</span>
                      <span className="block text-gradient-hero mt-1">دستور هندسي فولاذي</span>
                    </>
                  ) : (
                    <>
                      <span className="block">Transform Ideas Into</span>
                      <span className="block text-gradient-hero mt-1">Unbreakable Architecture</span>
                    </>
                  )}
                </h1>

                {/* Sub headline */}
                <p className="text-gray-400 text-sm md:text-base leading-relaxed max-w-2xl mx-auto mb-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
                  {locale === "ar"
                    ? "خط أنابيب ذكي من 5 مراحل يحول فكرتك الخام إلى مواصفات هندسية كاملة — تحليل، استجواب، قرارات، دستور، وبلوبرنت تقني بكود حقيقي."
                    : "A 5-stage intelligent pipeline that transforms your raw idea into complete engineering specifications — analysis, interrogation, decisions, constitution, and a real-code blueprint."}
                </p>

                {/* ── Stats Row — Live from /api/stats ── */}
                <div className="flex flex-wrap items-center justify-center gap-3 mb-7 animate-fade-up" style={{ animationDelay: "0.15s" }}>
                  {[
                    { value: "5",  labelAr: "مراحل ذكاء اصطناعي", labelEn: "AI Pipeline Stages",  color: "#10b981", icon: "🔗" },
                    { value: String(platformStats.total_projects  || previousProjects.length || "0"), labelAr: "مشروع معمّد", labelEn: "Projects Sealed", color: "#06b6d4", icon: "📦" },
                    { value: String(platformStats.total_constitutions || "0"), labelAr: "دستور مُصاغ", labelEn: "Constitutions", color: "#a855f7", icon: "📜" },
                    { value: String(platformStats.total_blueprints || "0"), labelAr: "بلوبرنت تقني", labelEn: "Blueprints", color: "#f59e0b", icon: "🏗️" },
                  ].map((s, i) => (
                    <div key={i} className="stat-card px-4 py-3 rounded-xl text-center min-w-[92px] animate-count-up" style={{ animationDelay: `${0.2 + i * 0.07}s` }}>
                      <div className="text-lg mb-0.5">{s.icon}</div>
                      <div className="text-xl font-black font-mono leading-none" style={{ color: s.color }}>{s.value}</div>
                      <div className="text-[9px] text-gray-600 mt-0.5 font-mono uppercase tracking-wide">{locale === "ar" ? s.labelAr : s.labelEn}</div>
                    </div>
                  ))}
                </div>

                {/* ── CTA Buttons ── */}
                <div className="flex flex-wrap items-center justify-center gap-3 animate-fade-up" style={{ animationDelay: "0.25s" }}>
                  <button
                    onClick={() => { document.getElementById("intent_input_card")?.scrollIntoView({ behavior: "smooth" }); }}
                    className="btn-primary inline-flex items-center gap-2.5 px-7 py-3 rounded-xl font-mono text-sm font-bold"
                  >
                    <Zap className="h-4 w-4" />
                    <span>{locale === "ar" ? "ابدأ التحليل الآن" : "Start Analysis"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => setShowVideoModal(true)}
                    className="btn-ghost inline-flex items-center gap-2.5 px-5 py-3 rounded-xl font-mono text-sm group"
                  >
                    <span className="h-7 w-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/30 transition-all glow-emerald-sm">
                      <Play className="h-3 w-3 text-emerald-400 fill-emerald-400 translate-x-0.5" />
                    </span>
                    <span>{locale === "ar" ? "شاهد الفيديو" : "Watch Demo"}</span>
                  </button>

                  <button
                    onClick={() => setShowTutorialModal(true)}
                    className="btn-ghost inline-flex items-center gap-2.5 px-5 py-3 rounded-xl font-mono text-sm"
                  >
                    <BookOpen className="h-4 w-4 text-emerald-400" />
                    <span>{locale === "ar" ? "دليل الاستخدام" : "Tutorial"}</span>
                  </button>

                  <button
                    onClick={() => setShowQuickTemplates(true)}
                    className="btn-primary inline-flex items-center gap-2.5 px-5 py-3 rounded-xl font-mono text-sm"
                    style={{ background: "linear-gradient(135deg,#00e5a022,#00bfff11)", border: "1px solid #00e5a044" }}
                  >
                    <span style={{ fontSize: 14 }}>⚡</span>
                    <span>{locale === "ar" ? "قوالب سريعة" : "Quick Templates"}</span>
                  </button>
                </div>

              </div>

              {/* ── Feature Grid ── */}
              <div className="relative z-10 px-6 pb-8">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 max-w-5xl mx-auto">
                  {[
                    { icon: "🔍", labelAr: "تحليل النوايا", labelEn: "Intent Analysis", desc: "Stage 1", color: "emerald" },
                    { icon: "🎯", labelAr: "الاستجواب العميق", labelEn: "Deep Interrogation", desc: "Stage 2", color: "cyan" },
                    { icon: "⚖️", labelAr: "مجلس القرارات", labelEn: "Decision Council", desc: "Stage 3", color: "blue" },
                    { icon: "📜", labelAr: "الدستور الهندسي", labelEn: "Constitution", desc: "Stage 4", color: "purple" },
                    { icon: "🏗️", labelAr: "البلوبرنت التقني", labelEn: "Technical Blueprint", desc: "Stage 5", color: "teal" },
                    { icon: "🚀", labelAr: "تصدير كامل", labelEn: "Full Export", desc: "ZIP·PDF·GitHub", color: "amber" },
                  ].map((f, i) => (
                    <div
                      key={i}
                      className="feature-card glass-card rounded-xl p-3.5 text-center cursor-default"
                      style={{ animationDelay: `${0.3 + i * 0.06}s` }}
                    >
                      <div className="text-2xl mb-1.5">{f.icon}</div>
                      <div className="text-[11px] font-bold text-white leading-tight">{locale === "ar" ? f.labelAr : f.labelEn}</div>
                      <div className="text-[9px] font-mono text-gray-600 mt-0.5 uppercase tracking-widest">{f.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Main input card and presets panel — IntentComposer */}
            <IntentComposer
              projectName={projectName}
              setProjectName={setProjectName}
              systemType={systemType}
              setSystemType={setSystemType}
              rawIntent={rawIntent}
              setRawIntent={setRawIntent}
              locale={locale}
              onSubmit={() => executeIntentAnalysis(getCompiledIntent())}
              loading={loading}
              addToast={addToast}
              previousProjects={previousProjects}
              onLoadProject={loadProjectIntoState}
              onClearProjects={() => {
                setPreviousProjects([]);
                localStorage.removeItem("caeos_projects_registry");
              }}
            />
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 1: INTENT EXTRACTION & CONSTRAINTS VIEW */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {activeTab === 'compiler' && currentStep === 1 && analysis && (
          <div className="space-y-6" id="stage_one_container">
            <SovereignVoiceNarrator 
              textAr={analysis.voiceSummaryAr || ""} 
              textEn={analysis.voiceSummaryEn || ""} 
              stageTitle={locale === "ar" ? "تحليل الأهداف والكيانات البرمجية" : "Intent Extraction & Object Boundaries"}
              locale={locale} 
              settings={settings}
              updateSettings={updateSettings}
            />

            {/* Stage Title */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="stage-section-header rounded-2xl p-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-emerald-950/25 pb-4 mb-5">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-2 text-[10px] text-emerald-400 font-mono tracking-widest uppercase bg-emerald-500/5 border border-emerald-500/15 px-2.5 py-1 rounded-full mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Stage 01 · Layered Extraction
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    {locale === "ar" ? "تحليل النوايا ورصد حساسية الثغرات" : "Intent Extraction & Vulnerability Mapping"}
                  </h3>
                </div>
                <div className="text-end font-mono text-xs text-gray-600 hidden sm:block">
                  <div className="text-[9px] uppercase tracking-widest mb-1">{locale === "ar" ? "المدخل المكتوب" : "Captured Intent"}</div>
                  <span className="block text-gray-400 font-sans line-clamp-2 max-w-[200px] text-[10px] leading-relaxed">{rawIntent}</span>
                </div>
              </div>

              {/* Grid block displaying extracted cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Core Objective Card */}
                <div className="glass-card rounded-xl p-4 space-y-3 border-t-2 border-t-emerald-500/40">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                      <Activity className="h-3.5 w-3.5 text-emerald-400" />
                    </div>
                    <span className="text-[11px] font-bold text-emerald-300 font-mono uppercase tracking-wider">{locale === "ar" ? "الهدف الجوهري" : "Core Objective"}</span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    {locale === "ar" ? analysis.goalAr : analysis.goal}
                  </p>
                  <div className="pt-2 border-t border-emerald-950/20 flex items-center gap-2">
                    <span className="text-[9px] font-mono bg-emerald-500/8 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest">
                      {locale === "ar" ? analysis.systemTypeAr : analysis.systemType}
                    </span>
                  </div>
                </div>

                {/* Extracted Entities */}
                <div className="glass-card rounded-xl p-4 space-y-3 border-t-2 border-t-cyan-500/40">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                      <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                    </div>
                    <span className="text-[11px] font-bold text-cyan-300 font-mono uppercase tracking-wider">{locale === "ar" ? "الكيانات الهندسية" : "Relational Entities"}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(locale === "ar" ? (analysis.entitiesAr || []) : (analysis.entities || [])).map((entity, i) => (
                      <span key={i} className="entity-tag">{entity}</span>
                    ))}
                  </div>
                </div>

                {/* Red Flag Security Vulnerabilities */}
                <div className="rounded-xl p-4 space-y-3 border border-red-950/40 border-t-2 border-t-red-500/50 bg-red-950/5">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                      <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
                    </div>
                    <span className="text-[11px] font-bold text-red-300 font-mono uppercase tracking-wider">{locale === "ar" ? "مخاطر الأمان" : "Security Risks"}</span>
                  </div>
                  <div className="space-y-1.5">
                    {(locale === "ar" ? (analysis.risksAr || []) : (analysis.risks || [])).map((risk, i) => (
                      <div key={i} className="risk-tag text-[11px] text-gray-300 flex items-start gap-2">
                        <span className="text-red-400 font-mono mt-0.5 shrink-0">▸</span>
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
                  {(locale === "ar" ? (analysis.constraintsAr || []) : (analysis.constraints || [])).map((constraint, i) => (
                    <div key={i} className="flex items-center gap-2 bg-gray-950/50 p-2.5 rounded border border-yellow-950/10 text-xs text-gray-300">
                      <div className="h-2 w-2 rounded-full bg-yellow-400 shrink-0" />
                      <span>{constraint}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Questions to configure details (The Interrogation form) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="stage-section-header rounded-2xl p-6 space-y-6"
              id="questions_card"
            >
              <div className="flex items-center justify-between border-b border-emerald-950/25 pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <Terminal className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div>
                    <span className="text-[9px] text-emerald-400/70 font-mono uppercase tracking-widest block">Stage 02 · Interrogation</span>
                    <h4 className="text-sm font-bold text-white font-mono">
                      {locale === "ar" ? "محرك الاستجواب واستنتاج براهين القرار" : "Decision Intel — Blueprint Questionnaire"}
                    </h4>
                  </div>
                </div>
                <span className="text-[10px] font-mono bg-emerald-500/8 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                  {questions.length} {locale === "ar" ? "قرارات معلقة" : "Pending Decisions"}
                </span>
              </div>

              <SovereignVoiceNarrator 
                textAr={questionsVoiceSummaryAr || ""} 
                textEn={questionsVoiceSummaryEn || ""} 
                stageTitle={locale === "ar" ? "قناة الاستجواب والقرارات التقنية" : "Strategic Architectural Interrogation"}
                locale={locale} 
                settings={settings}
                updateSettings={updateSettings}
              />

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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {(Array.isArray(q.options) ? q.options : []).map((opt) => {
                        const isSelected = answers[q.id] === opt.value;
                        return (
                          <div
                            key={opt.value}
                            onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt.value }))}
                            className={`option-card rounded-xl p-4 text-start space-y-2 ${isSelected ? 'selected' : ''}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-xs font-bold font-mono ${isSelected ? 'text-emerald-300' : 'text-gray-300'}`}>
                                {locale === "ar" ? opt.textAr : opt.textEn}
                              </span>
                              <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                isSelected ? 'border-emerald-400 bg-emerald-500/10' : 'border-gray-700'
                              }`}>
                                {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                              </div>
                            </div>
                            <p className="text-[10px] text-gray-500 leading-relaxed">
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
            </motion.div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 2: DECISION SYSTEM COMPARATIVE MATRIX */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {activeTab === 'compiler' && currentStep === 2 && (
          <div className="space-y-6" id="stage_two_container">
            <SovereignVoiceNarrator 
              textAr={decisionsVoiceSummaryAr || ""} 
              textEn={decisionsVoiceSummaryEn || ""} 
              stageTitle={locale === "ar" ? "مجلس القرارات والمقارنات المعمارية" : "Technology Architecture & Tradeoffs Matrix"}
              locale={locale} 
              settings={settings}
              updateSettings={updateSettings}
            />

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="stage-section-header rounded-2xl p-6 space-y-6"
            >
              <div className="flex items-center gap-3 border-b border-emerald-950/25 pb-4">
                <div className="h-8 w-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Database className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <span className="text-[9px] text-emerald-400/70 font-mono uppercase tracking-widest block">Stage 03 · Decision Council</span>
                  <h3 className="text-lg font-bold text-white">
                    {locale === "ar" ? "مجلس القرارات ومقارنة المعماريات التقنية" : "Sovereign Technology Decision Matrix"}
                  </h3>
                </div>
              </div>

              {/* Decision Grid Cards Comparison */}
              <div className="space-y-6 mt-4">
                {decisions.map((decision, dIdx) => (
                  <div key={dIdx} className="glass-card rounded-xl p-4 space-y-4">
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
                      {(Array.isArray(decision.options) ? decision.options : []).map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`decision-opt-card rounded-xl p-4 relative overflow-hidden ${opt.recommended ? 'recommended' : ''}`}
                        >
                          {opt.recommended && (
                            <div className="absolute top-2.5 right-3 flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              {locale === "ar" ? "موصى به" : "Recommended"}
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2 mb-3">
                            <h5 className={`text-xs font-bold font-mono ${opt.recommended ? 'text-emerald-300' : 'text-gray-300'}`}>{opt.name}</h5>
                          </div>

                          {/* Score bar */}
                          <div className="flex items-center gap-2 mb-3">
                            <div className="score-bar flex-1" style={{ "--score-pct": `${opt.score}%` } as React.CSSProperties}>
                              <div className="score-bar-fill" style={{ width: `${opt.score}%` }} />
                            </div>
                            <span className={`text-[10px] font-mono font-black shrink-0 ${opt.score >= 80 ? 'text-emerald-400' : 'text-gray-400'}`}>{opt.score}/100</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/5 text-[11px] leading-relaxed">
                            <div className="space-y-1">
                              <span className="text-[9px] uppercase font-mono text-emerald-400/80 block font-bold">✔ {locale === "ar" ? "المزايا" : "Advantages"}</span>
                              <p className="text-gray-400">{locale === "ar" ? opt.advantagesAr : opt.advantagesEn}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[9px] uppercase font-mono text-red-400/80 block font-bold">✘ {locale === "ar" ? "القيود" : "Limitations"}</span>
                              <p className="text-gray-400">{locale === "ar" ? opt.disadvantagesAr : opt.disadvantagesEn}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Rationale explanation banner */}
                    <div className="rationale-banner p-3.5 rounded-xl text-[11px] flex gap-3 leading-relaxed">
                      <Cpu className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-emerald-300 text-[10px] font-mono uppercase tracking-wide block mb-1">
                          {locale === "ar" ? "تبرير التوصية السيادية" : "Sovereign Recommendation Rationale"}
                        </span>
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
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    onClick={executeDecisionMatrix}
                    disabled={loading}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded border border-gray-800/80 bg-gray-900/50 text-gray-400 hover:text-white text-xs font-mono transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    title={locale === "ar" ? "أعد توليد مجلس القرارات" : "Regenerate decision council"}
                  >
                    <RotateCcw className="h-3 w-3" />
                    {locale === "ar" ? "أعد توليد المجلس" : "Redo Decisions"}
                  </button>
                  {/* Architecture Debate Button */}
                  <motion.button
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setShowDebate(true)}
                    disabled={loading}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 text-xs font-mono font-bold transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    title={locale === "ar" ? "مناظرة المعماريات — ذكاءان يتجادلان وأنت الحكم" : "Architecture Debate — two AI models argue, you decide"}
                  >
                    <Swords className="h-3 w-3" />
                    {locale === "ar" ? "⚔️ ناظِر المعماريات" : "⚔️ Debate"}
                  </motion.button>
                  <button
                    id="btn_constitution"
                    onClick={generateConstitution}
                    className="px-6 py-2.5 rounded bg-emerald-500 text-black hover:bg-emerald-400 text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] cursor-pointer"
                  >
                    {locale === "ar" ? "المتابعة لصياغة مواد الدستور" : "Compile Project Constitution →"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 3: CONSTITUTION BUILDING */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {activeTab === 'compiler' && currentStep === 3 && constitution && (
          <div className="space-y-6" id="stage_three_container">
            <SovereignVoiceNarrator 
              textAr={constitution.voiceSummaryAr || ""} 
              textEn={constitution.voiceSummaryEn || ""} 
              stageTitle={locale === "ar" ? "صياغة مذكرات الدستور البرمجي" : "Rigid System Laws & Architecture Constitution"}
              locale={locale} 
              settings={settings}
              updateSettings={updateSettings}
            />

            {/* Laws display (Antique Futuristic Scrolls layout) */}
            <div className="space-y-6 bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 relative overflow-hidden w-full" id="constitution_scrolling_list">
              <div className="absolute top-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-transparent to-transparent w-full" />
              
              <div className="flex items-start justify-between border-b border-emerald-950/30 pb-4">
                <div className="space-y-1">
                  <span className="text-xs text-emerald-400 font-mono tracking-widest uppercase">Stage 03: Constitution Formulation</span>
                  <h3 className="text-xl font-bold text-white">
                    {locale === "ar" ? "مسودة وثيقة الدستور البرمجي للحرص الفني" : "Tailored Project Coding Guidelines & Laws"}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={generateConstitution}
                    disabled={loading}
                    className="flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded-lg border border-gray-800/80 bg-gray-900/50 text-gray-400 hover:text-white hover:bg-gray-800 transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    title={locale === "ar" ? "أعد توليد الدستور" : "Regenerate Constitution"}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>{locale === "ar" ? "إعادة" : "Redo"}</span>
                  </button>
                  <button
                    onClick={exportConstitutionJson}
                    disabled={exportingJson}
                    className="flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded-lg border border-blue-900/40 bg-blue-500/5 text-blue-400 hover:bg-blue-500/10 transition-all disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    title={locale === "ar" ? "تصدير JSON Schema" : "Export JSON Schema"}
                  >
                    <Download className="h-3 w-3" />
                    <span>JSON</span>
                  </button>
                  <button
                    onClick={() => { setShowVersionHistory(true); fetchConstitutionVersions(); }}
                    className="flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded-lg border border-emerald-950/50 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-700/50 transition-all cursor-pointer"
                    title={locale === "ar" ? "سجل إصدارات الدستور" : "Constitution Version History"}
                  >
                    <History className="h-3 w-3" />
                    <span>{locale === "ar" ? "الإصدارات" : "History"}</span>
                  </button>
                  <div className="text-end">
                    <span className="text-[10px] uppercase font-mono text-gray-500 leading-none">CONSTITUTION SIG</span>
                    <span className="block text-xs font-bold text-emerald-400 mt-1 font-mono">{constitution.hash}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                {(constitution.laws || []).map((law, idx) => {
                  const lawConfig = [
                    { cls: 'law-architecture', badge: locale === "ar" ? "المعمارية" : "ARCHITECTURE", icon: "🏗️", color: "text-emerald-400", accent: "border-emerald-400/20 bg-emerald-500/5" },
                    { cls: 'law-security',     badge: locale === "ar" ? "الأمان" : "SECURITY",        icon: "🔐", color: "text-red-400",     accent: "border-red-400/20 bg-red-500/5" },
                    { cls: 'law-quality',      badge: locale === "ar" ? "الجودة" : "QUALITY",          icon: "⭐", color: "text-blue-400",   accent: "border-blue-400/20 bg-blue-500/5" },
                    { cls: 'law-governance',   badge: locale === "ar" ? "الحوكمة" : "GOVERNANCE",      icon: "⚖️", color: "text-purple-400", accent: "border-purple-400/20 bg-purple-500/5" },
                  ][idx % 4];
                  return (
                    <motion.div
                      key={law.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.07 }}
                      className={`law-card ${lawConfig.cls} rounded-xl p-5 space-y-4`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{lawConfig.icon}</span>
                          <div>
                            <span className={`text-[9px] font-mono font-bold uppercase tracking-widest ${lawConfig.color} inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${lawConfig.accent} mb-1.5`}>
                              <Shield className="h-2.5 w-2.5" />
                              {lawConfig.badge}
                            </span>
                            <h4 className={`text-sm font-bold ${lawConfig.color}`}>
                              {locale === "ar" ? law.titleAr : law.titleEn}
                            </h4>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className="text-[40px] font-black text-white/4 font-mono leading-none select-none">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <button
                            onClick={() => copyLawToClipboard(law, idx)}
                            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-mono text-gray-400 hover:text-white transition-all cursor-pointer"
                            title={locale === "ar" ? "نسخ القانون" : "Copy law"}
                          >
                            {copiedLawIdx === idx
                              ? <><CheckCircle className="h-2.5 w-2.5 text-emerald-400" /><span className="text-emerald-400">Copied!</span></>
                              : <><Copy className="h-2.5 w-2.5" /><span>{locale === "ar" ? "نسخ" : "Copy"}</span></>
                            }
                          </button>
                        </div>
                      </div>

                      <p className="text-[11px] text-gray-300 leading-relaxed bg-black/25 p-3.5 rounded-lg border border-white/5 italic font-mono">
                        {locale === "ar" ? law.descriptionAr : law.descriptionEn}
                      </p>

                      <div className="rationale-banner p-3 rounded-lg text-[11px] leading-relaxed flex gap-2.5">
                        <Cpu className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <p className="text-gray-400">{locale === "ar" ? law.relevanceAr : law.relevanceEn}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* ── Constitution Strength Meter ── */}
            <ConstitutionStrengthMeter constitution={constitution} locale={locale} />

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
                comparison && (
                  <ErrorBoundary locale={locale} componentName="SovereignComparison">
                    <SovereignComparison comparison={comparison} locale={locale} />
                  </ErrorBoundary>
                )
              )}
            </div>

            {/* Grandose System Compilation Sealing Panel */}
            <div className="bg-[#09101f] border border-emerald-900/50 rounded-xl p-6 sm:p-8 space-y-6 shadow-xl relative max-w-4xl mx-auto w-full mt-8" id="ratification_side_panel">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-emerald-500/10 via-emerald-400 to-transparent animate-pulse" />
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-4 border-b border-emerald-950/40">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-emerald-500/5 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.1)]">
                    <Shield className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-emerald-400 tracking-wider block">
                      Autonomous Seal Contract
                    </span>
                    <h3 className="text-white text-sm font-bold">
                      {locale === "ar" ? "ختم وتعميد البنية الحاكم للنظام السيادي" : "Authorize Sovereign Architectural Conformance Seal"}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-[#050810] px-3.5 py-1.5 rounded-lg border border-emerald-950 text-xs font-mono">
                  <Lock className="h-3 w-3 text-emerald-400" />
                  <span className="text-gray-400 uppercase tracking-wide">SECURE SHA-2 GUID:</span>
                  <span className="text-emerald-400 font-bold">{constitution.hash}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-yellow-950/40 bg-yellow-500/5 space-y-2 text-xs leading-relaxed text-yellow-300">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span className="font-bold uppercase tracking-wider text-[11px]">Sovereign Law & Security Execution Directive</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  {locale === "ar" ? "بتعميد الدستور الحالي، تفوض الحارس البرمجي (CAEOS Sentinel) لمنع أي تغيير في بنية الملفات ومجلدات الاستضافة أو البوابات الأمنية تحت طائلة التنبيه الفوري وإبطال تجميع المقترح المحدث." : "By sealing this constitution, you authorize strict automated restrictions preventing multi-agent conflicts, direct database overrides, and unmonitored script injections."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                {/* 1. Ratifier Signee Form */}
                <div className="space-y-2 text-start">
                  <label className="text-[10px] font-mono uppercase font-bold text-gray-400 block tracking-wider">
                    {locale === "ar" ? "لقب أو توقيع المعماري المسؤول" : "Chief Architect Authorization Signature"}
                  </label>
                  <input
                    id="ratifier_input"
                    type="text"
                    value={ratifierName}
                    onChange={(e) => setRatifierName(e.target.value)}
                    placeholder={locale === "ar" ? "مثال: م. سليمان بن صقر (رئيس الحوكمة)" : "e.g. Chief Architect David M."}
                    className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/30 rounded-lg p-3 text-xs dark:text-gray-100 placeholder-gray-600 focus:outline-none transition-all font-mono"
                  />
                  <span className="text-[9px] text-gray-500 block">
                    {locale === "ar" ? "💡 يتم ملء خانة التوقيع تلقائياً من خيارات الإعدادات النشطة." : "💡 Syncs of authorization presets are managed inside the system Settings panel."}
                  </span>
                </div>

                {/* 2. Glow Action Trigger */}
                <div>
                  <button
                    id="btn_ratify"
                    onClick={ratifyAndBuildBlueprint}
                    className="w-full py-3.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-black hover:from-emerald-400 hover:to-teal-400 font-mono text-xs font-bold transition-all shadow-[0_0_25px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Shield className="h-4 w-4" />
                    <span>{locale === "ar" ? "اعتماد، تعميد الختم وتوليد البنية" : "Seal & Build Conforming System"}</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-center pt-2">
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
        )}

        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {/* STAGE 4: CONVERTED SYSTEM IMMUTABLE BLUEPRINT, STABILITY FORECAST, AND RED TEAM AUDIT */}
        {/* ---------------------------------------------------------------------------------------------------------------------------------------- */}
        {activeTab === 'compiler' && currentStep === 4 && blueprint && forecast && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="stage_four_container">
            {/* Sovereign Dynamic System Conformance Master Report */}
            <div className="lg:col-span-12 space-y-6">
              <SovereignVoiceNarrator 
                textAr={blueprint.voiceSummaryAr || ""} 
                textEn={blueprint.voiceSummaryEn || ""} 
                stageTitle={locale === "ar" ? "تعميد الهيكل المعماري والبرومبت الهندسي" : "Conformed Implementation Blueprint & Compliance Summary"}
                locale={locale} 
                settings={settings}
                updateSettings={updateSettings}
              />
              <ErrorBoundary locale={locale} componentName="SovereignFinalReport">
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
              </ErrorBoundary>
            </div>

            {/* ── Phase 9C: AI Architecture Advisor (floating) ── */}
            {constitution && blueprint && (
              <div className="lg:col-span-12 flex justify-end pb-2">
                <ErrorBoundary locale={locale} componentName="AIAdvisor">
                  <AIAdvisor
                    constitution={constitution}
                    blueprint={blueprint}
                    locale={locale}
                    projectName={projectName}
                  />
                </ErrorBoundary>
              </div>
            )}

            {/* Left Blueprint Area */}
            <div className="lg:col-span-8 space-y-6">
              {/* Conformance Metrics Dash */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="stage-section-header rounded-2xl p-6 space-y-5 relative"
              >
                <div className="flex items-start justify-between gap-3 border-b border-emerald-950/25 pb-4">
                  <div>
                    <span className="inline-flex items-center gap-2 text-[9px] text-emerald-400 font-mono tracking-widest uppercase bg-emerald-500/5 border border-emerald-500/15 px-2.5 py-1 rounded-full mb-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Stage 05 · Blueprint & Forecast
                    </span>
                    <p className="text-[10px] text-gray-500 font-mono">
                      SIGNED: {ratifierName.toUpperCase()} · ID: {constitution?.hash}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-emerald-500/8 border border-emerald-500/20 px-2.5 py-1.5 rounded-full text-[10px] text-emerald-400 font-mono">
                    <CheckCircle className="h-3 w-3" />
                    <span>{locale === "ar" ? "معمّد ومصدّق" : "Sealed & Authorized"}</span>
                  </div>
                </div>

                {/* Metrics Score Blocks */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                  {[
                    { icon: "🛡️", titleAr: "معدل الحصانة",   titleEn: "Health Score",    metric: forecast.healthScore,          scoreColor: (s:number) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#ef4444" },
                    { icon: "🔐", titleAr: "مخاطر الثغرات",  titleEn: "Security Safety", metric: forecast.securityRisk,         scoreColor: (s:number) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#ef4444" },
                    { icon: "⚙️", titleAr: "الديون التقنية", titleEn: "Technical Debt",  metric: forecast.technicalDebt,        scoreColor: (s:number) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#ef4444" },
                    { icon: "📊", titleAr: "استقرار الكود",  titleEn: "Agent Stability", metric: forecast.agentStability,       scoreColor: (s:number) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#ef4444" },
                    { icon: "🔧", titleAr: "مؤشر الصيانة",  titleEn: "Maintainability", metric: forecast.maintainabilityIndex, scoreColor: (s:number) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#ef4444" },
                  ].map((block, bIdx) => {
                    const pct = block.metric.score;
                    return (
                      <div key={bIdx} className="metric-score-block rounded-xl p-3.5 space-y-2 relative group cursor-help text-center">
                        {/* Interactive Tooltip on Hover */}
                        <div className="absolute bottom-full left-1/2 min-w-[200px] -translate-x-1/2 mb-2 bg-[#050810] border border-emerald-950 p-2.5 rounded text-[10px] text-gray-400 leading-normal hidden group-hover:block z-50 text-start shadow-2xl">
                          <span className="font-bold text-white block mb-0.5">{locale === "ar" ? block.metric.labelAr : block.metric.labelEn}</span>
                          {locale === "ar" ? block.metric.detailsAr : block.metric.detailsEn}
                        </div>

                        <div className="text-lg mb-1">{block.icon}</div>
                        <div className="text-xl font-bold font-mono tracking-tight pt-1" style={{ color: block.scoreColor(pct) }}>
                          {pct}%
                        </div>
                        <div className="score-bar w-full mt-1">
                          <div className="score-bar-fill" style={{ width: `${pct}%`, background: block.scoreColor(pct) }} />
                        </div>
                        <div className="text-[9px] text-gray-500 font-mono uppercase tracking-widest leading-none mt-1">
                          {locale === "ar" ? block.titleAr : block.titleEn}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Constitutional Complexity Score */}
                {blueprint && (
                  <div className="pt-4 border-t border-emerald-950/20">
                    <Suspense fallback={<div className="h-32 rounded-2xl bg-white/2 animate-pulse" />}>
                      <ComplexityGauge
                        blueprint={blueprint}
                        constitution={constitution}
                        decisions={decisions}
                        systemType={systemType}
                        locale={locale}
                      />
                    </Suspense>
                  </div>
                )}

                {/* Architecture Cost Estimator Widget */}
                {(loadingCost || costEstimate) && (
                  <div className="pt-4 border-t border-emerald-950/20">
                    <div className="flex items-center gap-2 mb-3">
                      <DollarSign className="h-4 w-4 text-amber-400" />
                      <span className="text-xs font-mono uppercase font-bold text-amber-400 tracking-widest">
                        {locale === "ar" ? "تقدير التكلفة الشهرية للبنية التحتية" : "Infrastructure Cost Estimator"}
                      </span>
                      {loadingCost && <RefreshCw className="h-3.5 w-3.5 text-amber-400 animate-spin" />}
                    </div>

                    {loadingCost && (
                      <div className="grid grid-cols-3 gap-3">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="h-28 rounded-lg bg-amber-500/5 border border-amber-950/30 animate-pulse" />
                        ))}
                      </div>
                    )}

                    {!loadingCost && costEstimate?.providers && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                          {costEstimate.providers.map((prov: any, pIdx: number) => {
                            const isRecommended = costEstimate.recommendedMVP?.name === prov.name;
                            return (
                              <div key={pIdx} className={`p-4 rounded-lg border space-y-3 relative overflow-hidden ${isRecommended ? "border-amber-500/40 bg-amber-500/5" : "border-emerald-950/40 bg-[#050810]"}`}>
                                {isRecommended && (
                                  <span className="absolute top-0 right-0 text-[9px] bg-amber-500 text-black font-bold px-1.5 py-0.5 rounded-bl uppercase tracking-wider">
                                    {locale === "ar" ? "مُوصى" : "Recommended"}
                                  </span>
                                )}
                                <div className="flex items-center gap-2">
                                  <Server className={`h-4 w-4 ${isRecommended ? "text-amber-400" : "text-emerald-400"}`} />
                                  <span className="text-xs font-bold font-mono text-white">{prov.name}</span>
                                </div>
                                <div className={`text-2xl font-bold font-mono ${isRecommended ? "text-amber-400" : "text-emerald-300"}`}>
                                  {prov.monthlyTotal === 0 ? locale === "ar" ? "مجاناً" : "Free" : `$${prov.monthlyTotal}`}
                                  {prov.monthlyTotal > 0 && <span className="text-[11px] text-gray-500 font-normal">/شهر</span>}
                                </div>
                                <div className="space-y-1">
                                  {(prov.breakdown || []).map((item: any, iIdx: number) => (
                                    <div key={iIdx} className="flex justify-between text-[10px] font-mono">
                                      <span className="text-gray-400 truncate">{item.service}</span>
                                      <span className="text-gray-300 shrink-0 ml-2">{item.cost === 0 ? locale === "ar" ? "مجاني" : "Free" : `$${item.cost}`}</span>
                                    </div>
                                  ))}
                                </div>
                                {(prov.pros || []).slice(0, 1).map((pro: string, proIdx: number) => (
                                  <div key={proIdx} className="text-[10px] text-emerald-400/70 font-mono">✓ {pro}</div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                        {costEstimate.recommendedMVP && (
                          <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-[11px] text-amber-300 font-mono">
                            <span className="font-bold">💡 {locale === "ar" ? "التوصية:" : "Recommendation:"}</span>{" "}
                            {locale === "ar" ? costEstimate.recommendedMVP.reasonAr : costEstimate.recommendedMVP.reasonEn}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Warnings warnings alert box */}
                <div className="p-4 rounded-xl border border-yellow-950/40 bg-yellow-500/5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-yellow-400 font-bold uppercase tracking-wider text-[11px]">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Sovereign Blueprint Constraints Indicators</span>
                  </div>
                  <div className="space-y-1 pl-1 text-[11px] text-gray-400 leading-relaxed font-mono">
                    {(locale === "ar" ? (forecast.warningAr || []) : (forecast.warningEn || [])).map((warn, wIdx) => (
                      <div key={wIdx} className="flex items-start gap-1">
                        <span className="text-yellow-400">•</span>
                        <span>{warn}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* ── Phase 9B: Architecture Health Score Widget ── */}
              <ErrorBoundary locale={locale} componentName="HealthScoreWidget">
                <HealthScoreWidget
                  constitution={constitution}
                  blueprint={blueprint}
                  forecast={forecast}
                  locale={locale}
                />
              </ErrorBoundary>

              {/* ── v1.5: Team Structure AI ── */}
              {(loadingTeam || teamStructure) && (
                <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-emerald-400 font-mono uppercase tracking-widest block">Team Intelligence · AI Generated</span>
                      <h3 className="text-lg font-bold text-white mt-0.5">
                        {locale === "ar" ? "هيكل الفريق المقترح" : "Recommended Team Structure"}
                      </h3>
                    </div>
                    {!loadingTeam && teamStructure?.totalHeadcount && (
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 font-mono uppercase">Headcount</span>
                        <div className="text-2xl font-black text-emerald-400 font-mono">{teamStructure.totalHeadcount}</div>
                      </div>
                    )}
                  </div>

                  {loadingTeam && (
                    <div className="flex items-center gap-3 py-8 justify-center text-sm text-gray-500 font-mono">
                      <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
                      <span>{locale === "ar" ? "جاري تحليل هيكل الفريق..." : "Analyzing team structure..."}</span>
                    </div>
                  )}

                  {!loadingTeam && teamStructure?.roles && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {teamStructure.roles.map((role: any, rIdx: number) => {
                          const palette = [
                            { bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400" },
                            { bg: "bg-blue-500/10",    border: "border-blue-500/20",    text: "text-blue-400" },
                            { bg: "bg-purple-500/10",  border: "border-purple-500/20",  text: "text-purple-400" },
                            { bg: "bg-amber-500/10",   border: "border-amber-500/20",   text: "text-amber-400" },
                            { bg: "bg-rose-500/10",    border: "border-rose-500/20",    text: "text-rose-400" },
                            { bg: "bg-teal-500/10",    border: "border-teal-500/20",    text: "text-teal-400" },
                          ][rIdx % 6];
                          return (
                            <div key={rIdx} className={`rounded-xl p-4 border ${palette.border} ${palette.bg} space-y-2`}>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className={`text-xs font-bold font-mono ${palette.text}`}>
                                    {locale === "ar" ? (role.titleAr || role.title) : role.title}
                                  </div>
                                  <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                                    ×{role.count} · Priority {role.priority}
                                  </div>
                                </div>
                                <div className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${palette.border} ${palette.text} shrink-0 whitespace-nowrap`}>
                                  {role.salaryRangeUSD}
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {(role.skills || []).slice(0, 4).map((skill: string, sIdx: number) => (
                                  <span key={sIdx} className="text-[8px] px-1.5 py-0.5 rounded bg-white/5 text-gray-400 font-mono border border-white/10">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {(teamStructure.summaryAr || teamStructure.summaryEn) && (
                        <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-[11px] text-emerald-300 font-mono leading-relaxed">
                          <span className="font-bold">💡 </span>
                          {locale === "ar" ? teamStructure.summaryAr : teamStructure.summaryEn}
                        </div>
                      )}

                      <div className="flex items-center gap-6 pt-2 border-t border-emerald-950/30 text-[11px] font-mono text-gray-500">
                        {teamStructure.estimatedMonthlySalaryUSD > 0 && (
                          <span>
                            <span className="text-emerald-400 font-bold">${teamStructure.estimatedMonthlySalaryUSD.toLocaleString()}</span>
                            <span>/mo est.</span>
                          </span>
                        )}
                        {teamStructure.timelineWeeks && (
                          <span>
                            <span className="text-blue-400 font-bold">{teamStructure.timelineWeeks}wk</span>
                            <span> to assemble</span>
                          </span>
                        )}
                        {teamStructure.hiringOrder?.length > 0 && (
                          <span className="text-gray-600">Hire: {(locale === "ar" ? teamStructure.hiringOrderAr : teamStructure.hiringOrder)?.slice(0, 3).join(" → ")}</span>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* ── v2.0: Sprint Roadmap Section ── */}
              {showRoadmapSection && (
                <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-4">
                  {loadingRoadmap ? (
                    <div className="flex items-center gap-3 py-12 justify-center">
                      <RefreshCw className="h-5 w-5 animate-spin text-emerald-400" />
                      <span className="text-sm text-gray-400 font-mono">
                        {locale === "ar" ? "جارٍ إنشاء خريطة الطريق..." : "Generating sprint roadmap..."}
                      </span>
                    </div>
                  ) : roadmap ? (
                    <ErrorBoundary locale={locale} componentName="SovereignRoadmap">
                      <Suspense fallback={<div className="py-8 text-center text-gray-500 font-mono text-sm">Loading roadmap...</div>}>
                        <SovereignRoadmap roadmap={roadmap} locale={locale} projectName={projectName} />
                      </Suspense>
                    </ErrorBoundary>
                  ) : null}
                </div>
              )}

              {/* ── v2.0: Blueprint Constitutional Compliance Section ── */}
              {showValidationSection && (
                <div className="bg-[#09101f] border border-amber-950/40 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-amber-400 font-mono uppercase tracking-widest block">Constitutional Compliance · AI Validator</span>
                      <h3 className="text-lg font-bold text-white mt-0.5">
                        {locale === "ar" ? "فحص التوافق الدستوري للـ Blueprint" : "Blueprint Constitutional Compliance"}
                      </h3>
                    </div>
                    {blueprintValidation && !loadingValidation && (
                      <div className="text-center">
                        <div className={`text-3xl font-black font-mono ${blueprintValidation.overallScore >= 85 ? "text-emerald-400" : blueprintValidation.overallScore >= 70 ? "text-amber-400" : "text-red-400"}`}>
                          {blueprintValidation.overallScore}
                          <span className="text-sm font-normal text-gray-500">/100</span>
                        </div>
                        <div className={`text-xs font-mono font-bold ${blueprintValidation.overallScore >= 85 ? "text-emerald-400" : blueprintValidation.overallScore >= 70 ? "text-amber-400" : "text-red-400"}`}>
                          Grade: {blueprintValidation.grade}
                        </div>
                      </div>
                    )}
                  </div>

                  {loadingValidation ? (
                    <div className="flex items-center gap-3 py-12 justify-center">
                      <RefreshCw className="h-5 w-5 animate-spin text-amber-400" />
                      <span className="text-sm text-gray-400 font-mono">
                        {locale === "ar" ? "جارٍ فحص التوافق الدستوري..." : "Checking constitutional compliance..."}
                      </span>
                    </div>
                  ) : blueprintValidation ? (
                    <div className="space-y-4">
                      {/* Summary */}
                      {(blueprintValidation.summaryAr || blueprintValidation.summaryEn) && (
                        <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-[12px] text-amber-300 font-mono">
                          {locale === "ar" ? blueprintValidation.summaryAr : blueprintValidation.summaryEn}
                        </div>
                      )}

                      {/* Overall Score Bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[10px] font-mono text-gray-500">
                          <span>{locale === "ar" ? "نسبة التوافق الكلية" : "Overall Compliance"}</span>
                          <span>{blueprintValidation.overallScore}%</span>
                        </div>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${blueprintValidation.overallScore >= 85 ? "bg-emerald-400" : blueprintValidation.overallScore >= 70 ? "bg-amber-400" : "bg-red-400"}`}
                            style={{ width: `${blueprintValidation.overallScore}%` }}
                          />
                        </div>
                      </div>

                      {/* Per-law results */}
                      <div className="space-y-2">
                        <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider block">
                          {locale === "ar" ? "التوافق لكل قانون" : "Compliance per Law"}
                        </span>
                        {(blueprintValidation.perLaw || []).map((law: any, lIdx: number) => {
                          const statusColors = {
                            compliant: { bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400", dot: "bg-emerald-400" },
                            partial: { bg: "bg-amber-500/10", border: "border-amber-500/20", text: "text-amber-400", dot: "bg-amber-400" },
                            violation: { bg: "bg-red-500/10", border: "border-red-500/20", text: "text-red-400", dot: "bg-red-400" },
                          };
                          const sc = statusColors[law.status as keyof typeof statusColors] || statusColors.partial;
                          return (
                            <div key={lIdx} className={`p-3 rounded-xl border ${sc.border} ${sc.bg} space-y-1.5`}>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className={`h-2 w-2 rounded-full shrink-0 ${sc.dot}`} />
                                  <span className={`text-[11px] font-mono font-bold ${sc.text} truncate`}>
                                    {locale === "ar" ? law.titleAr : law.titleEn}
                                  </span>
                                </div>
                                <span className={`text-[10px] font-mono font-black shrink-0 ${sc.text}`}>{law.score}/100</span>
                              </div>
                              {(locale === "ar" ? law.issuesAr : law.issuesEn || []).map((issue: string, iIdx: number) => (
                                <div key={iIdx} className="text-[10px] text-red-400 font-mono flex gap-1">
                                  <span>⚠</span><span>{issue}</span>
                                </div>
                              ))}
                              {(locale === "ar" ? law.suggestionsAr : law.suggestionsEn || []).slice(0, 1).map((sug: string, sIdx: number) => (
                                <div key={sIdx} className="text-[10px] text-gray-400 font-mono flex gap-1">
                                  <span className={sc.text}>→</span><span>{sug}</span>
                                </div>
                              ))}
                            </div>
                          );
                        })}
                      </div>

                      {/* Top recommendation */}
                      {(blueprintValidation.topRecommendationAr || blueprintValidation.topRecommendationEn) && (
                        <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-[11px] text-emerald-300 font-mono">
                          <span className="font-bold">💡 </span>
                          {locale === "ar" ? blueprintValidation.topRecommendationAr : blueprintValidation.topRecommendationEn}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              )}

              {/* ── Phase 9F: Constitutional Drift Detector ── */}
              {constitution?.laws?.length > 0 && (
                <ErrorBoundary locale={locale} componentName="DriftDetector">
                  <DriftDetector constitution={constitution} locale={locale} />
                </ErrorBoundary>
              )}

              {/* Constitutional Tools Row */}
              {constitution && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Judge Button */}
                  <div className="bg-[#09101f] border border-violet-950/40 rounded-xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-600/20 border border-violet-500/30 flex items-center justify-center shrink-0">
                        <Scale className="h-4 w-4 text-violet-400" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white truncate">{locale === "ar" ? "المحكّم الدستوري" : "Constitutional Judge"}</h4>
                        <p className="text-[10px] text-white/40 truncate">{locale === "ar" ? "فحص الكود ضد الدستور" : "Check code vs constitution"}</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => setShowJudge(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-violet-600/30 to-indigo-600/30 hover:from-violet-600/50 hover:to-indigo-600/50 border border-violet-500/30 text-violet-300 text-xs font-bold transition-all shrink-0"
                    >
                      <Gavel className="h-3.5 w-3.5" />
                      {locale === "ar" ? "احكم" : "Judge"}
                    </motion.button>
                  </div>
                  {/* Test Generator Button */}
                  <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                        <svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white truncate">{locale === "ar" ? "مولِّد الاختبارات" : "Test Generator"}</h4>
                        <p className="text-[10px] text-white/40 truncate">{locale === "ar" ? "اختبارات Jest من الدستور" : "Jest tests from constitution"}</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => setShowTests(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600/30 to-teal-600/30 hover:from-emerald-600/50 hover:to-teal-600/50 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all shrink-0"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      {locale === "ar" ? "ولِّد" : "Generate"}
                    </motion.button>
                  </div>
                </div>
              )}

              {/* Dynamic Sovereign Conformance Auditor Dashboard */}
              <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6">
                <ErrorBoundary locale={locale} componentName="SovereignAuditor">
                  <SovereignAuditor 
                    constitution={constitution} 
                    blueprint={blueprint} 
                    locale={locale} 
                  />
                </ErrorBoundary>
              </div>

              {/* Conformed system architectures file structure */}
              <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs text-emerald-400 font-mono uppercase tracking-widest block">Layer 06: Technical Assembly Blueprint</span>
                    <h3 className="text-xl font-bold text-white">
                      {locale === "ar" ? "هندسية الملفات وتدفق المكونات المصادقة" : "Strict Folder Architecture & Conformed Source Code"}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    {/* ZIP Export */}
                    <button
                      onClick={exportProjectZip}
                      disabled={exportingZip || !blueprint || !constitution}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-400/50 text-emerald-400 hover:text-emerald-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {exportingZip ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <PackageOpen className="h-3.5 w-3.5" />}
                      <span>{locale === "ar" ? "تصدير ZIP" : "Export ZIP"}</span>
                    </button>
                    {/* PDF Export */}
                    <button
                      onClick={exportProjectPdf}
                      disabled={exportingPdf || !blueprint || !constitution}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-400/50 text-red-400 hover:text-red-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {exportingPdf ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
                      <span>{locale === "ar" ? "تصدير PDF" : "Export PDF"}</span>
                    </button>
                    {/* GitHub Export */}
                    <button
                      onClick={() => { setShowGithubModal(true); setGithubStatus(null); setGithubRepoUrl(""); }}
                      disabled={!blueprint || !constitution}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 hover:border-purple-400/50 text-purple-400 hover:text-purple-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </button>
                    {/* Markdown Export */}
                    <button
                      onClick={exportMarkdown}
                      disabled={exportingMd || (!blueprint && !constitution)}
                      title={locale === "ar" ? "تصدير الدستور كـ Markdown" : "Export Constitution as Markdown"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 hover:border-blue-400/50 text-blue-400 hover:text-blue-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {exportingMd ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
                      <span>Markdown</span>
                    </button>

                    {/* Starter Export Button — Phase 9F */}
                    <button
                      onClick={async () => {
                        if (!blueprint || !constitution) return;
                        setExportingStarter(true);
                        try {
                          const res = await fetch("/api/export/starter", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ projectName, constitution, blueprint, decisions })
                          });
                          if (!res.ok) throw new Error("Starter export failed");
                          const blob = await res.blob();
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `${(projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase()}-starter.zip`;
                          document.body.appendChild(a); a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                          addToast('success', locale === "ar" ? "تم تحميل Starter قابل للتشغيل ✓" : "Runnable starter downloaded ✓");
                        } catch (e) {
                          addToast('error', locale === "ar" ? "فشل تصدير Starter" : "Starter export failed");
                        } finally { setExportingStarter(false); }
                      }}
                      disabled={exportingStarter || !blueprint || !constitution}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 hover:border-blue-400/50 text-blue-400 hover:text-blue-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {exportingStarter ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Server className="h-3.5 w-3.5" />}
                      <span>{locale === "ar" ? "🚀 Starter" : "🚀 Starter"}</span>
                    </button>

                    {/* Autonomous Builder Button */}
                    <button
                      onClick={() => setShowBuilder(true)}
                      disabled={!blueprint || !constitution}
                      title={locale === "ar" ? "ابنِ المشروع بالكامل تلقائياً (مثل Cursor/Claude Code)" : "Autonomously build full project (like Cursor/Claude Code)"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 hover:border-emerald-400/60 text-emerald-300 hover:text-emerald-200 text-[11px] font-mono font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.2)] animate-pulse-slow"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>{locale === "ar" ? "🤖 ابنِ المشروع" : "🤖 Build Project"}</span>
                    </button>

                    {/* Migration Assistant Button */}
                    <button
                      onClick={() => setShowMigration(true)}
                      disabled={!constitution}
                      title={locale === "ar" ? "هاجر الكود القديم للدستور الهندسي" : "Migrate legacy code to constitutional standards"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 hover:border-violet-400/50 text-violet-300 hover:text-violet-200 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      <span>{locale === "ar" ? "🔄 هجرة الكود" : "🔄 Migrate Code"}</span>
                    </button>

                    {/* Meeting Agenda Button */}
                    <button
                      onClick={generateMeetingAgenda}
                      disabled={loadingMeeting || !constitution}
                      title={locale === "ar" ? "ولّد جدول اجتماع فريق دستوري" : "Generate constitutional team meeting agenda"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 hover:border-sky-400/50 text-sky-300 hover:text-sky-200 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loadingMeeting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Calendar className="h-3.5 w-3.5" />}
                      <span>{locale === "ar" ? "📅 اجتماع الفريق" : "📅 Team Meeting"}</span>
                    </button>

                    {/* Code Generator Button */}
                    <button
                      id="btn_generate_code"
                      onClick={generateCode}
                      disabled={loadingCodegen || !blueprint || !constitution}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-400/50 text-cyan-400 hover:text-cyan-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loadingCodegen ? (
                        <><RefreshCw className="h-3.5 w-3.5 animate-spin" /><span>{locale === "ar" ? "جارٍ التوليد..." : "Generating..."}</span></>
                      ) : (
                        <><Zap className="h-3.5 w-3.5" /><span>{locale === "ar" ? "⚡ توليد الكود" : "⚡ Generate Code"}</span></>
                      )}
                    </button>

                    {/* v2.0: Roadmap Generator Button */}
                    <button
                      onClick={generateRoadmap}
                      disabled={loadingRoadmap || !blueprint || !constitution}
                      title={locale === "ar" ? "توليد خريطة الطريق بـ Sprints" : "Generate Sprint Roadmap"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-400/50 text-emerald-400 hover:text-emerald-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loadingRoadmap ? (
                        <><RefreshCw className="h-3.5 w-3.5 animate-spin" /><span>{locale === "ar" ? "جارٍ..." : "Loading..."}</span></>
                      ) : (
                        <><Calendar className="h-3.5 w-3.5" /><span>{locale === "ar" ? "🗺️ خريطة الطريق" : "🗺️ Roadmap"}</span></>
                      )}
                    </button>

                    {/* v2.0: Blueprint Validator Button */}
                    <button
                      onClick={validateBlueprint}
                      disabled={loadingValidation || !blueprint || !constitution}
                      title={locale === "ar" ? "التحقق من التوافق الدستوري" : "Validate Constitutional Compliance"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400/50 text-amber-400 hover:text-amber-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loadingValidation ? (
                        <><RefreshCw className="h-3.5 w-3.5 animate-spin" /><span>{locale === "ar" ? "فحص..." : "Checking..."}</span></>
                      ) : (
                        <><CheckCircle className="h-3.5 w-3.5" /><span>{locale === "ar" ? "✅ فحص الدستور" : "✅ Validate"}</span></>
                      )}
                    </button>

                    {/* v2.0: Obsidian/Notion Export Button */}
                    <button
                      onClick={exportObsidian}
                      disabled={exportingObsidian || !constitution}
                      title={locale === "ar" ? "تصدير لـ Obsidian / Notion" : "Export to Obsidian / Notion"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 hover:border-purple-400/50 text-purple-400 hover:text-purple-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {exportingObsidian ? (
                        <><RefreshCw className="h-3.5 w-3.5 animate-spin" /><span>{locale === "ar" ? "تصدير..." : "Exporting..."}</span></>
                      ) : (
                        <><BookOpen className="h-3.5 w-3.5" /><span>{locale === "ar" ? "📓 Obsidian" : "📓 Obsidian"}</span></>
                      )}
                    </button>

                    {/* ── الاقتراحات الثمانية ─────────────────────── */}

                    {/* 1: Podcast Generator */}
                    <button
                      onClick={() => setShowPodcast(true)}
                      disabled={!constitution || !blueprint}
                      title={locale === "ar" ? "بودكاست صوتي من المعمارية" : "Generate Architecture Podcast"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 hover:border-emerald-400/50 text-emerald-400 hover:text-emerald-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>🎙</span>
                      <span>{locale === "ar" ? "بودكاست" : "Podcast"}</span>
                    </button>

                    {/* 2: Certificate */}
                    <button
                      onClick={() => setShowCertificate(true)}
                      disabled={!constitution}
                      title={locale === "ar" ? "شهادة الامتثال الدستوري" : "Constitutional Compliance Certificate"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400/50 text-amber-400 hover:text-amber-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>🏆</span>
                      <span>{locale === "ar" ? "الشهادة" : "Certificate"}</span>
                    </button>

                    {/* 3: Timeline / Gantt */}
                    <button
                      onClick={() => setShowTimeline(true)}
                      disabled={!blueprint}
                      title={locale === "ar" ? "الجدول الزمني للمشروع" : "Project Timeline / Gantt"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-400/50 text-cyan-400 hover:text-cyan-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>📅</span>
                      <span>{locale === "ar" ? "الجانت" : "Gantt"}</span>
                    </button>

                    {/* 4: Tech Debt */}
                    <button
                      onClick={() => setShowTechDebt(true)}
                      disabled={!blueprint || !constitution}
                      title={locale === "ar" ? "محلل الديون التقنية" : "Tech Debt Analyzer"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 hover:border-orange-400/50 text-orange-400 hover:text-orange-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>🔍</span>
                      <span>{locale === "ar" ? "الديون" : "Tech Debt"}</span>
                    </button>

                    {/* 5: PR Description */}
                    <button
                      onClick={() => setShowPRDesc(true)}
                      disabled={!constitution || !blueprint}
                      title={locale === "ar" ? "وصف Pull Request للـ GitHub" : "GitHub PR Description"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 hover:border-pink-400/50 text-pink-400 hover:text-pink-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>📋</span>
                      <span>PR Desc</span>
                    </button>

                    {/* 6: ADR */}
                    <button
                      onClick={() => setShowADR(true)}
                      disabled={!constitution}
                      title={locale === "ar" ? "سجلات القرارات المعمارية" : "Architectural Decision Records"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 hover:border-teal-400/50 text-teal-400 hover:text-teal-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>📖</span>
                      <span>ADR</span>
                    </button>

                    {/* 7: README Generator */}
                    <button
                      onClick={() => setShowREADME(true)}
                      disabled={!constitution || !blueprint}
                      title={locale === "ar" ? "ولّد README.md احترافي" : "Generate Professional README"}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 hover:border-violet-400/50 text-violet-400 hover:text-violet-300 text-[11px] font-mono font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>📝</span>
                      <span>README</span>
                    </button>

                    {/* 8: PWA Install */}
                    {pwaInstallPrompt && (
                      <button
                        onClick={async () => {
                          pwaInstallPrompt.prompt();
                          const { outcome } = await pwaInstallPrompt.userChoice;
                          if (outcome === "accepted") {
                            addToast("success", locale === "ar" ? "✅ تم تثبيت التطبيق!" : "✅ App installed!");
                            setPwaInstallPrompt(null);
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-500/20 border border-indigo-500/50 text-indigo-300 text-[11px] font-mono font-bold animate-pulse hover:animate-none hover:bg-indigo-500/30 transition-all cursor-pointer"
                      >
                        <span>📱</span>
                        <span>{locale === "ar" ? "تثبيت التطبيق" : "Install App"}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* ── Timeline Modal (inline) ── */}
                {showTimeline && blueprint && (
                  <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
                    <div className="bg-[#05080f] border border-cyan-900/40 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-[0_0_60px_rgba(6,182,212,0.08)]">
                      <div className="flex items-center justify-between px-5 py-4 border-b border-cyan-950/40 shrink-0">
                        <span className="text-sm font-black text-white font-mono">
                          {locale === "ar" ? "📅 الجدول الزمني للمشروع" : "📅 Project Timeline / Gantt"}
                        </span>
                        <button onClick={() => setShowTimeline(false)} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                      <div className="flex-1 overflow-auto p-5">
                        <Suspense fallback={<div className="text-center py-10 text-gray-600 font-mono text-xs">Loading...</div>}>
                          <TimelineView blueprint={blueprint} constitution={constitution} decisions={answers} projectName={projectName} locale={locale} />
                        </Suspense>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── Code Generator Modal ── */}
                {showCodegenModal && codegenResult && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-[#070d1c] border border-cyan-500/30 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
                      <div className="flex items-center justify-between p-5 border-b border-cyan-950/40">
                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-cyan-400" />
                          <span className="text-sm font-bold text-white font-mono">
                            {locale === "ar" ? "مولّد الكود الدستوري — نتائج التوليد" : "Constitutional Code Generator — Results"}
                          </span>
                          {codegenResult.isBackupMode && (
                            <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-mono uppercase">Fallback</span>
                          )}
                        </div>
                        <button onClick={() => setShowCodegenModal(false)} className="text-gray-500 hover:text-white cursor-pointer">
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto p-5 space-y-4">
                        {(codegenResult.summaryAr || codegenResult.summaryEn) && (
                          <div className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20 text-[11px] text-cyan-300 font-mono">
                            {locale === "ar" ? codegenResult.summaryAr : codegenResult.summaryEn}
                          </div>
                        )}

                        {(codegenResult.files || []).map((file: any, fIdx: number) => (
                          <div key={fIdx} className="border border-cyan-950/40 rounded-lg overflow-hidden bg-gray-900/40">
                            <div className="flex items-center justify-between px-4 py-2.5 bg-[#050810] border-b border-cyan-950/30">
                              <div className="flex items-center gap-2">
                                <Code className="h-3.5 w-3.5 text-cyan-400" />
                                <span className="text-xs font-bold font-mono text-cyan-400">{file.path}</span>
                                <span className="text-[9px] bg-cyan-500/10 text-cyan-500 px-1.5 py-0.5 rounded font-mono uppercase">{file.language || "ts"}</span>
                                {file.constitutionalCompliance && (
                                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
                                    {file.constitutionalCompliance}% compliant
                                  </span>
                                )}
                              </div>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(file.code || "");
                                  setCopiedCodegenIndex(fIdx);
                                  setTimeout(() => setCopiedCodegenIndex(null), 2000);
                                }}
                                className="text-[10px] font-mono text-black bg-cyan-400 hover:bg-cyan-300 px-2 py-0.5 rounded transition-all font-bold cursor-pointer"
                              >
                                {copiedCodegenIndex === fIdx ? "✓ Copied!" : "Copy"}
                              </button>
                            </div>
                            <p className="px-4 py-2 text-[10px] text-gray-400 font-sans border-b border-cyan-950/20">
                              {locale === "ar" ? file.descriptionAr : file.descriptionEn}
                            </p>
                            <pre className="p-4 text-[10px] font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                              <code>{file.code}</code>
                            </pre>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 border-t border-cyan-950/40 flex justify-end gap-2">
                        <button
                          onClick={generateCode}
                          disabled={loadingCodegen}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold hover:bg-cyan-500/20 transition-all cursor-pointer disabled:opacity-40"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${loadingCodegen ? "animate-spin" : ""}`} />
                          {locale === "ar" ? "إعادة التوليد" : "Regenerate"}
                        </button>
                        <button onClick={() => setShowCodegenModal(false)} className="px-4 py-2 rounded-lg text-xs font-mono text-gray-400 hover:text-white transition-all cursor-pointer">
                          {locale === "ar" ? "إغلاق" : "Close"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── GitHub Modal ── */}
                {showGithubModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                    <div className="bg-[#070d1c] border border-purple-500/30 rounded-2xl p-6 w-full max-w-md shadow-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Share2 className="h-4 w-4 text-purple-400" />
                          <span className="text-sm font-bold text-white font-mono">
                            {locale === "ar" ? "رفع المشروع على GitHub" : "Push Project to GitHub"}
                          </span>
                        </div>
                        <button onClick={() => setShowGithubModal(false)} className="text-gray-500 hover:text-white cursor-pointer">
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {githubStatus !== "success" ? (
                        <div className="space-y-3">
                          <div>
                            <label className="text-[10px] text-gray-400 font-mono block mb-1">
                              {locale === "ar" ? "GitHub Personal Access Token (PAT)" : "GitHub Personal Access Token (PAT)"}
                            </label>
                            <input
                              type="password"
                              value={githubToken}
                              onChange={e => setGithubToken(e.target.value)}
                              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                              className="w-full bg-[#0b1225] border border-gray-700 rounded-lg px-3 py-2 text-xs font-mono text-gray-300 focus:outline-none focus:border-purple-500/50"
                            />
                            <p className="text-[9px] text-gray-600 mt-1">
                              {locale === "ar" ? "مطلوب صلاحية repo. يُحفظ محلياً فقط." : "Requires repo scope. Saved locally only."}
                            </p>
                          </div>
                          <div>
                            <label className="text-[10px] text-gray-400 font-mono block mb-1">
                              {locale === "ar" ? "اسم الـ Repository" : "Repository Name"}
                            </label>
                            <input
                              type="text"
                              value={githubRepoName}
                              onChange={e => setGithubRepoName(e.target.value)}
                              placeholder={`${(projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase()}`}
                              className="w-full bg-[#0b1225] border border-gray-700 rounded-lg px-3 py-2 text-xs font-mono text-gray-300 focus:outline-none focus:border-purple-500/50"
                            />
                          </div>
                          {githubStatus === "error" && (
                            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-2">
                              {locale === "ar" ? "فشل الإنشاء — تحقق من الـ Token والاتصال" : "Failed — check your token and internet connection"}
                            </div>
                          )}
                          <button
                            onClick={createGithubRepo}
                            disabled={!githubToken.trim() || !githubRepoName.trim() || githubStatus === "loading"}
                            className="w-full py-2.5 rounded-lg bg-purple-500 hover:bg-purple-400 text-black font-bold text-xs font-mono transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
                          >
                            {githubStatus === "loading" ? (
                              <><RefreshCw className="h-3.5 w-3.5 animate-spin" /><span>{locale === "ar" ? "جاري الرفع..." : "Pushing..."}</span></>
                            ) : (
                              <><Share2 className="h-3.5 w-3.5" /><span>{locale === "ar" ? "إنشاء Repository وإضافة الملفات" : "Create Repo & Push Files"}</span></>
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3 text-center">
                          <div className="text-4xl">✅</div>
                          <p className="text-sm font-bold text-white">
                            {locale === "ar" ? "تم الرفع بنجاح!" : "Successfully pushed!"}
                          </p>
                          <a
                            href={githubRepoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-purple-500/15 border border-purple-500/40 text-purple-300 text-xs font-mono hover:bg-purple-500/25 transition-all"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>{githubRepoUrl}</span>
                          </a>
                          <button onClick={() => setShowGithubModal(false)} className="text-xs text-gray-500 hover:text-gray-300 cursor-pointer">
                            {locale === "ar" ? "إغلاق" : "Close"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Sub bento grids */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Folders and files directories index */}
                  <div className="md:col-span-4 p-4 rounded-xl border border-emerald-950/40 bg-[#050810] space-y-3 font-mono text-xs">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block">Strict Directories Structure</span>
                    <div className="space-y-2 pt-1">
                      {(blueprint.folders || []).map((folder, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2 text-gray-300">
                          <span className="text-emerald-500 animate-pulse">📁</span>
                          <span>{folder}</span>
                        </div>
                      ))}
                    </div>
                    
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block pt-3 border-t border-emerald-950/20">Bootstrapped Core Files</span>
                    <div className="space-y-2">
                      {(blueprint.files || []).map((file, fileIdx) => (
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
                  <ErrorBoundary locale={locale} componentName="ArchitectureGraph">
                    <ArchitectureGraph blueprint={blueprint} locale={locale} />
                  </ErrorBoundary>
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
                  {(blueprint.files || []).map((file, fileIdx) => (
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
      </Suspense>
      </main>

      {/* ─── SETTINGS MODAL ─── */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(2,4,10,0.93)" }}>
          <div className="w-full max-w-3xl bg-[#07101f] border border-emerald-900/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-950/40 bg-[#04080f] shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Settings className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-emerald-400 tracking-widest block">Sovereign System Configuration</span>
                  <h2 className="text-sm font-bold text-white">
                    {locale === "ar" ? "لوحة الإعدادات الشاملة" : "System Settings Panel"}
                  </h2>
                </div>
              </div>
              <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-white p-1 rounded transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-6">

              {/* ── API KEYS SECTION ── */}
              <div className="bg-[#040812] border border-emerald-500/20 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-emerald-950/40">
                  <Key className="h-4 w-4 text-emerald-400" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-400 font-mono uppercase tracking-wider">
                      {locale === "ar" ? "🔑 مفاتيح API — تخزين آمن في قاعدة البيانات" : "🔑 API Keys — Securely Stored in Database"}
                    </h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {locale === "ar" ? "المفاتيح المُدخلة هنا تُخزَّن في PostgreSQL وتُستخدم server-side فقط — لا تُعرض للمتصفح أبداً." : "Keys entered here are stored in PostgreSQL and used server-side only — never exposed to the browser."}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { field: "dashscopeApiKeyOverride", label: "DashScope / Qwen-Max (AI Engine)", labelAr: "DashScope — محرك الذكاء الاصطناعي Qwen", status: settings.hasDashscopeKey, placeholder: "sk-ws-..." },
                    { field: "geminiApiKeyOverride", label: "Google Gemini (AI Fallback)", labelAr: "Google Gemini — محرك AI الاحتياطي", status: settings.hasGeminiKey, placeholder: "AQ.Ab..." },
                    { field: "googleTtsKeyOverride", label: "Google Cloud TTS (Neural2 Arabic)", labelAr: "Google Cloud TTS — أصوات Neural2 العربية", status: settings.hasGoogleTtsKey, placeholder: "AIza..." },
                    { field: "elevenLabsKeyOverride", label: "ElevenLabs Premium TTS", labelAr: "ElevenLabs — تحويل نص لصوت متميز", status: settings.hasElevenLabsKey, placeholder: "sk_..." },
                    { field: "githubTokenOverride", label: "GitHub Personal Access Token", labelAr: "GitHub — رمز الوصول الشخصي", status: settings.hasGithubToken, placeholder: "ghp_..." },
                  ].map(({ field, label, labelAr, status, placeholder }) => (
                    <div key={field} className="space-y-1.5 text-start">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-mono font-bold text-gray-400 tracking-wider uppercase">
                          {locale === "ar" ? labelAr : label}
                        </label>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${status ? "text-emerald-400 bg-emerald-950/20 border-emerald-900/40" : "text-amber-400 bg-amber-950/20 border-amber-900/30"}`}>
                          {status ? (locale === "ar" ? "✓ مُفعَّل" : "✓ Active") : (locale === "ar" ? "غير مُعيَّن" : "Not set")}
                        </span>
                      </div>
                      <input
                        type="password"
                        value={(settings as any)[field] || ""}
                        onChange={(e) => updateSettings({ ...settings, [field]: e.target.value } as any)}
                        placeholder={status ? "••••••••••••••••" : placeholder}
                        className="w-full bg-[#03050a] border border-emerald-950/60 focus:border-emerald-500/40 rounded-lg p-2.5 text-xs text-gray-200 placeholder-gray-700 focus:outline-none transition-all font-mono"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 bg-blue-950/20 border border-blue-900/30 rounded-md px-3 py-2 mt-1">
                  <Lock className="h-3 w-3 text-blue-400 shrink-0" />
                  <span className="text-[10px] text-blue-300 font-mono">
                    {locale === "ar" ? "المفاتيح تُحفظ مشفرة في قاعدة البيانات وتُحمَّل server-side عند بدء التشغيل. المفاتيح الموجودة في Replit Secrets تُستخدم كـ fallback تلقائي." : "Keys are stored in PostgreSQL and loaded server-side at startup. Replit Secrets are used as automatic fallback."}
                  </span>
                </div>
              </div>

              {/* ── GENERAL SETTINGS ── */}
              <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-emerald-950/30">
                  <Sliders className="h-4 w-4 text-emerald-400" />
                  <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
                    {locale === "ar" ? "الإعدادات العامة" : "General Settings"}
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5 text-start">
                    <label className="text-[10px] font-mono font-bold text-gray-400 block tracking-wider uppercase">
                      {locale === "ar" ? "توقيع المعماري المسؤول" : "Architect Signature"}
                    </label>
                    <input
                      type="text"
                      value={settings.architectSignature}
                      onChange={(e) => updateSettings({ ...settings, architectSignature: e.target.value })}
                      className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/35 rounded-lg p-2.5 text-xs text-gray-100 placeholder-gray-700 focus:outline-none transition-all font-mono"
                    />
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-[10px] font-mono font-bold text-gray-400 block tracking-wider uppercase">
                      {locale === "ar" ? "المنصة السحابية المستهدفة" : "Target Cloud Platform"}
                    </label>
                    <select value={settings.cloudProvider} onChange={(e) => updateSettings({ ...settings, cloudProvider: e.target.value })} className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/35 rounded-lg p-2.5 text-xs text-gray-100 focus:outline-none transition-all font-mono">
                      <option value="Google Cloud (GCP)">Google Cloud Run & Cloud SQL</option>
                      <option value="AWS Enterprise Sovereign">Amazon AWS (ECS / Fargate)</option>
                      <option value="Sovereign Private Bare-Metal">Private Bare-Metal Server</option>
                      <option value="Hybrid Kubernetes Cluster">Kubernetes Anthos Cluster</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-[10px] font-mono font-bold text-gray-400 block tracking-wider uppercase">
                      {locale === "ar" ? "وكيل الحماية (Multi-Agent Guard)" : "Multi-Agent Guard Level"}
                    </label>
                    <select value={settings.multiAgentGuard} onChange={(e) => updateSettings({ ...settings, multiAgentGuard: e.target.value })} className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/35 rounded-lg p-2.5 text-xs text-gray-100 focus:outline-none transition-all font-mono">
                      <option value="High Compliance (أمان جداري صارم)">High Compliance (أمان جداري صارم)</option>
                      <option value="Serializable Isolation Level">Strong Multi-Agent Isolation</option>
                      <option value="Permissive Review (تدقيق مرن)">Permissive Sandbox Mode</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 text-start">
                    <label className="text-[10px] font-mono font-bold text-gray-400 block tracking-wider uppercase">
                      {locale === "ar" ? "مستوى عزل قاعدة البيانات" : "DB Transaction Isolation"}
                    </label>
                    <select value={settings.isolationMode} onChange={(e) => updateSettings({ ...settings, isolationMode: e.target.value })} className="w-full bg-[#050810] border border-emerald-950/80 focus:border-emerald-500/35 rounded-lg p-2.5 text-xs text-gray-100 focus:outline-none transition-all font-mono">
                      <option value="Serializable Isolation">Serializable Isolation (ACID)</option>
                      <option value="Repeatable Reads">Repeatable Reads</option>
                      <option value="Read Committed">Read Committed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ── TTS SETTINGS ── */}
              <div className="bg-[#09101f] border border-emerald-950/40 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-emerald-950/30">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
                    {locale === "ar" ? "🎙️ إعدادات محركات TTS الصوتية" : "🎙️ TTS Voice Engine Settings"}
                  </h4>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono font-bold text-gray-300 block tracking-wider uppercase">
                      {locale === "ar" ? "اختر مزود TTS النشط:" : "Active TTS Provider:"}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: "auto", labelAr: "تلقائي ذكي (مُوصى)", labelEn: "Smart Auto (Rec.)" },
                        { id: "google", labelAr: "Google Neural2", labelEn: "Google Neural2" },
                        { id: "elevenlabs", labelAr: "ElevenLabs AI", labelEn: "ElevenLabs AI" },
                        { id: "dashscope", labelAr: "DashScope Cosy", labelEn: "DashScope Cosy" }
                      ].map(prov => (
                        <button key={prov.id} type="button" onClick={() => updateSettings({ ...settings, ttsProvider: prov.id })}
                          className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer text-xs font-bold font-mono ${settings.ttsProvider === prov.id ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500 text-emerald-400' : 'bg-[#050810] border-emerald-950/60 text-gray-400 hover:text-gray-200'}`}>
                          {locale === "ar" ? prov.labelAr : prov.labelEn}
                        </button>
                      ))}
                    </div>
                    <p className="text-[9px] text-gray-600 font-mono mt-1">
                      {locale === "ar" ? "* صوت المتصفح أُلغي — يُستخدم فقط محركات السحابة الثلاثة (Google → ElevenLabs → DashScope)" : "* Browser TTS removed — cloud engines only: Google → ElevenLabs → DashScope"}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-start">
                      <label className="text-[10px] font-mono font-bold text-gray-400 block tracking-wider uppercase">
                        {locale === "ar" ? "صوت Google Neural2:" : "Google Voice:"}
                      </label>
                      <select value={settings.googleVoice} onChange={(e) => updateSettings({ ...settings, googleVoice: e.target.value })} className="w-full bg-[#050810] border border-emerald-950/80 rounded-lg p-2.5 text-xs text-gray-100 focus:outline-none font-mono">
                        <option value="ar-XA-Neural2-B">ar-XA-Neural2-B (رجالي رخيم)</option>
                        <option value="ar-XA-Neural2-A">ar-XA-Neural2-A (نسائي سلس)</option>
                        <option value="ar-XA-Neural2-C">ar-XA-Neural2-C (رجالي ناعم)</option>
                        <option value="ar-XA-Wavenet-B">ar-XA-Wavenet-B (كلاسيكي)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 text-start">
                      <label className="text-[10px] font-mono font-bold text-gray-400 block tracking-wider uppercase">
                        {locale === "ar" ? "صوت ElevenLabs (Voice ID):" : "ElevenLabs Voice ID:"}
                      </label>
                      <select value={settings.elevenLabsVoiceId} onChange={(e) => updateSettings({ ...settings, elevenLabsVoiceId: e.target.value })} className="w-full bg-[#050810] border border-emerald-950/80 rounded-lg p-2.5 text-xs text-gray-100 focus:outline-none font-mono">
                        <option value="pNInz6obpgDQGcFmaJgB">Adam — متعدد اللغات (نشط)</option>
                        <option value="onwK4e9ZLuTAKqWW03F9">Daniel — طبيعي</option>
                        <option value="21m00Tcm4TlvDq8ikWAM">Rachel — نسائي</option>
                        <option value="ErXwobaYiN019PkySvjV">Antoni — عميق</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 text-start md:col-span-2">
                      <label className="text-[10px] font-mono font-bold text-gray-400 block tracking-wider uppercase">
                        {locale === "ar" ? `سرعة الإلقاء: ${settings.narratorSpeed}x` : `Narrator Speed: ${settings.narratorSpeed}x`}
                      </label>
                      <input type="range" min="0.7" max="1.5" step="0.1" value={settings.narratorSpeed} onChange={(e) => updateSettings({ ...settings, narratorSpeed: parseFloat(e.target.value) })} className="w-full accent-emerald-500 h-2 cursor-pointer" />
                    </div>
                  </div>
                </div>
              </div>

              {/* ── AI ROUTING ── */}
              <div className="bg-[#0d172b]/50 border border-amber-500/20 rounded-xl p-4 space-y-3">
                <label className="text-xs font-mono font-bold text-amber-300 block tracking-wider uppercase">
                  {locale === "ar" ? "🔀 قناة معالجة الذكاء الاصطناعي" : "🔀 AI Process Routing"}
                </label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => toggleBackupMode(false)}
                    className={`px-4 py-2 rounded font-mono text-xs font-bold transition-all cursor-pointer ${!aiMode.isBackupActive ? "bg-emerald-500 text-black shadow-[0_0_10px_rgba(16,185,129,0.3)]" : "bg-black/40 text-gray-500 border border-emerald-950/40"}`}>
                    {locale === "ar" ? "اتصال مباشر (Live AI)" : "Live AI Core"}
                  </button>
                  <button type="button" onClick={() => toggleBackupMode(true)}
                    className={`px-4 py-2 rounded font-mono text-xs font-bold transition-all cursor-pointer ${aiMode.isBackupActive ? "bg-amber-500 text-black shadow-[0_0_10px_rgba(245,158,11,0.3)]" : "bg-black/40 text-gray-500 border border-emerald-950/40"}`}>
                    {locale === "ar" ? "محاكي آمن (Sandbox)" : "Sandbox Bypass"}
                  </button>
                </div>
              </div>

              {/* ── RESET ── */}
              <div className="pt-2 border-t border-emerald-950/30 flex justify-between items-center flex-wrap gap-3">
                <p className="text-[10px] text-gray-500 font-mono max-w-md">
                  {locale === "ar" ? "⚠️ تصفير المشاريع سيحذف كل البيانات المحلية نهائياً." : "⚠️ Purge will permanently erase all local project data."}
                </p>
                <button onClick={() => {
                  if (confirm(locale === "ar" ? "هل تريد تصفير كامل السجلات؟" : "Confirm total reset?")) {
                    setPreviousProjects([]);
                    localStorage.removeItem("caeos_projects_registry");
                    localStorage.setItem("caeos_settings", JSON.stringify(DEFAULT_SETTINGS));
                    setSettings(DEFAULT_SETTINGS);
                    setRatifierName(DEFAULT_SETTINGS.architectSignature);
                    setShowSettings(false);
                    addToast('success', locale === "ar" ? "تمت عملية التصفير بنجاح." : "System reset complete.");
                  }
                }} className="px-5 py-2 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-black text-xs font-mono font-bold border border-red-500/30 transition-all flex items-center gap-2 cursor-pointer">
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? "تصفير المشاريع" : "Purge Projects"}</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* ─── CONSTITUTION VERSION HISTORY MODAL ─── */}
      {showVersionHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(2,4,10,0.92)" }}>
          <div className="w-full max-w-4xl bg-[#07101f] border border-emerald-900/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-950/40 bg-[#04080f]">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <History className="h-4 w-4 text-emerald-400" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-emerald-400 tracking-widest block">Constitution Versioning System</span>
                  <h2 className="text-sm font-bold text-white">
                    {locale === "ar" ? "سجل إصدارات الدستور الهندسي" : "Constitutional Version History"}
                  </h2>
                </div>
              </div>
              <button onClick={() => { setShowVersionHistory(false); setCompareVersionA(null); setCompareVersionB(null); }} className="text-gray-500 hover:text-white p-1 rounded transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-6">
              {loadingVersions ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-3">
                  <RefreshCw className="h-6 w-6 text-emerald-400 animate-spin" />
                  <p className="text-xs text-gray-400 font-mono">{locale === "ar" ? "جاري تحميل السجل..." : "Loading version history..."}</p>
                </div>
              ) : constitutionVersions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-3 text-center">
                  <GitBranch className="h-8 w-8 text-gray-600" />
                  <p className="text-sm font-bold text-gray-400 font-mono">{locale === "ar" ? "لا توجد إصدارات محفوظة بعد" : "No versions saved yet"}</p>
                  <p className="text-xs text-gray-600 max-w-sm">{locale === "ar" ? "سيتم حفظ إصدار تلقائياً عند اعتماد الدستور في المرحلة الثالثة." : "A version is saved automatically when you ratify the constitution."}</p>
                </div>
              ) : (
                <>
                  {/* Version List */}
                  <div>
                    <h3 className="text-[10px] font-mono uppercase text-emerald-400 tracking-widest mb-3">
                      {locale === "ar" ? `${constitutionVersions.length} إصدار محفوظ` : `${constitutionVersions.length} saved version(s)`}
                    </h3>
                    <div className="space-y-2">
                      {constitutionVersions.map((v) => {
                        const isA = compareVersionA?.id === v.id;
                        const isB = compareVersionB?.id === v.id;
                        return (
                          <div key={v.id} className={`flex items-center justify-between p-3 rounded-lg border transition-all ${isA ? "border-emerald-500/50 bg-emerald-500/5" : isB ? "border-blue-500/50 bg-blue-500/5" : "border-emerald-950/40 bg-[#050810]"}`}>
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold font-mono shrink-0 ${isA ? "bg-emerald-500 text-black" : isB ? "bg-blue-500 text-black" : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"}`}>
                                v{v.version_number}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                                    {v.hash?.slice(0, 16)}…
                                  </span>
                                  {v.ratifier && <span className="text-[9px] text-gray-500 font-mono">· {v.ratifier}</span>}
                                </div>
                                <div className="text-[9px] text-gray-500 font-mono">
                                  {new Date(v.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-US")}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => setCompareVersionA(isA ? null : v)}
                                className={`text-[9px] font-mono px-2 py-1 rounded border transition-all ${isA ? "bg-emerald-500 border-emerald-500 text-black" : "border-emerald-950/40 text-gray-400 hover:border-emerald-700/50 hover:text-emerald-400"}`}
                              >
                                {locale === "ar" ? (isA ? "✓ أ" : "اختر أ") : (isA ? "✓ A" : "Select A")}
                              </button>
                              <button
                                onClick={() => setCompareVersionB(isB ? null : v)}
                                className={`text-[9px] font-mono px-2 py-1 rounded border transition-all ${isB ? "bg-blue-500 border-blue-500 text-black" : "border-emerald-950/40 text-gray-400 hover:border-blue-700/50 hover:text-blue-400"}`}
                              >
                                {locale === "ar" ? (isB ? "✓ ب" : "اختر ب") : (isB ? "✓ B" : "Select B")}
                              </button>
                              <button
                                onClick={() => {
                                  if (v.laws) setConstitution({ ...constitution!, laws: typeof v.laws === "string" ? JSON.parse(v.laws) : v.laws, hash: v.hash });
                                  setShowVersionHistory(false);
                                }}
                                className="text-[9px] font-mono px-2 py-1 rounded border border-emerald-950/40 text-gray-400 hover:border-emerald-700/50 hover:text-white transition-all"
                                title={locale === "ar" ? "استعادة هذا الإصدار" : "Restore this version"}
                              >
                                {locale === "ar" ? "استعادة" : "Restore"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Diff View */}
                  {compareVersionA && compareVersionB && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <GitBranch className="h-4 w-4 text-emerald-400" />
                        <h3 className="text-xs font-mono uppercase text-emerald-400 tracking-widest">
                          {locale === "ar" ? "مقارنة القوانين — التغييرات بين الإصدارين" : "Law Diff — Changes Between Versions"}
                        </h3>
                      </div>
                      <div className="flex items-center gap-4 mb-3 text-[9px] font-mono">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> {locale === "ar" ? "إصدار أ" : "Version A"} (v{compareVersionA.version_number})</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> {locale === "ar" ? "إصدار ب" : "Version B"} (v{compareVersionB.version_number})</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" /> {locale === "ar" ? "متغيّر" : "Changed"}</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> {locale === "ar" ? "محذوف" : "Removed"}</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> {locale === "ar" ? "جديد" : "Added"}</span>
                      </div>
                      <div className="space-y-3">
                        {computeLawDiff(
                          typeof compareVersionA.laws === "string" ? JSON.parse(compareVersionA.laws) : (compareVersionA.laws || []),
                          typeof compareVersionB.laws === "string" ? JSON.parse(compareVersionB.laws) : (compareVersionB.laws || [])
                        ).map(({ la, lb, changed, added, removed, idx }) => (
                          <div key={idx} className={`rounded-lg border p-3 space-y-2 ${changed ? "border-yellow-900/50 bg-yellow-500/5" : added ? "border-green-900/50 bg-green-500/5" : removed ? "border-red-900/50 bg-red-500/5" : "border-emerald-950/30 bg-[#050810]"}`}>
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${changed ? "bg-yellow-500/20 text-yellow-400" : added ? "bg-green-500/20 text-green-400" : removed ? "bg-red-500/20 text-red-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                                {changed ? (locale === "ar" ? "متغيّر" : "CHANGED") : added ? (locale === "ar" ? "جديد" : "ADDED") : removed ? (locale === "ar" ? "محذوف" : "REMOVED") : (locale === "ar" ? "مطابق" : "SAME")}
                              </span>
                              <span className="text-[10px] font-mono text-gray-300">
                                {locale === "ar" ? (la?.titleAr || lb?.titleAr) : (la?.titleEn || lb?.titleEn)}
                              </span>
                            </div>
                            {changed && (
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-[9px] font-mono text-red-300 bg-red-950/20 p-2 rounded border border-red-900/20">
                                  <div className="text-[8px] text-red-500 mb-1">v{compareVersionA.version_number}</div>
                                  {locale === "ar" ? la?.descriptionAr : la?.descriptionEn}
                                </div>
                                <div className="text-[9px] font-mono text-green-300 bg-green-950/20 p-2 rounded border border-green-900/20">
                                  <div className="text-[8px] text-green-500 mb-1">v{compareVersionB.version_number}</div>
                                  {locale === "ar" ? lb?.descriptionAr : lb?.descriptionEn}
                                </div>
                              </div>
                            )}
                            {!changed && (la || lb) && (
                              <p className="text-[9px] font-mono text-gray-500 px-1">
                                {locale === "ar" ? (la?.descriptionAr || lb?.descriptionAr) : (la?.descriptionEn || lb?.descriptionEn)}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {compareVersionA && !compareVersionB && (
                    <div className="text-center py-6 border border-dashed border-emerald-950/30 rounded-lg">
                      <p className="text-xs text-gray-500 font-mono">{locale === "ar" ? "اختر إصدار ب للمقارنة" : "Select Version B to compare"}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TOAST NOTIFICATIONS ─── */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none" style={{ maxWidth: "360px" }}>
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-2xl text-xs font-mono backdrop-blur-md transition-all animate-in slide-in-from-right duration-300 ${
              t.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300' :
              t.type === 'error'   ? 'bg-red-950/90 border-red-500/40 text-red-300' :
              t.type === 'warn'    ? 'bg-amber-950/90 border-amber-500/40 text-amber-300' :
                                     'bg-blue-950/90 border-blue-500/40 text-blue-300'
            }`}
          >
            <span className="text-base leading-none mt-0.5">
              {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : t.type === 'warn' ? '⚠' : 'ℹ'}
            </span>
            <span className="leading-relaxed flex-1">{t.msg}</span>
            <button
              onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
              className="text-current opacity-50 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {/* FOOTER */}
      <footer className="border-t border-emerald-950/25 mt-16 bg-[#03050a]">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Shield className="h-4 w-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-sm font-black text-white font-mono tracking-tight">CAEOS <span className="text-[10px] text-emerald-500/70 font-normal">v1.3</span></div>
                <div className="text-[10px] text-gray-600 font-mono">Constitutional AI Engineering OS</div>
              </div>
            </div>

            {/* Links */}
            <div className="flex flex-wrap items-center gap-6">
              <button
                onClick={() => setShowOnboarding(true)}
                className="text-[11px] text-gray-500 hover:text-emerald-400 font-mono transition-colors flex items-center gap-1.5"
              >
                <BookOpen className="h-3 w-3" />
                {locale === "ar" ? "دليل الاستخدام" : "User Guide"}
              </button>
              <button
                onClick={() => setShowVideoModal(true)}
                className="text-[11px] text-gray-500 hover:text-emerald-400 font-mono transition-colors flex items-center gap-1.5"
              >
                <Play className="h-3 w-3" />
                {locale === "ar" ? "فيديو CAEOS" : "Demo Video"}
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="text-[11px] text-gray-500 hover:text-emerald-400 font-mono transition-colors flex items-center gap-1.5"
              >
                <Settings className="h-3 w-3" />
                {locale === "ar" ? "الإعدادات" : "Settings"}
              </button>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2 text-[10px] font-mono text-gray-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{locale === "ar" ? "نظام نشط · qwen-max · PostgreSQL" : "System active · qwen-max · PostgreSQL"}</span>
            </div>
          </div>

          <div className="border-t border-emerald-950/20 mt-6 pt-4 text-center">
            <p className="text-[10px] text-gray-700 font-mono">
              © 2026 Sovereign Architect (CAEOS v1.3) — All Engineering Laws Sealed &amp; Immutable.
            </p>
          </div>
        </div>
      </footer>

      {/* ── Quick Templates Modal ── */}
      {showQuickTemplates && (
        <QuickTemplates
          locale={locale}
          onSelect={(tpl) => {
            setProjectName(tpl.name);
            setSystemType(tpl.systemType);
            setRawIntent(tpl.intent);
            setShowQuickTemplates(false);
          }}
          onClose={() => setShowQuickTemplates(false)}
        />
      )}

      {/* ── Onboarding Guide Modal ── */}
      {showOnboarding && (
        <OnboardingGuide
          locale={locale}
          onClose={() => setShowOnboarding(false)}
        />
      )}

      {/* ── Keyboard Shortcuts Panel ── */}
      {showShortcuts && (
        <KeyboardShortcutsPanel
          locale={locale}
          onClose={() => setShowShortcuts(false)}
        />
      )}

      {/* ── Architecture Debate Panel ── */}
      {showDebate && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"><div className="h-8 w-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <DebatePanel
            intent={rawIntent}
            recommendations={decisions}
            locale={locale}
            addToast={addToast}
            onPickWinner={(_side, arch) => {
              addToast(locale === "ar" ? `✅ تم اختيار ${arch.name} كمعمارية مرجعية` : `✅ ${arch.name} selected as reference architecture`, "success");
            }}
            onClose={() => setShowDebate(false)}
          />
        </Suspense>
      )}

      {/* ── Autonomous Code Builder ── */}
      {showBuilder && blueprint && constitution && (
        <Suspense fallback={<div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center"><div className="h-8 w-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <AutonomousBuilder
            blueprint={blueprint}
            constitution={constitution}
            decisions={decisions}
            intent={rawIntent}
            projectName={projectName}
            systemType={systemType}
            locale={locale}
            onClose={() => setShowBuilder(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* ── Migration Assistant ── */}
      {showMigration && constitution && (
        <Suspense fallback={<div className="fixed inset-0 z-[250] bg-black/90 flex items-center justify-center"><div className="h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <MigrationAssistant
            constitution={constitution}
            locale={locale}
            onClose={() => setShowMigration(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* ── Meeting Agenda Modal ── */}
      {showMeetingModal && meetingAgenda && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#05080f] border border-sky-900/40 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-[0_0_60px_rgba(14,165,233,0.1)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-sky-950/40 shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-sky-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white font-mono">
                    {locale === "ar" ? "📅 جدول اجتماع الفريق الدستوري" : "📅 Constitutional Team Meeting Agenda"}
                  </h3>
                  <p className="text-[10px] text-sky-500/60 font-mono">{projectName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { navigator.clipboard.writeText(meetingAgenda); addToast("success", locale === "ar" ? "تم النسخ!" : "Copied!"); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/25 text-sky-300 text-[9px] font-mono hover:bg-sky-500/25 transition-all cursor-pointer"
                >
                  <Copy className="h-2.5 w-2.5" />
                  {locale === "ar" ? "نسخ" : "Copy"}
                </button>
                <button onClick={() => setShowMeetingModal(false)} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-5">
              <pre className="text-[11px] font-mono text-gray-300 leading-relaxed whitespace-pre-wrap">{meetingAgenda}</pre>
            </div>
          </div>
        </div>
      )}

      {/* ── Constitutional Judge Panel ── */}
      {showJudge && constitution && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"><div className="h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <JudgePanel
            constitution={constitution}
            locale={locale}
            addToast={addToast}
            onClose={() => setShowJudge(false)}
          />
        </Suspense>
      )}

      {/* ── Constitutional Test Generator ── */}
      {showTests && constitution && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"><div className="h-8 w-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <TestGenerator
            constitution={constitution}
            blueprint={blueprint}
            locale={locale}
            addToast={addToast}
            onClose={() => setShowTests(false)}
          />
        </Suspense>
      )}

      {/* ── DNA Extractor Modal ── */}
      {showDNA && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"><div className="h-8 w-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <DNAExtractor
            locale={locale}
            addToast={addToast}
            onClose={() => setShowDNA(false)}
            onConstitutionExtracted={(extractedConstitution, detectedIntent) => {
              setConstitution(extractedConstitution);
              setRawIntent(detectedIntent);
              setCurrentStep(4);
              setActiveTab("compiler");
              addToast("success", locale === "ar" ? "🧬 DNA مُحمَّل — الدستور جاهز في المرحلة 4" : "🧬 DNA loaded — constitution ready at Stage 4");
            }}
          />
        </Suspense>
      )}

      {/* ── Leaderboard Panel ── */}
      {showLeaderboard && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"><div className="h-8 w-8 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <LeaderboardPanel
            locale={locale}
            addToast={addToast}
            onClose={() => setShowLeaderboard(false)}
            constitution={constitution}
            projectName={projectName}
          />
        </Suspense>
      )}

      {/* ── Game Mode ── */}
      {showGame && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"><div className="h-8 w-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <GameMode
            locale={locale}
            addToast={addToast}
            onClose={() => setShowGame(false)}
          />
        </Suspense>
      )}

      {/* ── Analytics Dashboard ── */}
      {showAnalytics && (
        <Suspense fallback={<div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center"><div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <AnalyticsDashboard
            locale={locale}
            onClose={() => setShowAnalytics(false)}
          />
        </Suspense>
      )}

      {/* ── Real-Time Collaboration Hub ── */}
      <CollaborationHub
        currentStage={currentStep}
        currentTab={activeTab}
        locale={locale}
        addToast={addToast}
        onRemotePipelineUpdate={(msg) => {
          if (msg.stage !== undefined && msg.stage !== currentStep) {
            addToast("info", locale === "ar"
              ? `📡 ${msg.senderName} انتقل للمرحلة ${msg.stage + 1}`
              : `📡 ${msg.senderName} moved to Stage ${msg.stage + 1}`);
          }
        }}
      />

      {/* ── CAEOS Promo Video Modal ── */}
      {showVideoModal && (
        <Suspense fallback={<div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"><div className="h-8 w-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <VideoModal
            locale={locale}
            onClose={() => setShowVideoModal(false)}
            onOpenTutorial={() => { setShowVideoModal(false); setShowTutorialModal(true); }}
          />
        </Suspense>
      )}

      {/* ── Tutorial How-to-Use Modal ── */}
      {showTutorialModal && (
        <Suspense fallback={<div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"><div className="h-8 w-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <TutorialModal
            locale={locale}
            onClose={() => setShowTutorialModal(false)}
          />
        </Suspense>
      )}

      {/* ── v1.5: Export Command Center Modal ── */}
      {showExportCenter && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowExportCenter(false)}
        >
          <div
            className="bg-[#08111e] border border-emerald-900/50 rounded-2xl p-6 w-full max-w-lg shadow-[0_0_60px_rgba(16,185,129,0.08)]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                  <Upload className="h-4 w-4 text-emerald-400" />
                  Export Command Center
                </h2>
                <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                  {locale === "ar" ? "كل تصديرات المشروع في مكان واحد · E لفتح/إغلاق" : "All project exports in one place · press E to toggle"}
                </p>
              </div>
              <button onClick={() => setShowExportCenter(false)} className="h-7 w-7 rounded-lg border border-emerald-900/40 bg-emerald-950/30 text-gray-400 hover:text-white flex items-center justify-center cursor-pointer transition-all">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {/* ZIP */}
              <button
                onClick={() => { exportProjectZip(); setShowExportCenter(false); }}
                disabled={!blueprint || !constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-emerald-900/30 bg-emerald-500/5 hover:bg-emerald-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer group"
              >
                <PackageOpen className="h-5 w-5 text-emerald-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-white font-mono">Export ZIP</div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "كود كامل + CONSTITUTION.md + .caeos" : "Full code + CONSTITUTION.md + .caeos"}</div>
                </div>
                {(!blueprint || !constitution) && <span className="text-[9px] text-gray-600 font-mono shrink-0">Pipeline incomplete</span>}
              </button>

              {/* PDF */}
              <button
                onClick={() => { window.print(); setShowExportCenter(false); }}
                disabled={!blueprint}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-blue-900/30 bg-blue-500/5 hover:bg-blue-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <FileText className="h-5 w-5 text-blue-400 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white font-mono">Export PDF</div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "تقرير HTML احترافي قابل للطباعة" : "Professional print-optimized report"}</div>
                </div>
              </button>

              {/* Markdown */}
              <button
                onClick={() => { exportMarkdown(); setShowExportCenter(false); }}
                disabled={!constitution && !blueprint}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-gray-800/50 bg-gray-500/5 hover:bg-gray-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <FileDown className="h-5 w-5 text-gray-400 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white font-mono">Export Markdown</div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "README.md جاهز للـ GitHub" : "GitHub-ready README.md"}</div>
                </div>
              </button>

              {/* JSON Schema */}
              <button
                onClick={() => { exportConstitutionJson(); setShowExportCenter(false); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-blue-900/30 bg-blue-500/5 hover:bg-blue-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <FileJson className="h-5 w-5 text-blue-400 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white font-mono">JSON Schema</div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "constitution.json للـ Zod/ESLint/VSCode" : "constitution.json for Zod / ESLint / VSCode"}</div>
                </div>
              </button>

              {/* .cursorrules — NEW */}
              <button
                onClick={() => { exportCursorRules(); setShowExportCenter(false); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-purple-900/30 bg-purple-500/5 hover:bg-purple-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Bot className="h-5 w-5 text-purple-400 shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    .cursorrules
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "قوانين Cursor AI مباشرة من الدستور الهندسي" : "Cursor AI rules generated from your constitution"}</div>
                </div>
              </button>

              {/* Copilot Instructions — NEW */}
              <button
                onClick={() => { exportCopilotInstructions(); setShowExportCenter(false); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-teal-900/30 bg-teal-500/5 hover:bg-teal-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <GitPullRequest className="h-5 w-5 text-teal-400 shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    GitHub Copilot
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "copilot-instructions.md من الدستور مباشرة" : "copilot-instructions.md from your constitution"}</div>
                </div>
              </button>

              {/* Constitutional CI — GitHub Actions */}
              <button
                onClick={async () => {
                  if (!constitution) return;
                  try {
                    const res = await fetch("/api/export/ci", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ constitution, blueprint, projectName, locale })
                    });
                    if (!res.ok) throw new Error("CI export failed");
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${(projectName || "caeos").replace(/\s+/g, "-").toLowerCase()}-ci.yml`;
                    a.click();
                    URL.revokeObjectURL(url);
                    addToast("success", locale === "ar" ? "✅ تم تصدير GitHub Actions CI" : "✅ GitHub Actions CI exported");
                    setShowExportCenter(false);
                  } catch { addToast("error", "CI export failed"); }
                }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-orange-900/30 bg-orange-500/5 hover:bg-orange-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="h-5 w-5 text-orange-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    GitHub Actions CI
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "فحص دستوري تلقائي عند كل push" : "Auto constitutional check on every push"}</div>
                </div>
              </button>

              {/* ESLint Config — Constitutional Rules */}
              <button
                onClick={() => { exportEslintConfig(); setShowExportCenter(false); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-yellow-900/30 bg-yellow-500/5 hover:bg-yellow-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="h-5 w-5 text-yellow-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    ESLint Config
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "قواعد ESLint مولَّدة من قوانين دستورك الهندسي" : "ESLint rules auto-generated from your constitution laws"}</div>
                </div>
              </button>

              {/* Pre-commit Hooks — Husky + Constitutional Guard */}
              <button
                onClick={() => { exportPrecommitHooks(); setShowExportCenter(false); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-rose-900/30 bg-rose-500/5 hover:bg-rose-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="h-5 w-5 text-rose-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    Pre-commit Hooks
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "Husky + Constitutional Guard قبل كل commit" : "Husky + Constitutional Guard before every commit"}</div>
                </div>
              </button>

              {/* Multi-Model Review */}
              <button
                onClick={() => { setShowExportCenter(false); setShowMultiReview(true); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-indigo-900/30 bg-indigo-500/5 hover:bg-indigo-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="h-5 w-5 text-indigo-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    Multi-Model Review <span className="text-[9px] font-mono text-gray-500">R</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "Qwen + Gemini يراجعان دستورك بالتوازي" : "Qwen + Gemini review your constitution in parallel"}</div>
                </div>
              </button>

              {/* Compliance Dashboard */}
              <button
                onClick={() => { setShowExportCenter(false); setShowComplianceDash(true); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-emerald-900/30 bg-emerald-500/5 hover:bg-emerald-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="h-5 w-5 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    Compliance Dashboard <span className="text-[9px] font-mono text-gray-500">C</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "افحص ملفاتك ضد الدستور فوراً" : "Check your code files against the constitution instantly"}</div>
                </div>
              </button>

              {/* Constitution Coach */}
              <button
                onClick={() => { setShowExportCenter(false); setShowCoach(true); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-indigo-900/30 bg-indigo-500/5 hover:bg-indigo-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span className="h-5 w-5 text-xl flex items-center justify-center shrink-0">🎓</span>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    {locale === "ar" ? "المدرّب الدستوري" : "Constitution Coach"} <span className="text-[9px] font-mono text-gray-500">O</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "اسأل AI عن قوانين دستورك بعمق" : "Ask AI about your constitution laws in depth"}</div>
                </div>
              </button>

              {/* Law Template Library */}
              <button
                onClick={() => { setShowExportCenter(false); setShowLawTemplates(true); }}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-purple-900/30 bg-purple-500/5 hover:bg-purple-500/10 text-left transition-all cursor-pointer"
              >
                <svg className="h-5 w-5 text-purple-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    {locale === "ar" ? "مكتبة قوالب القوانين" : "Law Template Library"} <span className="text-[9px] font-mono text-gray-500">T</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "16 قانون جاهز — أضف للدستور بنقرة" : "16 ready laws — add to constitution in one click"}</div>
                </div>
              </button>

              {/* Import Constitution */}
              <button
                onClick={() => { setShowExportCenter(false); setShowImport(true); }}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-amber-900/30 bg-amber-500/5 hover:bg-amber-500/10 text-left transition-all cursor-pointer"
              >
                <svg className="h-5 w-5 text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    {locale === "ar" ? "استيراد الدستور" : "Import Constitution"} <span className="text-[9px] font-mono text-gray-500">I</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">NEW</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "من ESLint / .cursorrules / ADR" : "From ESLint / .cursorrules / ADR files"}</div>
                </div>
              </button>

              {/* Badge */}
              <button
                onClick={() => { setShowExportCenter(false); if (constitution) setShowBadge(true); }}
                disabled={!constitution}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-teal-900/30 bg-teal-500/5 hover:bg-teal-500/10 text-left transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="h-5 w-5 text-teal-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" /></svg>
                <div className="flex-1">
                  <div className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    {locale === "ar" ? "بادج الدستور" : "Constitutional Badge"} <span className="text-[9px] font-mono text-gray-500">D</span>
                  </div>
                  <div className="text-[10px] text-gray-500">{locale === "ar" ? "شارة SVG قابلة للتضمين في GitHub/README" : "SVG badge embeddable in GitHub/README"}</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════ الاقتراحات الثمانية — Modals ══════ */}

      {/* 1: Podcast Player */}
      {showPodcast && constitution && blueprint && (
        <Suspense fallback={null}>
          <PodcastPlayer
            constitution={constitution}
            blueprint={blueprint}
            projectName={projectName}
            systemType={systemType}
            decisions={Object.entries(answers).map(([k, v]) => ({ question: k, answer: v }))}
            locale={locale}
            onClose={() => setShowPodcast(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* 2: Certificate */}
      {showCertificate && constitution && (
        <Suspense fallback={null}>
          <CertificateModal
            constitution={constitution}
            blueprint={blueprint}
            projectName={projectName}
            systemType={systemType}
            locale={locale}
            onClose={() => setShowCertificate(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* 4: Tech Debt */}
      {showTechDebt && (
        <Suspense fallback={null}>
          <TechDebtModal
            constitution={constitution}
            blueprint={blueprint}
            projectName={projectName}
            locale={locale}
            onClose={() => setShowTechDebt(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* 5: PR Description */}
      {showPRDesc && (
        <Suspense fallback={null}>
          <PRDescModal
            constitution={constitution}
            blueprint={blueprint}
            projectName={projectName}
            systemType={systemType}
            decisions={Object.entries(answers).map(([k, v]) => ({ question: k, answer: v }))}
            locale={locale}
            onClose={() => setShowPRDesc(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* 6: ADR */}
      {showADR && (
        <Suspense fallback={null}>
          <ADRModal
            constitution={constitution}
            blueprint={blueprint}
            decisions={Object.entries(answers).map(([k, v]) => ({ question: k, answer: v }))}
            projectName={projectName}
            locale={locale}
            onClose={() => setShowADR(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* 7: README */}
      {showREADME && (
        <Suspense fallback={null}>
          <READMEModal
            constitution={constitution}
            blueprint={blueprint}
            decisions={Object.entries(answers).map(([k, v]) => ({ question: k, answer: v }))}
            projectName={projectName}
            systemType={systemType}
            locale={locale}
            onClose={() => setShowREADME(false)}
            addToast={addToast}
          />
        </Suspense>
      )}

      {/* ── Multi-Model Constitutional Review ── */}
      {showMultiReview && constitution && (
        <Suspense fallback={null}>
          <MultiReviewPanel
            constitution={constitution}
            intent={rawIntent}
            projectName={projectName}
            locale={locale}
            addToast={addToast}
            onClose={() => setShowMultiReview(false)}
          />
        </Suspense>
      )}

      {/* ── Compliance Dashboard ── */}
      {showComplianceDash && constitution && (
        <Suspense fallback={null}>
          <ComplianceDashboard
            constitution={constitution}
            projectName={projectName}
            locale={locale}
            addToast={addToast}
            onClose={() => setShowComplianceDash(false)}
          />
        </Suspense>
      )}

      {/* ── Constitution Coach ── */}
      {showCoach && constitution && (
        <Suspense fallback={null}>
          <ConstitutionCoach
            constitution={constitution}
            projectName={projectName}
            locale={locale}
            addToast={addToast}
            onClose={() => setShowCoach(false)}
          />
        </Suspense>
      )}

      {/* ── Badge Modal ── */}
      {showBadge && constitution && (
        <Suspense fallback={null}>
          <BadgeModal
            constitution={constitution}
            projectName={projectName}
            locale={locale}
            addToast={addToast}
            onClose={() => setShowBadge(false)}
          />
        </Suspense>
      )}

      {/* ── Import Constitution ── */}
      {showImport && (
        <Suspense fallback={null}>
          <ImportConstitution
            locale={locale}
            addToast={addToast}
            onClose={() => setShowImport(false)}
            onApply={(laws: any[]) => {
              const updatedConst = constitution
                ? { ...constitution, laws: [...(constitution.laws || []), ...laws] }
                : { laws, hash: "imported-" + Date.now(), generatedAt: new Date().toISOString() };
              setConstitution(updatedConst as any);
              setCurrentStep(Math.max(currentStep, 4));
            }}
          />
        </Suspense>
      )}

      {/* ── Law Template Library ── */}
      {showLawTemplates && (
        <Suspense fallback={null}>
          <LawTemplateLibrary
            locale={locale}
            addToast={addToast}
            onClose={() => setShowLawTemplates(false)}
            onAddLaw={(law: any) => {
              const updatedConst = constitution
                ? { ...constitution, laws: [...(constitution.laws || []), law] }
                : { laws: [law], hash: "template-" + Date.now(), generatedAt: new Date().toISOString() };
              setConstitution(updatedConst as any);
            }}
          />
        </Suspense>
      )}

    </div>
  );
}
