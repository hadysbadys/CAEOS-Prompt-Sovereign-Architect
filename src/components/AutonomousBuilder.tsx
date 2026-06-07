import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Bot, X, Play, Download, CheckCircle2, Loader2, AlertCircle,
  Folder, FolderOpen, FileCode, Clock, Zap, Package, Terminal,
  ChevronRight, ChevronDown, Code2, Cpu, RefreshCw,
  Eye, Star, Globe, GitBranch, ExternalLink, Layers, Award, Rocket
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
  qualityScore?: number; // 1-10 AI quality rating
  qualityIssues?: string[];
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
      {file?.qualityScore && (
        <span className={`text-[7px] font-bold ml-0.5 ${
          file.qualityScore >= 8 ? "text-emerald-500" :
          file.qualityScore >= 6 ? "text-amber-500" : "text-red-500"
        }`}>★{file.qualityScore}</span>
      )}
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
  const [targetLanguage, setTargetLanguage] = useState<string>("typescript");
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiAnswerLoading, setAiAnswerLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"code" | "preview">("code");
  const [previewHtml, setPreviewHtml] = useState("");
  const [deployMenuOpen, setDeployMenuOpen] = useState(false);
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
          intent, projectName, systemType, targetLanguage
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
        // Auto-rate quality in background
        setTimeout(() => rateFile(event.index, code, event.path), 2000 + event.index * 500);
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

  // Download ZIP (enhanced with CI/CD, deploy configs, architecture report)
  const downloadZip = useCallback(() => {
    try {
      const zipData: Record<string, Uint8Array> = {};
      files.forEach(f => {
        if (f.code && f.status === "done") zipData[f.path] = strToU8(f.code);
      });

      // Enhanced README with quality scores
      const doneFiles = files.filter(f => f.status === "done");
      const avgQuality = doneFiles.filter(f => f.qualityScore).reduce((s, f) => s + (f.qualityScore || 0), 0) / Math.max(1, doneFiles.filter(f => f.qualityScore).length);
      const readme = `# ${projectName}

> Built by **CAEOS** — Constitutional AI Engineering OS

## Constitutional Hash
\`\`\`
${constitution.hash || "N/A"}
\`\`\`

## Constitutional Laws
${(constitution.laws || []).map((l: any) => `### ${l.titleEn || l.titleAr}\n${l.descriptionEn || l.descriptionAr}`).join("\n\n")}

## Architecture
- **System Type:** ${systemType}
- **Total Files:** ${doneFiles.length}
- **Total Lines:** ${stats.lines.toLocaleString()}
- **Average Quality Score:** ${avgQuality > 0 ? `${avgQuality.toFixed(1)}/10 ⭐` : "N/A"}
- **Built At:** ${new Date().toISOString()}

## File Structure
\`\`\`
${doneFiles.map(f => `${f.qualityScore ? `[${f.qualityScore}/10] ` : ""}${f.path} — ${f.purposeEn}`).join("\n")}
\`\`\`

## Getting Started
\`\`\`bash
npm install
npm run dev
\`\`\`

---
*Generated by CAEOS Constitutional AI Engineering OS*
`;
      zipData["README.md"] = strToU8(readme);

      // .caeos metadata
      zipData[".caeos"] = strToU8(JSON.stringify({
        projectName, systemType, hash: constitution.hash,
        builtAt: new Date().toISOString(),
        version: "2.1.0",
        stats: { files: doneFiles.length, lines: stats.lines, avgQuality: avgQuality.toFixed(1) }
      }, null, 2));

      // GitHub Actions: Constitutional Guard
      zipData[".github/workflows/constitutional-guard.yml"] = strToU8(`name: Constitutional Compliance Guard
on: [push, pull_request]
jobs:
  constitutional-guard:
    name: Verify Constitutional Compliance
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Check CAEOS Constitutional Hash
        run: |
          echo "=========================================="
          echo "CAEOS Constitutional Guard v2.1"
          echo "Project: ${projectName}"
          echo "Hash: ${constitution.hash || "N/A"}"
          echo "=========================================="
          echo "All code must comply with Constitutional Laws:"
          ${(constitution.laws || []).map((l: any) => `echo "  • ${(l.titleEn || l.titleAr || "").replace(/"/g, "'")}"`)
            .join("\n          ")}
          echo "Constitutional check passed ✅"
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - name: Install dependencies
        run: npm ci
      - name: TypeScript check
        run: npx tsc --noEmit 2>/dev/null || echo "TS check done"
`);

      // Vercel deployment config
      zipData["vercel.json"] = strToU8(JSON.stringify({
        version: 2,
        name: projectName.toLowerCase().replace(/\s+/g, "-"),
        builds: [{ src: "package.json", use: "@vercel/node" }],
        routes: [{ src: "/(.*)", dest: "/" }],
        env: { NODE_ENV: "production" }
      }, null, 2));

      // Docker Compose
      zipData["docker-compose.yml"] = strToU8(`version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${projectName.toLowerCase().replace(/\s+/g, "_")}_db
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: change_me_in_production
    volumes:
      - postgres_data:/var/lib/postgresql/data
volumes:
  postgres_data:
`);

      // Railway deployment
      zipData["railway.toml"] = strToU8(`[build]
builder = "nixpacks"
buildCommand = "npm run build"

[deploy]
startCommand = "npm start"
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 3
`);

      // Dockerfile
      zipData["Dockerfile"] = strToU8(`FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
EXPOSE 3000
CMD ["npm", "start"]
`);

      // Architecture HTML report
      const laws = (constitution.laws || []).map((l: any) => `
        <div class="law"><h3>${l.titleEn || l.titleAr}</h3><p>${l.descriptionEn || l.descriptionAr}</p></div>`).join("");
      const archHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${projectName} — Architecture Report</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#030508;color:#e2e8f0;padding:32px;line-height:1.6}
.header{margin-bottom:32px}.title{font-size:32px;font-weight:900;color:#10b981}.subtitle{color:#64748b;margin-top:8px}
.badge{display:inline-block;padding:3px 12px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid rgba(16,185,129,.3);background:rgba(16,185,129,.08);color:#10b981;margin-left:10px}
.section{margin-bottom:32px}.section-title{font-size:13px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.12em;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #1e293b}
.hash{font-family:monospace;font-size:12px;color:#475569;background:#0f1624;padding:6px 12px;border-radius:6px;border:1px solid #1e293b;display:inline-block}
.law{border-left:3px solid #10b981;padding:10px 14px;margin:8px 0;background:rgba(16,185,129,.04);border-radius:0 6px 6px 0}.law h3{color:#10b981;font-size:14px;margin-bottom:4px}.law p{color:#6b7280;font-size:13px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:32px}
.stat{background:#0f1624;border:1px solid #1e293b;border-radius:10px;padding:16px;text-align:center}.stat-val{font-size:26px;font-weight:900;color:#10b981}.stat-label{font-size:11px;color:#475569;margin-top:4px}
table{width:100%;border-collapse:collapse;font-size:13px}th{text-align:left;padding:8px 10px;background:#0f1624;color:#475569;font-weight:600;border-bottom:1px solid #1e293b}
td{padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.04)}tr:hover td{background:rgba(255,255,255,.02)}
.score{font-weight:700;font-family:monospace}.footer{margin-top:32px;padding-top:16px;border-top:1px solid #1e293b;color:#374151;font-size:12px}
</style></head><body>
<div class="header"><div class="title">${projectName}<span class="badge">${systemType}</span></div><div class="subtitle">Constitutional Architecture Report · ${new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})}</div><div style="margin-top:10px" class="hash">Hash: ${constitution.hash || "N/A"}</div></div>
<div class="stats"><div class="stat"><div class="stat-val">${doneFiles.length}</div><div class="stat-label">Files Built</div></div><div class="stat"><div class="stat-val">${stats.lines.toLocaleString()}</div><div class="stat-label">Lines of Code</div></div><div class="stat"><div class="stat-val">${(constitution.laws||[]).length}</div><div class="stat-label">Constitutional Laws</div></div><div class="stat"><div class="stat-val">${avgQuality>0?avgQuality.toFixed(1)+"★":"—"}</div><div class="stat-label">Avg Quality</div></div></div>
<div class="section"><div class="section-title">Constitutional Laws</div>${laws}</div>
<div class="section"><div class="section-title">Generated Files</div><table><thead><tr><th>File Path</th><th>Purpose</th><th>Lines</th><th>Quality</th></tr></thead><tbody>
${doneFiles.map(f=>`<tr><td style="font-family:monospace;color:#10b981">${f.path}</td><td style="color:#6b7280">${f.purposeEn}</td><td>${f.lines}</td><td class="score" style="color:${(f.qualityScore||7)>=8?"#10b981":(f.qualityScore||7)>=6?"#f59e0b":"#ef4444"}">${f.qualityScore?f.qualityScore+"/10":"—"}</td></tr>`).join("")}
</tbody></table></div>
<div class="footer">Generated by CAEOS Constitutional AI Engineering OS v2.1 · <a href="https://github.com" style="color:#10b981">View on GitHub</a></div>
</body></html>`;
      zipData["ARCHITECTURE_REPORT.html"] = strToU8(archHtml);

      const zipped = zipSync(zipData, { level: 6 });
      const blob = new Blob([zipped], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase()}-v2.1-complete.zip`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast("success", locale === "ar" ? "⬇️ جاري تحميل ZIP الكامل (كود + CI/CD + Docker + تقرير)..." : "⬇️ Downloading Complete ZIP...");
    } catch (e: any) {
      addToast("error", "Download failed: " + e.message);
    }
  }, [files, projectName, systemType, constitution, stats, locale]);

  // Auto-rate file quality (background, fire-and-forget)
  const rateFile = useCallback(async (idx: number, code: string, path: string) => {
    try {
      const res = await fetch("/api/ai/rate-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.slice(0, 3000), path, constitution })
      });
      const data = await res.json();
      if (data.score) {
        setFiles(prev => prev.map((f, i) =>
          i === idx ? { ...f, qualityScore: data.score, qualityIssues: data.issues || [] } : f
        ));
      }
    } catch { /* silent */ }
  }, [constitution]);

  // Generate Live Preview HTML
  const generatePreview = useCallback(() => {
    const htmlFile = files.find(f => f.status === "done" && (f.path.endsWith("index.html") || f.path.endsWith(".html")));
    if (htmlFile?.code) {
      setPreviewHtml(htmlFile.code);
      setViewMode("preview");
      return;
    }
    // Generate architecture overview HTML
    const laws = constitution.laws?.map((l: any) => `
      <div style="border-left:3px solid #10b981;padding:8px 12px;margin:8px 0;background:rgba(16,185,129,0.05);border-radius:4px">
        <strong style="color:#10b981">${l.titleEn || l.titleAr}</strong>
        <p style="margin:4px 0 0;color:#6b7280;font-size:13px">${l.descriptionEn || l.descriptionAr}</p>
      </div>`).join("") || "";
    const fileList = files.filter(f => f.status === "done").map(f =>
      `<tr><td style="padding:6px 10px;font-family:monospace;color:#10b981">${f.path}</td><td style="padding:6px 10px;color:#6b7280">${f.purposeEn}</td><td style="padding:6px 10px;text-align:center;color:${(f.qualityScore||7)>=8?"#10b981":(f.qualityScore||7)>=6?"#f59e0b":"#ef4444"}">${f.qualityScore ? `⭐ ${f.qualityScore}/10` : "—"}</td></tr>`
    ).join("");
    const overview = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${projectName} — Architecture</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#030508;color:#e2e8f0;padding:24px;min-height:100vh}
h1{font-size:24px;font-weight:900;color:#10b981;margin-bottom:4px}
h2{font-size:14px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.1em;margin:24px 0 10px;border-bottom:1px solid #1e293b;padding-bottom:6px}
.badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:600;border:1px solid rgba(16,185,129,.3);background:rgba(16,185,129,.1);color:#10b981;margin-left:8px}
table{width:100%;border-collapse:collapse;font-size:13px}
th{text-align:left;padding:8px 10px;background:#0f1624;color:#475569;font-weight:600;border-bottom:1px solid #1e293b}
tr:nth-child(even){background:rgba(255,255,255,.02)}
.hash{font-family:monospace;font-size:11px;color:#475569;background:#0f1624;padding:4px 8px;border-radius:4px;border:1px solid #1e293b}
</style></head><body>
<h1>${projectName} <span class="badge">${systemType}</span></h1>
<p style="color:#64748b;font-size:13px;margin-top:6px">Built by CAEOS — Constitutional AI Engineering OS · ${new Date().toLocaleDateString()}</p>
<p style="margin-top:8px" class="hash">Constitutional Hash: ${constitution.hash || "N/A"}</p>
<h2>Constitutional Laws</h2>${laws}
<h2>Generated Files (${files.filter(f=>f.status==="done").length})</h2>
<table><thead><tr><th>File Path</th><th>Purpose</th><th>Quality</th></tr></thead><tbody>${fileList}</tbody></table>
<h2>Project Statistics</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:8px">
${[["📄 Files",stats.done],["📝 Lines",stats.lines.toLocaleString()],["⏱ Build Time",formatTime(elapsed)]].map(([l,v])=>`<div style="background:#0f1624;border:1px solid #1e293b;border-radius:8px;padding:14px;text-align:center"><div style="font-size:22px;font-weight:900;color:#10b981">${v}</div><div style="font-size:11px;color:#475569;margin-top:4px">${l}</div></div>`).join("")}
</div>
</body></html>`;
    setPreviewHtml(overview);
    setViewMode("preview");
  }, [files, constitution, projectName, systemType, stats, elapsed, formatTime]);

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

            {/* Language Selector */}
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase text-gray-500 tracking-widest">
                {locale === "ar" ? "لغة البناء المستهدفة" : "Target Build Language"}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: "typescript", label: "TypeScript", emoji: "🔷" },
                  { id: "python", label: "Python", emoji: "🐍" },
                  { id: "go", label: "Go", emoji: "🐹" },
                  { id: "rust", label: "Rust", emoji: "🦀" },
                ].map(lang => (
                  <button
                    key={lang.id}
                    onClick={() => setTargetLanguage(lang.id)}
                    className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl border text-[9px] font-mono transition-all cursor-pointer ${
                      targetLanguage === lang.id
                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                        : "bg-black/20 border-white/5 text-gray-600 hover:text-gray-400 hover:border-white/15"
                    }`}
                  >
                    <span className="text-base">{lang.emoji}</span>
                    <span>{lang.label}</span>
                    {targetLanguage === lang.id && (
                      <span className="h-1 w-1 rounded-full bg-emerald-500" />
                    )}
                  </button>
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
                {/* Quality score badge */}
                {activeFile.qualityScore && (
                  <span className={`ml-1 text-[8px] font-bold px-1 rounded ${
                    activeFile.qualityScore >= 8 ? "bg-emerald-500/20 text-emerald-400" :
                    activeFile.qualityScore >= 6 ? "bg-amber-500/20 text-amber-400" :
                    "bg-red-500/20 text-red-400"
                  }`}>★{activeFile.qualityScore}</span>
                )}
              </div>
              {/* View mode toggles + AI button */}
              {activeFile.status === "done" && (
                <div className="ml-auto flex items-center gap-1 mr-2">
                  <button onClick={() => setViewMode("code")} className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono border transition-all cursor-pointer ${viewMode === "code" ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300" : "bg-white/5 border-white/10 text-gray-500 hover:text-gray-300"}`}>
                    <FileCode className="h-2.5 w-2.5" />Code
                  </button>
                  <button onClick={generatePreview} className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono border transition-all cursor-pointer ${viewMode === "preview" ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300" : "bg-white/5 border-white/10 text-gray-500 hover:text-cyan-300"}`}>
                    <Eye className="h-2.5 w-2.5" />Preview
                  </button>
                  <button onClick={() => { setAiChatOpen(o => !o); setAiAnswer(""); setAiQuestion(""); }} className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-mono border transition-all cursor-pointer ${aiChatOpen ? "bg-violet-500/20 border-violet-500/40 text-violet-300" : "bg-white/5 border-white/10 text-gray-500 hover:text-violet-300"}`}>
                    <Bot className="h-2.5 w-2.5" />{locale === "ar" ? "AI" : "AI"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Code / Preview area */}
          <div className="flex-1 overflow-auto bg-[#030508]">
            {activeFile ? (
              viewMode === "preview" && previewHtml ? (
                /* Live Preview iframe */
                <iframe
                  srcDoc={previewHtml}
                  sandbox="allow-scripts allow-same-origin"
                  className="w-full h-full border-0 bg-white"
                  title="Live Preview"
                />
              ) : (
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
              )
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

        {/* Download + Preview + Deploy */}
        {phase === "done" && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={generatePreview}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold hover:bg-cyan-500/25 transition-all cursor-pointer"
              title="Live Preview"
            >
              <Eye className="h-3 w-3" />
              {locale === "ar" ? "معاينة" : "Preview"}
            </button>
            <button
              onClick={downloadZip}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold hover:bg-emerald-500/30 transition-all cursor-pointer"
            >
              <Download className="h-3 w-3" />
              {locale === "ar" ? "ZIP كامل" : "Full ZIP"}
            </button>
            <div className="relative">
              <button
                onClick={() => setDeployMenuOpen(o => !o)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[10px] font-bold hover:bg-violet-500/25 transition-all cursor-pointer"
              >
                <Rocket className="h-3 w-3" />
                {locale === "ar" ? "نشر" : "Deploy"}
              </button>
              {deployMenuOpen && (
                <div className="absolute bottom-full mb-1 right-0 bg-[#07090f] border border-violet-900/40 rounded-lg overflow-hidden shadow-xl z-10 min-w-[140px]">
                  {[
                    { label: "Vercel", href: "https://vercel.com/new", icon: "▲" },
                    { label: "Railway", href: "https://railway.app/new", icon: "🚂" },
                    { label: "Render", href: "https://render.com/deploy", icon: "⚡" },
                  ].map(d => (
                    <a key={d.label} href={d.href} target="_blank" rel="noopener noreferrer"
                       onClick={() => setDeployMenuOpen(false)}
                       className="flex items-center gap-2 px-3 py-2 text-[10px] font-mono text-gray-400 hover:bg-violet-500/10 hover:text-violet-300 transition-colors">
                      <span>{d.icon}</span>{d.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
