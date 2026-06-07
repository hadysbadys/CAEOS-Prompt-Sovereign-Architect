import { useRef, useCallback } from "react";

export interface PipelineDeps {
  locale: "ar" | "en";
  rawIntent: string;
  projectName: string;
  systemType: string;
  answers: Record<string, string>;
  analysis: any;
  questions: any[];
  decisions: any[];
  constitution: any;
  blueprint: any;
  ratifierName: string;
  settings: any;
  abortControllerRef: React.MutableRefObject<AbortController | null>;
  // Setters
  setLoading: (v: boolean) => void;
  setLoadingText: (v: string) => void;
  setStreamingText: (v: string) => void;
  setCurrentStep: (v: number) => void;
  setAnalysis: (v: any) => void;
  setQuestions: (v: any[]) => void;
  setAnswers: (v: Record<string, string>) => void;
  setDecisions: (v: any[]) => void;
  setConstitution: (v: any) => void;
  setBlueprint: (v: any) => void;
  setForecast: (v: any) => void;
  setRatified: (v: boolean) => void;
  setAiMode: (fn: (prev: any) => any) => void;
  setComparison: (v: any) => void;
  setLoadingCompare: (v: boolean) => void;
  setCodegenResult: (v: any) => void;
  setShowCodegenModal: (v: boolean) => void;
  setLoadingCodegen: (v: boolean) => void;
  setCostEstimate: (v: any) => void;
  setLoadingCost: (v: boolean) => void;
  setTeamStructure: (v: any) => void;
  setLoadingTeam: (v: boolean) => void;
  setQuestionsVoiceSummaryAr: (v: string) => void;
  setQuestionsVoiceSummaryEn: (v: string) => void;
  setDecisionsVoiceSummaryAr: (v: string) => void;
  setDecisionsVoiceSummaryEn: (v: string) => void;
  setPreviousProjects: (fn: (prev: any[]) => any[]) => void;
  addToast: (type: "success" | "error" | "warn" | "info", msg: string) => void;
  getCompiledIntent: (custom?: string) => string;
  saveConstitutionVersion: (proj: any, constitutionData: any, ratifier: string) => Promise<void>;
}

