import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Bot, X, Play, Download, CheckCircle2, Loader2, AlertCircle,
  Folder, FolderOpen, FileCode, Clock, Zap, Package, Terminal,
  ChevronRight, ChevronDown, Code2, Cpu, RefreshCw
} from "lucide-react";
import { TechnicalBlueprint, ProjectConstitution, RecommendationNode } from "../types";
import { strToU8, zipSync } from "fflate";

// ─── Types ────────────────────────────────────────────────────────────────────
type FileStatus = "pending" | "generating" | "done" | "error";

interface BuiltFile {
  path: string;
  code: string;
  displayCode: string; // typewriter state
  lines: number;
  status: FileStatus;
  language: string;
  purposeEn: string;
  purposeAr: string;
}

interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  children: TreeNode[];
  fileIndex?: number;
  status?: FileStatus;
}

type BuildPhase = "idle" | "building" | "done" | "error";

interface Props {
  blueprint: TechnicalBlueprint;
  constitution: ProjectConstitution;
  decisions: RecommendationNode[];
  intent: string;
  projectName: string;
  systemType: string;
  locale: "ar" | "en";
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function detectLanguage(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  const map: Record<string, string> = {
    ts: "typescript", tsx: "typescript", js: "javascript", jsx: "javascript",
    py: "python", json: "json", md: "markdown", css: "css", scss: "scss",
    html: "html", sql: "sql", yml: "yaml", yaml: "yaml", env: "env",
    sh: "bash", bash: "bash", toml: "toml", rs: "rust", go: "go",
    java: "java", kt: "kotlin", swift: "swift", rb: "ruby", php: "php",
    prisma: "prisma", graphql: "graphql", dockerfile: "docker"
  };
  return map[ext] || "text";
}

function getLangColor(lang: string): string {
  const colors: Record<string, string> = {
    typescript: "#3b82f6", javascript: "#f59e0b", python: "#10b981",
    json: "#a78bfa", markdown: "#6b7280", css: "#ec4899", html: "#f97316",
    sql: "#06b6d4", yaml: "#84cc16", bash: "#10b981", rust: "#f97316",
    go: "#06b6d4", java: "#ef4444", prisma: "#a855f7", graphql: "#e879f9"
  };
  return colors[lang] || "#64748b";
}

function buildTree(files: BuiltFile[]): TreeNode {
  const root: TreeNode = { name: "root", path: "", isDir: true, children: [] };
  files.forEach((file, idx) => {
    const parts = file.path.replace(/^\//, "").split("/");
    let node = root;
    parts.forEach((part, partIdx) => {
      const isLast = partIdx === parts.length - 1;
      const existing = node.children.find(c => c.name === part);
      if (existing) {
        node = existing;
      } else {
        const newNode: TreeNode = {
          name: part,
          path: parts.slice(0, partIdx + 1).join("/"),
          isDir: !isLast,
          children: [],
          fileIndex: isLast ? idx : undefined,
          status: isLast ? file.status : undefined
        };
        node.children.push(newNode);
        node = newNode;
      }
    });
    // Update status of existing file node
    if (node.fileIndex !== undefined) {
      node.status = file.status;
    }
  });
  return root;
}

function statusIcon(status?: FileStatus) {
  if (!status || status === "pending")
    return <span className="text-gray-600 text-[10px]">○</span>;
  if (status === "generating")
    return <Loader2 className="h-3 w-3 text-amber-400 animate-spin" />;
  if (status === "done")
    return <CheckCircle2 className="h-3 w-3 text-emerald-400" />;
  return <AlertCircle className="h-3 w-3 text-red-400" />;
}

// ─── FileTree component ────────────────────────────────────────────────────────
function FileTreeNode({
  node, depth = 0, activeIdx, onSelect, files
}: {
  node: TreeNode; depth?: number; activeIdx: number | null;
  onSelect: (idx: number) => void; files: BuiltFile[];
}) {
  const [open, setOpen] = useState(true);

  if (node.name === "root") {
    return (
      <div>
        {node.children.map(c => (
          <FileTreeNode key={c.path} node={c} depth={0} activeIdx={activeIdx} onSelect={onSelect} files={files} />
        ))}
      </div>
    );
  }

  if (node.isDir) {
    return (
      <div>
        <button
          onClick={() => setOpen(o => !o)}
          className="flex items-center gap-1.5 w-full text-start py-0.5 px-2 hover:bg-white/5 transition-colors rounded text-[11px] text-gray-400 font-mono"
          style={{ paddingLeft: `${8 + depth * 14}px` }}
        >
          {open ? <ChevronDown className="h-2.5 w-2.5 shrink-0" /> : <ChevronRight className="h-2.5 w-2.5 shrink-0" />}
          {open ? <FolderOpen className="h-3 w-3 text-amber-400/80 shrink-0" /> : <Folder className="h-3 w-3 text-amber-400/80 shrink-0" />}
          <span className="truncate">{node.name}/</span>
        </button>
        {open && (
          <div>
            {node.children.map(c => (
              <FileTreeNode key={c.path} node={c} depth={depth + 1} activeIdx={activeIdx} onSelect={onSelect} files={files} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const isActive = node.fileIndex === activeIdx;
  const file = node.fileIndex !== undefined ? files[node.fileIndex] : null;
  const lang = file ? detectLanguage(file.path) : "text";

  return (
    <button
      onClick={() => node.fileIndex !== undefined && file?.status !== "pending" && onSelect(node.fileIndex)}
      disabled={!file || file.status === "pending"}
      className={`flex items-center gap-1.5 w-full text-start py-0.5 px-2 rounded text-[11px] font-mono transition-all ${
        isActive
          ? "bg-emerald-900/40 text-emerald-300 border-l-2 border-emerald-500"
          : "text-gray-500 hover:bg-white/5 hover:text-gray-300 disabled:cursor-default"
      }`}
      style={{ paddingLeft: `${8 + depth * 14}px` }}
    >
      <FileCode className="h-2.5 w-2.5 shrink-0" style={{ color: getLangColor(lang) }} />
      <span className="truncate flex-1">{node.name}</span>
      {statusIcon(file?.status)}
    </button>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export const AutonomousBuilder: React.FC<Props> = ({
  blueprint, constitution, decisions, intent,
  projectName, systemType, locale, onClose, addToast
}) => {
  const [phase, setPhase] = useState<BuildPhase>("idle");
  const [files, setFiles] = useState<BuiltFile[]>(() =>
    (blueprint.files || []).map(f => ({
      path: f.path,
      code: "",
      displayCode: "",
      lines: 0,
      status: "pending" as FileStatus,
      language: detectLanguage(f.path),
      purposeEn: f.purposeEn || "",
      purposeAr: f.purposeAr || ""
    }))
  );
  const [activeFileIdx, setActiveFileIdx] = useState<number | null>(null);
  const [agentLogs, setAgentLogs] = useState<string[]>([]);
  const [stats, setStats] = useState({ done: 0, total: 0, lines: 0, errors: 0 });
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsed, setElapsed] = useState(0);
  const [downloadReady, setDownloadReady] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiAnswerLoading, setAiAnswerLoading] = useState(false);
  const typewriterRef = useRef<NodeJS.Timeout | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef(false);

  const addLog = useCallback((msg: string) => {
    setAgentLogs(l => [...l.slice(-80), msg]);
    setTimeout(() => logsEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }, []);

  // Timer
  useEffect(() => {
    if (phase !== "building") return;
    const timer = setInterval(() => setElapsed(Date.now() - startTime), 1000);
    return () => clearInterval(timer);
  }, [phase, startTime]);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, "0")}`;
  };

  // Typewriter effect for code display
  const showTypewriter = useCallback((idx: number, code: string) => {
    if (typewriterRef.current) clearInterval(typewriterRef.current);
    let pos = 0;
    const SPEED = 300; // chars per frame
    typewriterRef.current = setInterval(() => {
      pos = Math.min(pos + SPEED, code.length);
      setFiles(prev => prev.map((f, i) =>
        i === idx ? { ...f, displayCode: code.slice(0, pos) } : f
      ));
      if (pos >= code.length && typewriterRef.current) {
        clearInterval(typewriterRef.current);
      }
    }, 30);
  }, []);

  // Start building
  const startBuild = useCallback(async () => {
    if (phase === "building") return;
    setPhase("building");
    setStartTime(Date.now());
    abortRef.current = false;
    const total = files.length;
    setStats({ done: 0, total, lines: 0, errors: 0 });
    addLog(`🤖 [CAEOS Agent] بدء بناء "${projectName}" — ${total} ملف`);
    addLog(`📋 النظام: ${systemType} | القوانين: ${constitution.laws?.length || 0}`);
    addLog(`⚡ الذكاء الاصطناعي جاهز — بدء توليد الكود...`);

    try {
      const res = await fetch("/api/ai/build-project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blueprint, constitution, decisions,
          intent, projectName, systemType
        })
      });

      if (!res.ok || !res.body) throw new Error("Build endpoint failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        if (abortRef.current) { reader.cancel(); break; }
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw || raw === "[DONE]") continue;
          try {
            const event = JSON.parse(raw);
            handleEvent(event);
          } catch {}
        }
      }
    } catch (err: any) {
      addLog(`❌ خطأ في الاتصال: ${err.message}`);
      setPhase("error");
    }
  }, [files, blueprint, constitution, decisions, intent, projectName, systemType]);

  const handleEvent = useCallback((event: any) => {
    switch (event.type) {
      case "start":
        setStats(s => ({ ...s, total: event.total }));
        addLog(`✓ مُهيَّأ — ${event.total} ملف في الانتظار`);
        break;

      case "generating":
        setActiveFileIdx(event.index);
        setFiles(prev => prev.map((f, i) =>
          i === event.index ? { ...f, status: "generating", displayCode: "" } : f
        ));
        addLog(`🔨 [${event.index + 1}/${event.total || "?"}] كتابة ${event.path}`);
        break;

      case "file_done": {
        const code = event.code || "";
        const lines = code.split("\n").length;
        setFiles(prev => prev.map((f, i) =>
          i === event.index ? { ...f, status: "done", code, lines, displayCode: code } : f
        ));
        setActiveFileIdx(event.index);
        showTypewriter(event.index, code);
        setStats(s => ({
          ...s,
          done: s.done + 1,
          lines: s.lines + lines
        }));
        addLog(`  ✅ ${event.path} — ${lines} سطر`);
        break;
      }

      case "file_error":
        setFiles(prev => prev.map((f, i) =>
          i === event.index
            ? { ...f, status: "error", code: `// Error generating this file: ${event.error || "Unknown error"}`, displayCode: `// Error generating this file`, lines: 1 }
            : f
        ));
        setStats(s => ({ ...s, done: s.done + 1, errors: s.errors + 1 }));
        addLog(`  ⚠ خطأ في ${event.path}`);
        break;

      case "complete":
        setPhase("done");
        setDownloadReady(true);
        addLog(`\n🎉 اكتمل البناء! المشروع جاهز للتحميل.`);
        addToast("success", locale === "ar" ? "✅ تم بناء المشروع بالكامل!" : "✅ Project built successfully!");
        break;
    }
  }, [addLog, showTypewriter]);

  // Download ZIP
  const downloadZip = useCallback(() => {
    try {
      const zipData: Record<string, Uint8Array> = {};
      files.forEach(f => {
        if (f.code && f.status === "done") {
          zipData[f.path] = strToU8(f.code);
        }
      });
      // Add README
      const readme = `# ${projectName}\n\nBuilt by CAEOS — Constitutional AI Engineering OS\n\n## Architecture\nSystem Type: ${systemType}\n\n## Constitutional Hash\n\`${constitution.hash || "N/A"}\`\n\n## Files\n${files.map(f => `- \`${f.path}\` — ${f.purposeEn}`).join("\n")}\n`;
      zipData["README.md"] = strToU8(readme);
      zipData[".caeos"] = strToU8(JSON.stringify({ projectName, systemType, hash: constitution.hash, builtAt: new Date().toISOString() }, null, 2));

      const zipped = zipSync(zipData, { level: 6 });
      const blob = new Blob([zipped], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase()}-built.zip`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast("success", locale === "ar" ? "⬇️ جاري تحميل ZIP..." : "⬇️ Downloading ZIP...");
    } catch (e: any) {
      addToast("error", "Download failed: " + e.message);
    }
  }, [files, projectName, systemType, constitution]);

  // Ask AI about the current file
  const askAI = useCallback(async () => {
    if (!aiQuestion.trim() || !activeFileIdx !== null) return;
    const file = activeFileIdx !== null ? files[activeFileIdx] : null;
    if (!file?.code) return;
    setAiAnswerLoading(true);
    setAiAnswer("");
    try {
      const res = await fetch("/api/ai/ask-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filePath: file.path,
          code: file.code.slice(0, 4000),
          question: aiQuestion,
          constitution,
          projectName
        })
      });
      const data = await res.json();
      setAiAnswer(data.answer || data.error || "No response");
    } catch (e: any) {
      setAiAnswer("❌ " + e.message);
    } finally {
      setAiAnswerLoading(false);
    }
  }, [aiQuestion, activeFileIdx, files, constitution, projectName]);

  const activeFile = activeFileIdx !== null ? files[activeFileIdx] : null;
  const tree = buildTree(files);
  const progress = stats.total > 0 ? (stats.done / stats.total) * 100 : 0;

  // ── IDLE SCREEN ─────────────────────────────────────────────────────────────
  if (phase === "idle") {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <div className="bg-[#06080f] border border-emerald-900/40 rounded-3xl w-full max-w-2xl shadow-[0_0_80px_rgba(16,185,129,0.08)] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-emerald-950/40">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 border border-emerald-500/30 flex items-center justify-center">
                <Bot className="h-4.5 w-4.5 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-sm font-black text-white font-mono">
                  {locale === "ar" ? "الوكيل المبرمج الذاتي" : "Autonomous Code Builder"}
                </h2>
                <p className="text-[10px] text-emerald-500/60 font-mono">CAEOS AI Coding Agent v2.0</p>
              </div>
            </div>
            <button onClick={onClose} className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Project summary */}
            <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-bold text-white">{projectName}</span>
                <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">{systemType}</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: locale === "ar" ? "ملف" : "Files", value: files.length, color: "#10b981" },
                  { label: locale === "ar" ? "قانون" : "Laws", value: constitution.laws?.length || 0, color: "#a855f7" },
                  { label: locale === "ar" ? "قرار" : "Decisions", value: decisions?.length || 0, color: "#06b6d4" }
                ].map((s, i) => (
                  <div key={i} className="bg-black/30 rounded-lg py-2">
                    <div className="text-xl font-black font-mono" style={{ color: s.color }}>{s.value}</div>
                    <div className="text-[9px] text-gray-600 font-mono uppercase">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Files list preview */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono uppercase text-gray-500 tracking-widest">
                {locale === "ar" ? "الملفات التي سيتم بناؤها" : "Files to be built"}
              </p>
              <div className="max-h-48 overflow-y-auto scrollbar-thin space-y-0.5 pr-1">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 py-0.5">
                    <FileCode className="h-2.5 w-2.5 shrink-0" style={{ color: getLangColor(f.language) }} />
                    <span className="text-[10px] font-mono text-gray-400 truncate">{f.path}</span>
                    <span className="text-[8px] font-mono text-gray-700 ml-auto truncate max-w-[140px]">{f.purposeEn}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Warning */}
            <div className="bg-amber-950/20 border border-amber-900/30 rounded-lg p-3 flex items-start gap-2">
              <span className="text-base shrink-0">⚡</span>
              <p className="text-[10px] font-mono text-amber-400/80 leading-relaxed">
                {locale === "ar"
                  ? `سيقوم الوكيل بكتابة كود حقيقي لكل ملف باستخدام الذكاء الاصطناعي. التوقع: ${Math.ceil(files.length * 4 / 60)} - ${Math.ceil(files.length * 8 / 60)} دقيقة.`
                  : `The agent will write real code for each file using AI. Estimated time: ${Math.ceil(files.length * 4 / 60)}-${Math.ceil(files.length * 8 / 60)} minutes.`}
              </p>
            </div>

            {/* Build button */}
            <button
              onClick={startBuild}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-sm font-mono flex items-center justify-center gap-2.5 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] active:scale-[0.99] cursor-pointer"
            >
              <Bot className="h-5 w-5" />
              <span>{locale === "ar" ? "🚀 ابدأ بناء المشروع الآن" : "🚀 Start Building Project Now"}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── BUILDING / DONE SCREEN ───────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-[#03050a] font-mono">

      {/* ── Title Bar ── */}
      <div className="flex items-center justify-between h-10 px-4 bg-[#060c18] border-b border-emerald-950/40 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-red-500/80" />
            <div className="h-3 w-3 rounded-full bg-amber-400/80" />
            <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
            CAEOS Autonomous Builder — {projectName}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {phase === "done" && (
            <button
              onClick={downloadZip}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold hover:bg-emerald-500/30 transition-all cursor-pointer"
            >
              <Download className="h-3 w-3" />
              {locale === "ar" ? "تحميل ZIP" : "Download ZIP"}
            </button>
          )}
          <button
            onClick={() => { abortRef.current = true; onClose(); }}
            className="h-7 w-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* ── Main Area ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left: File Tree ── */}
        <div className="w-56 shrink-0 border-r border-emerald-950/30 flex flex-col bg-[#050911]">
          <div className="px-3 py-2 border-b border-emerald-950/30 flex items-center gap-1.5">
            <Folder className="h-3 w-3 text-amber-400/70" />
            <span className="text-[9px] text-gray-600 uppercase tracking-widest font-mono">{projectName.slice(0, 18)}</span>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin py-1">
            <FileTreeNode
              node={tree}
              activeIdx={activeFileIdx}
              onSelect={setActiveFileIdx}
              files={files}
            />
          </div>
          {/* File count */}
          <div className="px-3 py-2 border-t border-emerald-950/30 text-[9px] text-gray-700 font-mono">
            {stats.done}/{stats.total} {locale === "ar" ? "ملف" : "files"} · {stats.lines.toLocaleString()} {locale === "ar" ? "سطر" : "lines"}
          </div>
        </div>

        {/* ── Center: Code Editor ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tab bar */}
          {activeFile && (
            <div className="flex items-center h-8 border-b border-emerald-950/30 bg-[#04060c] overflow-x-auto scrollbar-none shrink-0">
              <div className={`flex items-center gap-1.5 px-3 h-full border-r border-emerald-950/30 text-[10px] shrink-0 ${
                activeFile.status === "done" ? "text-emerald-300 bg-[#060d1a]" :
                activeFile.status === "generating" ? "text-amber-300 bg-[#0a0a06]" :
                "text-gray-500"
              }`}>
                <FileCode className="h-2.5 w-2.5 shrink-0" style={{ color: getLangColor(activeFile.language) }} />
                <span>{activeFile.path.split("/").pop()}</span>
                {activeFile.status === "generating" && <Loader2 className="h-2.5 w-2.5 animate-spin text-amber-400 ml-1" />}
                {activeFile.status === "done" && <span className="text-[8px] text-emerald-600 ml-1">{activeFile.lines}L</span>}
              </div>
              {/* Ask AI button */}
              {activeFile.status === "done" && (
                <button
                  onClick={() => { setAiChatOpen(o => !o); setAiAnswer(""); setAiQuestion(""); }}
                  className={`ml-auto mr-2 flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono border transition-all cursor-pointer ${
                    aiChatOpen
                      ? "bg-violet-500/20 border-violet-500/40 text-violet-300"
                      : "bg-white/5 border-white/10 text-gray-500 hover:text-emerald-300 hover:border-emerald-500/30"
                  }`}
                >
                  <Bot className="h-2.5 w-2.5" />
                  {locale === "ar" ? "استشر AI" : "Ask AI"}
                </button>
              )}
            </div>
          )}

          {/* Code area */}
          <div className="flex-1 overflow-auto bg-[#030508]">
            {activeFile ? (
              <div className="relative">
                {/* Line numbers + code */}
                <div className="flex min-h-full">
                  <div className="w-12 shrink-0 text-right pr-3 py-4 text-[11px] leading-[1.6] text-gray-700 select-none bg-[#04060b] border-r border-emerald-950/20">
                    {(activeFile.displayCode || "").split("\n").map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <pre className="flex-1 p-4 text-[12px] leading-[1.6] text-gray-200 whitespace-pre overflow-x-auto">
                    {activeFile.displayCode || (activeFile.status === "generating"
                      ? (locale === "ar" ? "// جاري كتابة الكود..." : "// Generating code...")
                      : (locale === "ar" ? "// اضغط على ملف لعرضه" : "// Select a file to view")
                    )}
                    {activeFile.status === "generating" && <span className="animate-pulse text-emerald-400">█</span>}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
                <Bot className="h-12 w-12 text-emerald-900/50 mb-4" />
                <p className="text-sm text-gray-700 font-mono">
                  {phase === "building"
                    ? (locale === "ar" ? "الوكيل يبني المشروع..." : "Agent is building your project...")
                    : (locale === "ar" ? "اختر ملفاً من الشجرة" : "Select a file from the tree")}
                </p>
              </div>
            )}
          </div>

          {/* ── AI Chat Panel ── */}
          {aiChatOpen && activeFile?.status === "done" && (
            <div className="border-t border-violet-950/40 bg-[#06040f] shrink-0">
              <div className="px-3 py-2 flex items-center gap-2 border-b border-violet-950/30">
                <Bot className="h-3 w-3 text-violet-400" />
                <span className="text-[9px] font-mono text-violet-400 uppercase tracking-widest">AI Code Advisor — {activeFile.path.split("/").pop()}</span>
              </div>
              {aiAnswer && (
                <div className="px-3 py-2 max-h-28 overflow-y-auto">
                  <p className="text-[10px] font-mono text-gray-300 leading-relaxed whitespace-pre-wrap">{aiAnswer}</p>
                </div>
              )}
              <div className="flex items-center gap-2 px-3 py-2">
                <input
                  value={aiQuestion}
                  onChange={e => setAiQuestion(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askAI(); } }}
                  placeholder={locale === "ar" ? "اسأل AI عن هذا الملف... (Enter للإرسال)" : "Ask AI about this file... (Enter to send)"}
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#030508] border border-violet-950/40 text-gray-300 text-[10px] font-mono focus:outline-none focus:border-violet-500/50 placeholder-gray-700"
                />
                <button
                  onClick={askAI}
                  disabled={aiAnswerLoading || !aiQuestion.trim()}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-500/20 border border-violet-500/30 text-violet-300 text-[10px] font-mono hover:bg-violet-500/30 transition-all disabled:opacity-40 cursor-pointer"
                >
                  {aiAnswerLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
                  {aiAnswerLoading ? (locale === "ar" ? "..." : "...") : (locale === "ar" ? "اسأل" : "Ask")}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Right: Agent Logs ── */}
        <div className="w-64 shrink-0 border-l border-emerald-950/30 flex flex-col bg-[#050911]">
          <div className="px-3 py-2 border-b border-emerald-950/30 flex items-center gap-1.5">
            <Terminal className="h-3 w-3 text-emerald-400/70" />
            <span className="text-[9px] text-gray-600 uppercase tracking-widest font-mono">Agent Logs</span>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-0.5">
            {agentLogs.map((log, i) => (
              <div key={i} className={`text-[9px] font-mono leading-relaxed ${
                log.startsWith("❌") || log.startsWith("  ⚠") ? "text-red-400/80" :
                log.startsWith("✅") || log.startsWith("  ✅") ? "text-emerald-400/80" :
                log.startsWith("🎉") ? "text-amber-300 font-bold" :
                log.startsWith("🔨") ? "text-cyan-400/70" :
                "text-gray-600"
              }`}>{log}</div>
            ))}
            <div ref={logsEndRef} />
          </div>
        </div>
      </div>

      {/* ── Bottom Status Bar ── */}
      <div className="h-12 border-t border-emerald-950/30 bg-[#040710] px-4 flex items-center gap-4 shrink-0">
        {/* Progress bar */}
        <div className="flex-1 flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                background: phase === "done"
                  ? "linear-gradient(90deg, #10b981, #06b6d4)"
                  : "linear-gradient(90deg, #10b981, #3b82f6)"
              }}
            />
          </div>
          <span className="text-[10px] font-mono text-gray-500 shrink-0">{Math.round(progress)}%</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-[9px] font-mono text-gray-600">
          <span className="flex items-center gap-1"><CheckCircle2 className="h-2.5 w-2.5 text-emerald-500" />{stats.done}/{stats.total}</span>
          <span className="flex items-center gap-1"><Code2 className="h-2.5 w-2.5 text-blue-500" />{stats.lines.toLocaleString()} {locale === "ar" ? "سطر" : "lines"}</span>
          <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5 text-amber-500" />{formatTime(elapsed)}</span>
          {stats.errors > 0 && <span className="text-red-500 flex items-center gap-1"><AlertCircle className="h-2.5 w-2.5" />{stats.errors} err</span>}
        </div>

        {/* Status pill */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-mono font-bold border ${
          phase === "done" ? "bg-emerald-900/30 border-emerald-500/30 text-emerald-300" :
          phase === "error" ? "bg-red-900/30 border-red-500/30 text-red-300" :
          "bg-amber-900/20 border-amber-500/20 text-amber-400"
        }`}>
          {phase === "done"
            ? <><CheckCircle2 className="h-2.5 w-2.5" />{locale === "ar" ? "اكتمل" : "Complete"}</>
            : phase === "error"
            ? <><AlertCircle className="h-2.5 w-2.5" />{locale === "ar" ? "خطأ" : "Error"}</>
            : <><Loader2 className="h-2.5 w-2.5 animate-spin" />{locale === "ar" ? "جاري البناء..." : "Building..."}</>
          }
        </div>

        {/* Download */}
        {phase === "done" && (
          <button
            onClick={downloadZip}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold hover:bg-emerald-500/30 transition-all cursor-pointer"
          >
            <Download className="h-3 w-3" />
            {locale === "ar" ? "تحميل ZIP" : "Download ZIP"}
          </button>
        )}
      </div>
    </div>
  );
};
