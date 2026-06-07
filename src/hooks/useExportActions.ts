import { useRef, useCallback } from "react";

export interface ExportDeps {
  locale: "ar" | "en";
  projectName: string;
  constitution: any;
  blueprint: any;
  forecast: any;
  decisions: any[];
  analysis: any;
  rawIntent: string;
  githubToken: string;
  githubRepoName: string;
  getCompiledIntent: () => string;
  // Setters
  setExportingMd: (v: boolean) => void;
  setExportingJson: (v: boolean) => void;
  setExportingZip: (v: boolean) => void;
  setExportingPdf: (v: boolean) => void;
  setExportingObsidian: (v: boolean) => void;
  setExportingStarter: (v: boolean) => void;
  setGithubStatus: (v: null | "loading" | "success" | "error") => void;
  setGithubRepoUrl: (v: string) => void;
  setCopiedLawIdx: (v: number | null) => void;
  setCopiedFileIndex: (v: number | null) => void;
  setCopiedCodegenIndex: (v: number | null) => void;
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
}

// Helper: create and click a download link
function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function useExportActions(deps: ExportDeps) {
  const depsRef = useRef(deps);
  depsRef.current = deps;

  // ── Copy constitution law to clipboard ──
  const copyLawToClipboard = useCallback((law: any, idx: number) => {
    const d = depsRef.current;
    const title = d.locale === "ar" ? (law.titleAr || law.titleEn || "") : (law.titleEn || law.titleAr || "");
    const body  = d.locale === "ar" ? (law.descriptionAr || law.descriptionEn || "") : (law.descriptionEn || law.descriptionAr || "");
    const relevance = d.locale === "ar" ? (law.relevanceAr || law.relevanceEn || "") : (law.relevanceEn || law.relevanceAr || "");
    const text = `## القانون ${idx + 1}: ${title}\n\n${body}\n\n> ${relevance}`;
    navigator.clipboard.writeText(text).then(() => {
      d.setCopiedLawIdx(idx);
      setTimeout(() => d.setCopiedLawIdx(null), 2000);
      d.addToast("success", d.locale === "ar" ? `✓ تم نسخ القانون ${idx + 1}` : `✓ Law ${idx + 1} copied`);
    }).catch(() => d.addToast("error", d.locale === "ar" ? "✕ فشل النسخ" : "✕ Copy failed"));
  }, []);

  // ── Export Constitution JSON Schema ──
  const exportConstitutionJson = useCallback(() => {
    const d = depsRef.current;
    if (!d.constitution) return;
    d.setExportingJson(true);
    try {
      const schema = {
        caeos_version: "1.5",
        generated_at: new Date().toISOString(),
        project: d.projectName || "Unnamed",
        hash: d.constitution.hash,
        laws: (d.constitution.laws || []).map((law: any, i: number) => ({
          index: i + 1,
          titleAr: law.titleAr || law.titleEn || "",
          titleEn: law.titleEn || law.titleAr || "",
          descriptionAr: law.descriptionAr || law.descriptionEn || "",
          descriptionEn: law.descriptionEn || law.descriptionAr || "",
          relevanceAr: law.relevanceAr || law.relevanceEn || "",
          relevanceEn: law.relevanceEn || law.relevanceAr || "",
          type: law.type || law.classification || ["architecture", "security", "quality", "governance"][i % 4],
        })),
      };
      triggerDownload(
        new Blob([JSON.stringify(schema, null, 2)], { type: "application/json;charset=utf-8" }),
        `CAEOS-Constitution-${(d.projectName || "project").replace(/\s+/g, "-")}.json`
      );
      d.addToast("success", d.locale === "ar" ? "✓ تم تصدير JSON Schema بنجاح" : "✓ JSON Schema exported");
    } catch {
      d.addToast("error", d.locale === "ar" ? "✕ فشل تصدير JSON" : "✕ JSON export failed");
    } finally { d.setExportingJson(false); }
  }, []);

  // ── Export Markdown (AI-generated) ──
  const exportMarkdown = useCallback(async () => {
    const d = depsRef.current;
    if (!d.constitution && !d.blueprint) return;
    d.setExportingMd(true);
    try {
      const res = await fetch("/api/ai/export-markdown", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: { projectName: d.projectName, rawIntent: d.getCompiledIntent() }, constitution: d.constitution, blueprint: d.blueprint, forecast: d.forecast, decisions: d.decisions }),
      });
      if (!res.ok) throw new Error("Markdown export failed");
      const text = await res.text();
      triggerDownload(
        new Blob([text], { type: "text/markdown;charset=utf-8" }),
        `CAEOS-${(d.projectName || "constitution").replace(/\s+/g, "-")}.md`
      );
      d.addToast("success", d.locale === "ar" ? "✓ تم تصدير Markdown بنجاح" : "✓ Markdown exported");
    } catch {
      d.addToast("error", d.locale === "ar" ? "✕ فشل تصدير Markdown" : "✕ Markdown export failed");
    } finally { d.setExportingMd(false); }
  }, []);

  // ── Export Obsidian/Notion Markdown ──
  const exportObsidian = useCallback(async () => {
    const d = depsRef.current;
    if (!d.constitution) return;
    d.setExportingObsidian(true);
    try {
      const res = await fetch("/api/export/obsidian", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ constitution: d.constitution, blueprint: d.blueprint, forecast: d.forecast, decisions: d.decisions, analysis: d.analysis, projectName: d.projectName, projectIntent: d.rawIntent, locale: d.locale }),
      });
      if (!res.ok) throw new Error("Obsidian export failed");
      const blob = await res.blob();
      triggerDownload(blob, `${(d.projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase()}-caeos.md`);
      d.addToast("success", d.locale === "ar" ? "✓ تم تصدير Obsidian/Notion" : "✓ Obsidian/Notion exported");
    } catch (e) {
      d.addToast("error", d.locale === "ar" ? "فشل التصدير" : "Obsidian export failed");
    } finally { d.setExportingObsidian(false); }
  }, []);

  // ── Export ZIP ──
  const exportProjectZip = useCallback(async () => {
    const d = depsRef.current;
    if (!d.blueprint || !d.constitution) return;
    d.setExportingZip(true);
    try {
      const res = await fetch("/api/export/zip", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectName: d.projectName, projectIntent: d.getCompiledIntent(), constitution: d.constitution, blueprint: d.blueprint, forecast: d.forecast, decisions: d.decisions }),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      triggerDownload(blob, `${(d.projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase()}-blueprint.zip`);
      d.addToast("success", d.locale === "ar" ? "تم تحميل الـ ZIP بنجاح ✓" : "ZIP downloaded successfully ✓");
    } catch (e) {
      d.addToast("error", d.locale === "ar" ? "فشل تصدير ZIP" : "ZIP export failed");
    } finally { d.setExportingZip(false); }
  }, []);

  // ── Export PDF (HTML print) ──
  const exportProjectPdf = useCallback(async () => {
    const d = depsRef.current;
    if (!d.blueprint || !d.constitution) return;
    d.setExportingPdf(true);
    try {
      const res = await fetch("/api/export/pdf", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectName: d.projectName, projectIntent: d.getCompiledIntent(), constitution: d.constitution, blueprint: d.blueprint, forecast: d.forecast, decisions: d.decisions }),
      });
      if (!res.ok) throw new Error("PDF export failed");
      const html = await res.text();
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      d.addToast("success", d.locale === "ar" ? "تم فتح التقرير في تبويب جديد ✓" : "Report opened in new tab ✓");
    } catch (e) {
      d.addToast("error", d.locale === "ar" ? "فشل تصدير PDF — تحقق من الاتصال" : "PDF export failed — check connection");
    } finally { d.setExportingPdf(false); }
  }, []);

  // ── Create GitHub Repository ──
  const createGithubRepo = useCallback(async () => {
    const d = depsRef.current;
    if (!d.blueprint || !d.constitution || !d.githubToken.trim() || !d.githubRepoName.trim()) return;
    d.setGithubStatus("loading");
    try {
      const res = await fetch("/api/github/create-repo", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: d.githubToken.trim(), repoName: d.githubRepoName.trim(), constitution: d.constitution, blueprint: d.blueprint, projectName: d.projectName, projectIntent: d.getCompiledIntent() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      localStorage.setItem("caeos_gh_token", d.githubToken.trim());
      d.setGithubRepoUrl(data.repoUrl);
      d.setGithubStatus("success");
      d.addToast("success", d.locale === "ar" ? "تم إنشاء الـ Repository بنجاح 🎉" : "GitHub repo created successfully 🎉");
    } catch (e: any) {
      d.setGithubStatus("error");
      d.addToast("error", d.locale === "ar" ? `فشل إنشاء الـ Repo: ${e?.message || "خطأ"}` : `Repo creation failed: ${e?.message || "Unknown error"}`);
    }
  }, []);

  // ── Export .cursorrules (Cursor AI) ──
  const exportCursorRules = useCallback(() => {
    const d = depsRef.current;
    if (!d.constitution) return;
    const laws = d.constitution.laws || [];
    const rulesText = laws.map((law: any, i: number) => {
      const title = law.titleEn || law.titleAr || `Law ${i + 1}`;
      const desc = law.descriptionEn || law.descriptionAr || "";
      const relevance = law.relevanceEn || law.relevanceAr || "";
      return `## Law ${i + 1}: ${title}\n${desc}\n> Rationale: ${relevance}`;
    }).join("\n\n");
    const content = `# CAEOS Constitutional Engineering Rules\n# Project: ${d.projectName || "CAEOS Project"}\n# Hash: ${d.constitution.hash}\n# Generated: ${new Date().toISOString()}\n\nYou are an AI coding assistant. The following CAEOS engineering constitution MUST be respected at all times.\n\n${rulesText}\n`;
    triggerDownload(new Blob([content], { type: "text/plain" }), ".cursorrules");
    d.addToast("success", d.locale === "ar" ? "✓ تم تصدير .cursorrules لـ Cursor AI" : "✓ .cursorrules exported for Cursor AI");
  }, []);

  // ── Export GitHub Copilot Instructions ──
  const exportCopilotInstructions = useCallback(() => {
    const d = depsRef.current;
    if (!d.constitution) return;
    const laws = d.constitution.laws || [];
    const lawsText = laws.map((law: any, i: number) => {
      const title = law.titleEn || law.titleAr || `Law ${i + 1}`;
      const desc = law.descriptionEn || law.descriptionAr || "";
      return `### ${i + 1}. ${title}\n${desc}`;
    }).join("\n\n");
    const content = `# CAEOS Engineering Constitution\n**Project:** ${d.projectName || "Software System"}\n**Constitutional Hash:** \`${d.constitution.hash}\`\n**Generated:** ${new Date().toISOString()}\n\n## Constitutional Laws\n\n${lawsText}\n\n## Instructions for Copilot\n- All suggested code must comply with the constitutional laws above\n- Prefer patterns consistent with the defined architecture\n- Never introduce dependencies that violate constitutional constraints\n`;
    triggerDownload(new Blob([content], { type: "text/plain" }), "copilot-instructions.md");
    d.addToast("success", d.locale === "ar" ? "✓ تم تصدير copilot-instructions.md" : "✓ copilot-instructions.md exported");
  }, []);

  // ── Export Starter Project ZIP ──
  const exportStarterZip = useCallback(async () => {
    const d = depsRef.current;
    if (!d.blueprint || !d.constitution) return;
    d.setExportingStarter(true);
    try {
      const res = await fetch("/api/export/starter", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint: d.blueprint, constitution: d.constitution, decisions: d.decisions, projectName: d.projectName, locale: d.locale }),
      });
      if (!res.ok) throw new Error("Starter export failed");
      const blob = await res.blob();
      triggerDownload(blob, `${(d.projectName || "caeos-starter").replace(/\s+/g, "-").toLowerCase()}-starter.zip`);
      d.addToast("success", d.locale === "ar" ? "✓ تم تصدير المشروع الجاهز" : "✓ Starter project exported");
    } catch {
      d.addToast("error", d.locale === "ar" ? "فشل تصدير المشروع الجاهز" : "Starter export failed");
    } finally { d.setExportingStarter(false); }
  }, []);

  return {
    copyLawToClipboard, exportConstitutionJson, exportMarkdown,
    exportObsidian, exportProjectZip, exportProjectPdf,
    createGithubRepo, exportCursorRules, exportCopilotInstructions,
    exportStarterZip,
  };
}