// ── Safe JSON parse for streaming SSE ──────────────────────────────────────
function clientJsonParse(text: string): any {
  if (!text) return {};
  const cleaned = text
    .replace(/```json\s*/g, "").replace(/```\s*/g, "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim();
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return {};
  try { return JSON.parse(jsonMatch[0]); }
  catch {
    const partial = jsonMatch[0].replace(/,\s*$/, "");
    try { return JSON.parse(partial + "}"); } catch { return {}; }
  }
}

export function usePipelineActions(deps: PipelineDeps) {
  const depsRef = useRef(deps);
  depsRef.current = deps;

  // Internal ref to avoid circular deps between fetchCostEstimate/fetchTeamStructure
  // and ratifyAndBuildBlueprint (which calls them)
  const selfRef = useRef({
    fetchCostEstimate: async (_bData?: any) => {},
    fetchTeamStructure: async (_bData?: any) => {},
  });

  // ── Stream AI call with retry/backoff ──
  const streamAICall = useCallback(async (
    endpoint: string,
    body: any,
    onToken: (accumulated: string) => void,
    maxRetries: number = 3
  ): Promise<any> => {
    const { abortControllerRef } = depsRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let lastError: any;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "text/event-stream" },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        if (!res.body) return res.json();
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let fullText = "";
        let buf = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() || "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const d = line.slice(6).trim();
            if (d === "[DONE]") return clientJsonParse(fullText);
            try {
              const { token } = JSON.parse(d);
              if (token) { fullText += token; onToken(fullText); }
            } catch {}
          }
        }
        return clientJsonParse(fullText);
      } catch (err) {
        lastError = err;
        if (attempt < maxRetries - 1) {
          const delay = 1000 * Math.pow(2, attempt);
          console.warn(`[CAEOS] attempt ${attempt + 1} failed — retry in ${delay}ms`, err);
          await new Promise(r => setTimeout(r, delay));
        }
      }
    }
    console.error(`[CAEOS] exhausted ${maxRetries} retries:`, lastError);
    throw lastError;
  }, []);

  // ── Cancel in-flight stream ──
  const cancelAIStream = useCallback(() => {
    const { abortControllerRef, setLoading, setStreamingText, setLoadingText, addToast, locale } = depsRef.current;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    setStreamingText("");
    setLoadingText("");
    addToast("warn", locale === "ar" ? "⚠ تم إلغاء طلب الذكاء الاصطناعي" : "⚠ AI request cancelled");
  }, []);

  // ── Helper: detect backup/simulation mode ──
  const checkBackupStatus = useCallback((data: any) => {
    if (data?.isBackupMode) {
      depsRef.current.setAiMode(prev => ({ ...prev, isBackupActive: true }));
    }
  }, []);

  // ── Stage 1: Intent Analysis + Interrogation ──
  const executeIntentAnalysis = useCallback(async (selectedIntent: string) => {
    const d = depsRef.current;
    d.setLoading(true);
    d.setStreamingText("");
    d.setLoadingText(d.locale === "ar"
      ? "جاري استخراج النوايا والقيود المعمارية عبر الذكاء الاصطناعي السيادي..."
      : "Extracting strategic intent and structural laws via sovereign AI...");
    try {
      const data = await streamAICall("/api/ai/analyze", { intent: selectedIntent }, (acc) => d.setStreamingText(acc));
      checkBackupStatus(data);
      d.setAnalysis(data);
      d.setStreamingText("");

      d.setLoadingText(d.locale === "ar"
        ? "جاري هيكلة شجرة الاستجواب العميق للأسئلة المصيرية..."
        : "Structuring dynamic decision branches for interrogation...");
      const qData = await streamAICall("/api/ai/interrogate", { intent: selectedIntent, analysis: data }, (acc) => d.setStreamingText(acc));
      checkBackupStatus(qData);
      d.setQuestions(qData.questions || []);
      d.setQuestionsVoiceSummaryAr(qData.voiceSummaryAr || "");
      d.setQuestionsVoiceSummaryEn(qData.voiceSummaryEn || "");

      const defaults: Record<string, string> = {};
      (qData.questions || []).forEach((q: any) => {
        if (q.options?.length > 0) defaults[q.id] = q.options[0].value;
      });
      d.setAnswers(defaults);
      d.setCurrentStep(1);
    } catch (e) {
      console.error(e);
    } finally {
      d.setStreamingText("");
      d.setLoading(false);
    }
  }, [streamAICall, checkBackupStatus]);

  // ── Stage 2: Decision Matrix ──
  const executeDecisionMatrix = useCallback(async () => {
    const d = depsRef.current;
    d.setLoading(true);
    d.setStreamingText("");
    d.setLoadingText(d.locale === "ar"
      ? "جاري عقد مجلس القرارات الهندسية والمقارنة بالأوزان والمخاطر..."
      : "Synthesizing comparative tradeoffs and engineering node balances...");
    try {
      const data = await streamAICall(
        "/api/ai/decision",
        { intent: d.getCompiledIntent(), answers: d.answers, analysis: d.analysis, questions: d.questions },
        (acc) => d.setStreamingText(acc)
      );
      checkBackupStatus(data);
      d.setDecisions(data.recommendations || []);
      d.setDecisionsVoiceSummaryAr(data.voiceSummaryAr || "");
      d.setDecisionsVoiceSummaryEn(data.voiceSummaryEn || "");
      d.setCurrentStep(2);
      d.addToast("success", d.locale === "ar" ? "✓ مجلس القرارات اكتمل — التوصيات جاهزة" : "✓ Decision council complete — recommendations ready");
    } catch (e) {
      console.error(e);
      d.addToast("error", d.locale === "ar" ? "فشل مجلس القرارات — تحقق من الاتصال" : "Decision matrix failed — check connection");
    } finally {
      d.setStreamingText("");
      d.setLoading(false);
    }
  }, [streamAICall, checkBackupStatus]);

  // ── Stage 3: Constitution ──
  const generateConstitution = useCallback(async () => {
    const d = depsRef.current;
    d.setLoading(true);
    d.setStreamingText("");
    d.setLoadingText(d.locale === "ar"
      ? "جاري صياغة مذكرات الدستور الهندسي الأربعة الصارمة..."
      : "Drafting the 4 core monumental pillars of your system engineering constitution...");
    try {
      const data = await streamAICall(
        "/api/ai/constitution",
        { intent: d.getCompiledIntent(), decisions: d.decisions, answers: d.answers, analysis: d.analysis, questions: d.questions },
        (acc) => d.setStreamingText(acc)
      );
      checkBackupStatus(data);
      d.setConstitution(data);
      d.setCurrentStep(3);
      fetchAIComparison(data);
      d.addToast("success", d.locale === "ar" ? "✓ الدستور الهندسي اكتمل — 4 قوانين صارمة" : "✓ Engineering constitution complete — 4 laws sealed");
    } catch (e) {
      console.error(e);
      d.addToast("error", d.locale === "ar" ? "فشل توليد الدستور — تحقق من الاتصال" : "Constitution generation failed — check connection");
    } finally {
      d.setStreamingText("");
      d.setLoading(false);
    }
  }, [streamAICall, checkBackupStatus]);

  // ── AI Comparison (triggered after constitution) ──
  const fetchAIComparison = useCallback(async (activeConstitution?: any) => {
    const d = depsRef.current;
    d.setLoadingCompare(true);
    try {
      const res = await fetch("/api/ai/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent: d.getCompiledIntent(), systemType: d.systemType, decisions: d.decisions,
          constitution: activeConstitution || d.constitution, answers: d.answers,
          questions: d.questions, analysis: d.analysis,
        }),
      });
      const data = await res.json();
      checkBackupStatus(data);
      d.setComparison(data);
    } catch (e) { console.error("AI Compare error:", e); }
    finally { d.setLoadingCompare(false); }
  }, [checkBackupStatus]);

  // ── Stage 4+5: Blueprint + Forecast + DB save ──
  const ratifyAndBuildBlueprint = useCallback(async () => {
    const d = depsRef.current;
    const authorSign = d.ratifierName.trim() || d.settings.architectSignature || "م. سليمان بن صقر";
    d.setLoading(true);
    d.setStreamingText("");
    d.setLoadingText(d.locale === "ar"
      ? "جاري ختم وتعميد القوانين، وتوليد معمارية الملفات والتعليمات البرمجية الحية..."
      : "Stamping constitutional seal and generating immutable safety file structures...");
    try {
      d.setRatified(true);

      const bData = await streamAICall(
        "/api/ai/blueprint",
        { intent: d.getCompiledIntent(), decisions: d.decisions, constitution: d.constitution },
        (acc) => d.setStreamingText(acc)
      );
      checkBackupStatus(bData);
      d.setBlueprint(bData);
      d.setStreamingText("");

      d.setLoadingText(d.locale === "ar"
        ? "جاري حساب معاملات الأمان والديون التقنية واستقرار الـAgents..."
        : "Forecasting architectural health score and security integrity vectors...");
      const fData = await streamAICall(
        "/api/ai/forecast",
        { intent: d.getCompiledIntent(), decisions: d.decisions, blueprint: bData },
        (acc) => d.setStreamingText(acc)
      );
      checkBackupStatus(fData);
      d.setForecast(fData);

      // Fire-and-forget: cost + team (use internal refs to avoid circular deps)
      selfRef.current.fetchCostEstimate(bData).catch(() => {});
      selfRef.current.fetchTeamStructure(bData).catch(() => {});

      // Save to PostgreSQL + localStorage
      const projName = d.projectName || (d.locale === "ar" ? "نظام مجمع سيادي" : "Sovereign Conformed System");
      const newProj: any = {
        id: "CAEOS-" + Math.floor(Math.random() * 900000 + 100000),
        name: projName, type: d.systemType,
        timestamp: new Date().toLocaleString(d.locale === "ar" ? "ar-EG" : "en-US"),
        intent: d.getCompiledIntent(),
        analysis: d.analysis || bData, questions: d.questions, answers: d.answers,
        decisions: d.decisions,
        constitution: d.constitution || { laws: [], hash: "CAEOS-9FA04B2" },
        blueprint: bData, forecast: fData,
      };

      try {
        const dbRes = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: projName, intent: d.getCompiledIntent(), systemType: d.systemType, locale: d.locale }),
        });
        if (dbRes.ok) {
          const { project } = await dbRes.json();
          newProj.dbId = project.id;
          if (d.constitution) {
            fetch(`/api/projects/${project.id}/constitution`, {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ laws: d.constitution.laws, hash: d.constitution.hash, voiceSummaryAr: d.constitution.voiceSummaryAr, voiceSummaryEn: d.constitution.voiceSummaryEn }),
            }).catch(() => {});
            d.saveConstitutionVersion({ dbId: project.id }, d.constitution, d.ratifierName).catch(() => {});
          }
          fetch(`/api/projects/${project.id}/blueprint`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ folders: bData.folders, files: bData.files, diagramAscii: bData.architectureDiagramAscii, explanationAr: bData.architectureExplanationAr, explanationEn: bData.architectureExplanationEn }),
          }).catch(() => {});
          d.addToast("success", d.locale === "ar" ? `✓ تم حفظ "${projName}" في قاعدة البيانات` : `✓ "${projName}" saved to database`);
        }
      } catch (_dbErr) {/* non-fatal */}

      d.setPreviousProjects(prev => [newProj, ...prev]);
      localStorage.setItem("caeos_projects_registry", JSON.stringify([newProj]));
      d.setCurrentStep(4);
      d.addToast("success", d.locale === "ar" ? "🎉 خط الأنابيب اكتمل — Blueprint + Forecast جاهزَين" : "🎉 Pipeline complete — Blueprint + Forecast ready");
    } catch (e) {
      console.error(e);
      d.addToast("error", d.locale === "ar" ? "فشل توليد الـ Blueprint — تحقق من الاتصال" : "Blueprint generation failed — check connection");
    } finally {
      d.setStreamingText("");
      d.setLoading(false);
    }
  }, [streamAICall, checkBackupStatus]);

  // ── AI Code Generator ──
  const generateCode = useCallback(async () => {
    const d = depsRef.current;
    if (!d.blueprint || !d.constitution) return;
    d.setLoadingCodegen(true);
    d.setCodegenResult(null);
    try {
      const res = await fetch("/api/ai/codegen", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint: d.blueprint, constitution: d.constitution, decisions: d.decisions, intent: d.getCompiledIntent() }),
      });
      const data = await res.json();
      checkBackupStatus(data);
      d.setCodegenResult(data);
      d.setShowCodegenModal(true);
    } catch (e) { console.error("Code gen error:", e); }
    finally { d.setLoadingCodegen(false); }
  }, [checkBackupStatus]);

  // ── AI Cost Estimator ──
  const fetchCostEstimate = useCallback(async (bData?: any) => {
    const d = depsRef.current;
    d.setLoadingCost(true);
    try {
      const res = await fetch("/api/ai/cost-estimate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint: bData || d.blueprint, decisions: d.decisions, systemType: d.systemType, intent: d.getCompiledIntent() }),
      });
      const data = await res.json();
      checkBackupStatus(data);
      d.setCostEstimate(data);
    } catch (e) { console.error("Cost estimate error:", e); }
    finally { d.setLoadingCost(false); }
  }, [checkBackupStatus]);

  // ── AI Team Structure ──
  const fetchTeamStructure = useCallback(async (bData?: any) => {
    const d = depsRef.current;
    const bp = bData || d.blueprint;
    if (!bp) return;
    d.setLoadingTeam(true);
    try {
      const res = await fetch("/api/ai/team-structure", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint: bp, decisions: d.decisions, constitution: d.constitution, intent: d.getCompiledIntent(), systemType: d.systemType }),
      });
      const data = await res.json();
      if (data.roles) d.setTeamStructure(data);
    } catch { /* non-fatal */ }
    finally { d.setLoadingTeam(false); }
  }, []);

  // Update self-refs so ratifyAndBuildBlueprint can call them (resolves circular dep)
  selfRef.current.fetchCostEstimate = fetchCostEstimate;
  selfRef.current.fetchTeamStructure = fetchTeamStructure;

  // ── Sprint Roadmap ──
  const generateRoadmap = useCallback(async (
    setLoadingRoadmap: (v: boolean) => void,
    setRoadmap: (v: any) => void,
    setShowRoadmapSection: (v: boolean) => void
  ) => {
    const d = depsRef.current;
    if (!d.blueprint || !d.constitution) return;
    setLoadingRoadmap(true);
    setShowRoadmapSection(true);
    try {
      const res = await fetch("/api/ai/roadmap", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint: d.blueprint, constitution: d.constitution, decisions: d.decisions, intent: d.rawIntent, systemType: d.systemType, locale: d.locale }),
      });
      if (!res.ok) throw new Error("Roadmap generation failed");
      const data = await res.json();
      setRoadmap(data);
      d.addToast("success", d.locale === "ar" ? "✓ خريطة الطريق جاهزة" : "✓ Sprint roadmap generated");
    } catch (e) {
      d.addToast("error", d.locale === "ar" ? "فشل إنشاء خريطة الطريق" : "Roadmap generation failed");
    } finally { setLoadingRoadmap(false); }
  }, []);

  // ── Blueprint Validation ──
  const validateBlueprint = useCallback(async (
    setLoadingValidation: (v: boolean) => void,
    setBlueprintValidation: (v: any) => void,
    setShowValidationSection: (v: boolean) => void
  ) => {
    const d = depsRef.current;
    if (!d.blueprint || !d.constitution) return;
    setLoadingValidation(true);
    setShowValidationSection(true);
    try {
      const res = await fetch("/api/ai/validate-blueprint", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint: d.blueprint, constitution: d.constitution, locale: d.locale }),
      });
      if (!res.ok) throw new Error("Validation failed");
      const data = await res.json();
      setBlueprintValidation(data);
      d.addToast("success", d.locale === "ar" ? `✓ نقاط التوافق: ${data.overallScore}/100` : `✓ Compliance score: ${data.overallScore}/100`);
    } catch (e) {
      d.addToast("error", d.locale === "ar" ? "فشل التحقق من التوافق" : "Blueprint validation failed");
    } finally { setLoadingValidation(false); }
  }, []);

  // ── Red Team Audit Message ──
  const sendAuditMessage = useCallback(async (
    chatMessage: string,
    setChatMessage: (v: string) => void,
    setChatLog: (fn: (prev: any[]) => any[]) => void,
    setAuditing: (v: boolean) => void
  ) => {
    const d = depsRef.current;
    if (!chatMessage.trim()) return;
    const msg = chatMessage;
    setChatMessage("");
    setChatLog(prev => [...prev, { sender: "user", text: msg, time: new Date().toLocaleTimeString() }]);
    setAuditing(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatHistory: [], message: msg, constitution: d.constitution || {} }),
      });
      const data = await res.json();
      checkBackupStatus(data);
      setChatLog(prev => [...prev, { sender: "authority", text: data.text, time: new Date().toLocaleTimeString() }]);
    } catch (e) {
      setChatLog(prev => [...prev, { sender: "authority", text: "Verification connection timing out; security bypass detected.", time: new Date().toLocaleTimeString() }]);
    } finally { setAuditing(false); }
  }, [checkBackupStatus]);

  return {
    streamAICall, cancelAIStream, checkBackupStatus,
    executeIntentAnalysis, executeDecisionMatrix,
    generateConstitution, fetchAIComparison,
    ratifyAndBuildBlueprint,
    generateCode, fetchCostEstimate, fetchTeamStructure,
    generateRoadmap, validateBlueprint, sendAuditMessage,
  };
}
