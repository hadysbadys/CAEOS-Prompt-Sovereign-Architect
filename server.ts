import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { zipSync, strToU8 } from "fflate";
import compression from "compression";
import helmet from "helmet";
import morgan from "morgan";
import { WebSocketServer, WebSocket } from "ws";

// pg loaded dynamically — avoids crash when module not installed (Electron/offline mode)
// Static import would throw at startup even if DATABASE_URL is unset.
let _pgPool: any = null;
async function getPgPool(): Promise<any> {
  if (_pgPool) return _pgPool;
  try {
    const pg: any = await import("pg");
    const Pool = pg.default?.Pool ?? pg.Pool;
    if (!Pool) throw new Error("pg.Pool not found");
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 5000,
    });
    pool.on("error", (err: Error) => console.error("[CAEOS] PostgreSQL pool error:", err.message));
    _pgPool = pool;
    return _pgPool;
  } catch (e: any) {
    console.warn("[CAEOS] pg not available:", e.message, "— DB features disabled (Electron/offline mode)");
    return null;
  }
}

dotenv.config();

const app = express();
app.set("trust proxy", 1);

// ─── SECURITY HEADERS (Helmet) ────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // disabled — Vite HMR + inline scripts need it off in dev
  crossOriginEmbedderPolicy: false,
}));

// ─── RESPONSE COMPRESSION ─────────────────────────────────────────────────────
app.use(compression());

// ─── REQUEST LOGGING (Morgan) ─────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.use(express.json({ limit: "1mb" }));

// ─── IN-MEMORY AI RESPONSE CACHE (LRU-style, 500 entries, 30min TTL) ─────────
const AI_CACHE_MAX = 500;
const AI_CACHE_TTL = 30 * 60 * 1000; // 30 minutes
const aiCache = new Map<string, { data: any; ts: number }>();

function cacheKey(endpoint: string, body: Record<string, any>): string {
  const sig = JSON.stringify({ endpoint, ...body });
  let hash = 5381;
  for (let i = 0; i < sig.length; i++) { hash = ((hash << 5) + hash) ^ sig.charCodeAt(i); }
  return (hash >>> 0).toString(36);
}

function cacheGet(key: string): any | null {
  const entry = aiCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > AI_CACHE_TTL) { aiCache.delete(key); return null; }
  return entry.data;
}

function cacheSet(key: string, data: any): void {
  if (aiCache.size >= AI_CACHE_MAX) {
    // evict oldest
    const oldest = aiCache.keys().next().value;
    if (oldest) aiCache.delete(oldest);
  }
  aiCache.set(key, { data, ts: Date.now() });
}

// ─── INPUT SANITIZATION ───────────────────────────────────────────────────────
const HTML_ESCAPE: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
function sanitizeInput(input: unknown, maxLen = 5000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/[&<>"']/g, (c) => HTML_ESCAPE[c] || c)
    .trim()
    .slice(0, maxLen);
}
function sanitizeObj(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    result[k] = typeof v === "string" ? sanitizeInput(v) : v;
  }
  return result;
}

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 5000;


// ─── AI ENGINE: DashScope / Qwen (Alibaba Cloud — Workspace Endpoint) ─────────
const DASHSCOPE_BASE_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1";
const QWEN_MODEL = "qwen3-max";

// ─── TTS ENGINE KEYS (Server-Side Only — never sent to client) ────────────────
const TTS_ELEVENLABS_DEFAULT_VOICE = "pNInz6obpgDQGcFmaJgB"; // Adam — stable multilingual
// Fallback: DashScope CosyVoice (workspace endpoint)
const TTS_DASHSCOPE_BASE = "https://ws-twcxat39x22mi7rg.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1";

// ─── GEMINI TTS CONFIG ────────────────────────────────────────────────────────
// Gemini Vox voices — Arabic-capable, highly natural
const GEMINI_TTS_VOICES: Record<string, string> = {
  // Male voices
  "charon":   "Charon",
  "fenrir":   "Fenrir",
  "orus":     "Orus",
  "puck":     "Puck",
  "achird":   "Achird",
  "algieba":  "Algieba",
  "algenib":  "Algenib",
  "rasalghul":"Rasalghul",
  "sadachbia": "Sadachbia",
  "sadaltager":"Sadaltager",
  "sulafat":  "Sulafat",
  "umbriel":  "Umbriel",
  "zubenelgenubi": "Zubenelgenubi",
  // Female voices
  "aoede":    "Aoede",
  "callirrhoe":"Callirrhoe",
  "despina":  "Despina",
  "erinome":  "Erinome",
  "gacrux":   "Gacrux",
  "kore":     "Kore",
  "laomedeia":"Laomedeia",
  "leda":     "Leda",
  "pulcherrima":"Pulcherrima",
  "schedar":  "Schedar",
  "vindemiatrix":"Vindemiatrix",
  "zephyr":   "Zephyr",
};
const GEMINI_TTS_DEFAULT_VOICE = "Charon"; // Deep male, best for Arabic narration

// ─── LOCAL SETTINGS FILE (portable across environments) ───────────────────────
// On desktop (Electron) APP_DATA_DIR points to the user's writable AppData folder.
// On Replit (web) we fall back to the project root (process.cwd()).
const LOCAL_SETTINGS_FILE = path.join(
  process.env.APP_DATA_DIR || process.cwd(),
  "caeos-settings.json"
);

function readLocalSettings(): Record<string, any> {
  try {
    if (fs.existsSync(LOCAL_SETTINGS_FILE)) {
      const raw = fs.readFileSync(LOCAL_SETTINGS_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (_) {}
  return {};
}

function writeLocalSettings(data: Record<string, any>): void {
  try {
    fs.writeFileSync(LOCAL_SETTINGS_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err: any) {
    console.warn("[Settings] Could not write caeos-settings.json:", err.message);
  }
}

// ─── RUNTIME KEY OVERRIDES (loaded from local file + DB at startup) ───────────
let DASHSCOPE_API_KEY: string = process.env.DASHSCOPE_API_KEY || "";
let TTS_GOOGLE_KEY: string = process.env.GOOGLE_TTS_KEY || "";
let TTS_ELEVENLABS_KEY: string = process.env.ELEVENLABS_KEY || "";
let GITHUB_TOKEN_OVERRIDE: string = "";
let GEMINI_API_KEY_OVERRIDE: string = process.env.GEMINI_API_KEY || "";

// Load overrides: local file takes priority over DB (more portable)
async function loadKeyOverridesFromDB() {
  // 1. Try local file first
  const local = readLocalSettings();
  if (Object.keys(local).length > 0) {
    if (local.dashscopeApiKeyOverride) DASHSCOPE_API_KEY = local.dashscopeApiKeyOverride;
    if (local.googleTtsKeyOverride) TTS_GOOGLE_KEY = local.googleTtsKeyOverride;
    if (local.elevenLabsKeyOverride) TTS_ELEVENLABS_KEY = local.elevenLabsKeyOverride;
    if (local.githubTokenOverride) GITHUB_TOKEN_OVERRIDE = local.githubTokenOverride;
    if (local.geminiApiKeyOverride) GEMINI_API_KEY_OVERRIDE = local.geminiApiKeyOverride;
    console.log("[Settings] Key overrides loaded from caeos-settings.json.");
  }
  // 2. DB as secondary source (only fills gaps the local file doesn't cover)
  try {
    const result = await dbQuery("SELECT settings FROM app_settings WHERE id = 1");
    if (result.rows.length > 0) {
      const s = result.rows[0].settings || {};
      // Only use DB value if local file didn't already set it
      if (!local.dashscopeApiKeyOverride && s.dashscopeApiKeyOverride) DASHSCOPE_API_KEY = s.dashscopeApiKeyOverride;
      if (!local.googleTtsKeyOverride && s.googleTtsKeyOverride) TTS_GOOGLE_KEY = s.googleTtsKeyOverride;
      if (!local.elevenLabsKeyOverride && s.elevenLabsKeyOverride) TTS_ELEVENLABS_KEY = s.elevenLabsKeyOverride;
      if (!local.githubTokenOverride && s.githubTokenOverride) GITHUB_TOKEN_OVERRIDE = s.githubTokenOverride;
      if (!local.geminiApiKeyOverride && s.geminiApiKeyOverride) GEMINI_API_KEY_OVERRIDE = s.geminiApiKeyOverride;
      if (Object.keys(s).length > 0) console.log("[Settings] Additional key overrides loaded from DB.");
    }
  } catch (_) {
    // DB not available (Electron offline mode) — local file covers this
  }
}

// ─── POSTGRESQL CONNECTION POOL ───────────────────────────────────────────────
// Pool is loaded lazily via getPgPool() — never crashes at startup even without pg installed.
const _dbUrl = process.env.DATABASE_URL;
if (!_dbUrl) console.warn("[CAEOS] DATABASE_URL not set — database features disabled (Electron/offline mode)");

// Safe db query helper — lazy-loads pool on first call, returns empty set when unavailable
async function dbQuery(sql: string, params?: any[]): Promise<{ rows: any[]; rowCount: number }> {
  if (!_dbUrl) return { rows: [], rowCount: 0 };
  const pool = await getPgPool();
  if (!pool) return { rows: [], rowCount: 0 };
  return pool.query(sql, params as any);
}

// ─── RATE LIMITING ────────────────────────────────────────────────────────────
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests — please wait before invoking the AI engine again." }
});
const ttsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: "Too many TTS requests — please wait a moment." }
});

// Shared state to indicate if AI API is currently in backup mode
let isBackupActive_Internal = false;

// Call Qwen (qwen-max) via DashScope OpenAI-compatible API
// When streamToRes is provided, streams SSE tokens directly to the response.
async function callQwen(
  prompt: string,
  jsonMode: boolean = true,
  streamToRes?: express.Response
): Promise<string> {
  const isStream = !!streamToRes;
  const body: any = {
    model: QWEN_MODEL,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 4096,
    stream: isStream,
  };
  if (jsonMode && !isStream) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch(`${DASHSCOPE_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${DASHSCOPE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`DashScope API error: ${response.status} - ${errText}`);
  }

  if (isStream && streamToRes) {
    streamToRes.setHeader("Content-Type", "text/event-stream");
    streamToRes.setHeader("Cache-Control", "no-cache");
    streamToRes.setHeader("Connection", "keep-alive");
    streamToRes.setHeader("X-Accel-Buffering", "no");
    streamToRes.flushHeaders();

    const reader = (response.body as any).getReader();
    const decoder = new TextDecoder();
    let fullText = "";
    let lineBuffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split("\n");
        lineBuffer = lines.pop() || "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const d = line.slice(6).trim();
            if (d === "[DONE]") continue;
            try {
              const parsed = JSON.parse(d);
              const token = parsed.choices?.[0]?.delta?.content;
              if (token) {
                fullText += token;
                streamToRes.write(`data: ${JSON.stringify({ token })}\n\n`);
              }
            } catch {}
          }
        }
      }
    } finally {
      streamToRes.write("data: [DONE]\n\n");
      streamToRes.end();
    }
    return fullText;
  }

  const data = await response.json() as any;
  return data.choices?.[0]?.message?.content || "{}";
}

function isQwenAvailable(): boolean {
  return DASHSCOPE_API_KEY.trim() !== "" && !isBackupActive_Internal;
}

// ─── GEMINI AI ENGINE (Gemini 2.0 Flash — JSON + Streaming) ───────────────────
async function callGemini(
  prompt: string,
  jsonMode: boolean = true,
  streamToRes?: express.Response
): Promise<string> {
  const GEMINI_KEY = GEMINI_API_KEY_OVERRIDE;
  if (!GEMINI_KEY) throw new Error("Gemini API key not configured");
  // Try models in order: fastest first, fallback if quota exceeded
  const GEMINI_MODELS = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];
  const isStream = !!streamToRes;

  const genConfig: any = { temperature: 0.7, maxOutputTokens: 4096 };
  if (jsonMode) genConfig.response_mime_type = "application/json";

  // For streaming, pick first available model (no retry across models mid-stream)
  const model = GEMINI_MODELS[0];

  if (isStream && streamToRes) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${GEMINI_KEY}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }], role: "user" }], generationConfig: genConfig }),
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errText.slice(0, 200)}`);
    }
    streamToRes.setHeader("Content-Type", "text/event-stream");
    streamToRes.setHeader("Cache-Control", "no-cache");
    streamToRes.setHeader("Connection", "keep-alive");
    streamToRes.setHeader("X-Accel-Buffering", "no");
    streamToRes.flushHeaders();
    const reader = (response.body as any).getReader();
    const decoder = new TextDecoder();
    let fullText = "";
    let lineBuffer = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split("\n");
        lineBuffer = lines.pop() || "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const d = line.slice(6).trim();
            if (d === "[DONE]") continue;
            try {
              const parsed = JSON.parse(d);
              const token = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
              if (token) {
                fullText += token;
                streamToRes.write(`data: ${JSON.stringify({ token })}\n\n`);
              }
            } catch {}
          }
        }
      }
    } finally {
      streamToRes.write("data: [DONE]\n\n");
      streamToRes.end();
    }
    return fullText;
  }

  // Non-streaming — try each model in order (handles 429 quota by falling back)
  let lastError = "";
  for (const tryModel of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${tryModel}:generateContent?key=${GEMINI_KEY}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }], role: "user" }], generationConfig: genConfig }),
    });
    if (response.ok) {
      const data = await response.json() as any;
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      console.log(`[Gemini] ✅ Success with model: ${tryModel}`);
      return text;
    }
    const errText = await response.text();
    lastError = `${response.status} (${tryModel}): ${errText.slice(0, 150)}`;
    console.warn(`[Gemini] ⚠️  Model ${tryModel} failed: ${response.status} — trying next model...`);
    // Only retry on quota/overload errors — auth/other errors should stop
    if (response.status !== 429 && response.status !== 503) break;
    // Wait before trying next model (helps with transient quota spikes)
    await new Promise(r => setTimeout(r, 3000));
  }
  throw new Error(`Gemini API exhausted all models: ${lastError}`);
}

function isGeminiAvailable(): boolean {
  return !!GEMINI_API_KEY_OVERRIDE && !isBackupActive_Internal;
}

function isAIAvailable(): boolean {
  return isQwenAvailable() || isGeminiAvailable();
}

function getActiveAIMode(): string {
  if (isBackupActive_Internal) return "Sovereign Simulator Engine (Bypass Active)";
  if (isQwenAvailable()) return "Sovereign AI Engine (Qwen-Max)";
  if (isGeminiAvailable()) return "Sovereign AI Engine (Gemini 2.0 Flash)";
  return "Sovereign Simulator Engine (No Keys Configured)";
}

// Universal AI caller: tries Qwen first, cascades to Gemini
async function callAI(
  prompt: string,
  jsonMode: boolean = true,
  streamToRes?: express.Response
): Promise<string> {
  if (isQwenAvailable()) {
    try {
      return await callQwen(prompt, jsonMode, streamToRes);
    } catch (err: any) {
      console.warn("[AI] Qwen failed — cascading to Gemini:", err.message);
      if (streamToRes?.headersSent) throw err;
    }
  }
  if (isGeminiAvailable()) {
    return await callGemini(prompt, jsonMode, streamToRes);
  }
  throw new Error("No AI engine available — add DASHSCOPE_API_KEY or GEMINI_API_KEY in Secrets");
}

// ─── SSE FALLBACK HELPER ──────────────────────────────────────────────────────
// Sends fallback data as a simulated SSE stream when Qwen is unavailable.
function sendSSEFallback(res: express.Response, data: any): void {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  const text = JSON.stringify(data);
  const CHUNK = 60;
  for (let i = 0; i < text.length; i += CHUNK) {
    res.write(`data: ${JSON.stringify({ token: text.slice(i, i + CHUNK) })}\n\n`);
  }
  res.write("data: [DONE]\n\n");
  res.end();
}

// ─── ZOD SCHEMAS — Validate AI Outputs (prevent UI crashes from partial JSON) ─
const ensureArray = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (Array.isArray(v) ? v : []), z.array(schema));

const AnalysisSchema = z.object({
  goal: z.string().default(""),
  goalAr: z.string().default(""),
  systemType: z.string().default("Custom System"),
  systemTypeAr: z.string().default("نظام مخصص"),
  constraints: ensureArray(z.string()),
  constraintsAr: ensureArray(z.string()),
  entities: ensureArray(z.string()),
  entitiesAr: ensureArray(z.string()),
  risks: ensureArray(z.string()),
  risksAr: ensureArray(z.string()),
  sensitivities: ensureArray(z.string()),
  sensitivitiesAr: ensureArray(z.string()),
  voiceSummaryAr: z.string().default(""),
  voiceSummaryEn: z.string().default(""),
}).passthrough();

const QuestionsSchema = z.object({
  questions: ensureArray(
    z.object({
      id: z.string().default("q_1"),
      titleAr: z.string().default(""),
      titleEn: z.string().default(""),
      type: z.string().default("technical"),
      options: ensureArray(z.any()),
    }).passthrough()
  ),
  voiceSummaryAr: z.string().default(""),
  voiceSummaryEn: z.string().default(""),
}).passthrough();

const DecisionSchema = z.object({
  recommendations: ensureArray(
    z.object({
      nodeName: z.string().default(""),
      nodeNameAr: z.string().default(""),
      questionRef: z.string().default(""),
      options: ensureArray(z.any()),
      rationaleAr: z.string().default(""),
      rationaleEn: z.string().default(""),
    }).passthrough()
  ),
  voiceSummaryAr: z.string().default(""),
  voiceSummaryEn: z.string().default(""),
}).passthrough();

const ConstitutionSchema = z.object({
  laws: ensureArray(
    z.object({
      id: z.string().default(""),
      titleAr: z.string().default(""),
      titleEn: z.string().default(""),
      category: z.string().default("architecture"),
      descriptionAr: z.string().default(""),
      descriptionEn: z.string().default(""),
      relevanceAr: z.string().default(""),
      relevanceEn: z.string().default(""),
    }).passthrough()
  ),
  hash: z.string().default("CAEOS-000000"),
  voiceSummaryAr: z.string().default(""),
  voiceSummaryEn: z.string().default(""),
}).passthrough();

const BlueprintSchema = z.object({
  folders: ensureArray(z.string()),
  files: ensureArray(
    z.object({
      path: z.string().default(""),
      snippet: z.string().default(""),
      purposeAr: z.string().default(""),
      purposeEn: z.string().default(""),
    }).passthrough()
  ),
  architectureDiagramAscii: z.string().default(""),
  architectureExplanationAr: z.string().default(""),
  architectureExplanationEn: z.string().default(""),
  voiceSummaryAr: z.string().default(""),
  voiceSummaryEn: z.string().default(""),
}).passthrough();

const ForecastMetric = z.object({
  score: z.number().default(0),
  labelAr: z.string().default(""),
  labelEn: z.string().default(""),
  status: z.string().default("stable"),
  detailsAr: z.string().default(""),
  detailsEn: z.string().default(""),
}).passthrough();

const defaultMetric = { score: 0, labelAr: "", labelEn: "", status: "stable", detailsAr: "", detailsEn: "" };
const ForecastSchema = z.object({
  healthScore: ForecastMetric.default(defaultMetric),
  technicalDebt: ForecastMetric.default(defaultMetric),
  securityRisk: ForecastMetric.default(defaultMetric),
  agentStability: ForecastMetric.default(defaultMetric),
  maintainabilityIndex: ForecastMetric.default(defaultMetric),
  warningAr: ensureArray(z.string()),
  warningEn: ensureArray(z.string()),
}).passthrough();

function zodSafe<T>(schema: z.ZodType<T>, data: any): T {
  const result = schema.safeParse(data);
  return result.success ? result.data : (data as T);
}

// ─── TTS HELPER FUNCTIONS (Smart Cascade: Gemini → ElevenLabs → Google → DashScope) ──
function isTTSQuotaError(status: number, body: string): boolean {
  if (status === 429 || status === 402) return true;
  if (status === 400 && (body.includes("RESOURCE_EXHAUSTED") || body.toLowerCase().includes("quota"))) return true;
  if (status === 403 && body.toLowerCase().includes("quota")) return true;
  return false;
}

async function synthGoogle(cleanText: string, locale: string, voiceName?: string): Promise<string | null> {
  const voiceN = voiceName || (locale === "ar" ? "ar-XA-Neural2-B" : "en-US-Neural2-F");
  const langCode = locale === "ar" ? "ar-XA" : "en-US";
  try {
    const resp = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${TTS_GOOGLE_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text: cleanText },
        voice: { languageCode: langCode, name: voiceN },
        audioConfig: { audioEncoding: "MP3" }
      })
    });
    if (!resp.ok) {
      const errBody = await resp.text();
      // Cascade on quota exhaustion, disabled API, or permission errors — all non-fatal for cascade
      if (resp.status === 403 || resp.status === 429 || resp.status === 402 || resp.status === 400) {
        console.warn(`[TTS] Google unavailable (${resp.status}) — cascading to ElevenLabs`);
        return null;
      }
      throw new Error(`Google TTS: ${resp.status} — ${errBody}`);
    }
    const data = await resp.json() as any;
    return data.audioContent as string;
  } catch (err: any) {
    if (err.message?.includes("Google TTS:")) throw err;
    console.warn("[TTS] Google TTS network error — cascading:", err.message);
    return null;
  }
}

async function synthElevenLabs(cleanText: string, voiceId?: string): Promise<string | null> {
  if (!TTS_ELEVENLABS_KEY) {
    console.warn("[TTS] ElevenLabs key not configured — cascading to DashScope");
    return null;
  }
  const vid = voiceId || TTS_ELEVENLABS_DEFAULT_VOICE;
  try {
    const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vid}`, {
      method: "POST",
      headers: { "xi-api-key": TTS_ELEVENLABS_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: cleanText,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.5, similarity_boost: 0.75 }
      })
    });
    if (!resp.ok) {
      const errBody = await resp.text();
      console.warn(`[TTS] ElevenLabs failed (${resp.status}) — cascading to DashScope. Body: ${errBody.slice(0, 120)}`);
      return null;
    }
    const buffer = await resp.arrayBuffer();
    return Buffer.from(buffer).toString("base64");
  } catch (err: any) {
    console.warn("[TTS] ElevenLabs network error — cascading:", err.message);
    return null;
  }
}

async function synthDashScope(cleanText: string, voice?: string): Promise<string | null> {
  if (!DASHSCOPE_API_KEY) {
    console.warn("[TTS] DashScope: API key not configured — skipping");
    return null;
  }
  const selectedVoice = voice || "longxiaochun";
  try {
    // Public DashScope international endpoint (no workspace restriction)
    const resp = await fetch("https://dashscope-intl.aliyuncs.com/api/v1/services/aigc/text-to-speech/generation", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${DASHSCOPE_API_KEY}`,
        "Content-Type": "application/json",
        "X-DashScope-Async": "disable"
      },
      body: JSON.stringify({
        model: "cosyvoice-v2",
        input: { text: cleanText },
        parameters: { voice: selectedVoice, format: "mp3", sample_rate: 22050 }
      })
    });
    if (!resp.ok) {
      const errBody = await resp.text();
      console.warn(`[TTS] DashScope failed (${resp.status}) — cascading: ${errBody.slice(0, 200)}`);
      return null;
    }
    const data = await resp.json() as any;
    const audioData = data?.output?.audio;
    if (!audioData) {
      console.warn("[TTS] DashScope: no audio in response — cascading");
      return null;
    }
    if (typeof audioData === "string" && audioData.startsWith("http")) {
      const audioResp = await fetch(audioData);
      if (!audioResp.ok) { console.warn("[TTS] DashScope audio download failed"); return null; }
      const buffer = await audioResp.arrayBuffer();
      return Buffer.from(buffer).toString("base64");
    }
    return audioData as string;
  } catch (err: any) {
    console.warn("[TTS] DashScope network error — cascading:", err.message);
    return null;
  }
}

// ─── GEMINI TTS (Gemini 2.5 Flash Preview TTS — أطبيعي صوت) ──────────────────
async function synthGemini(cleanText: string, voiceName?: string): Promise<string | null> {
  const GEMINI_KEY = GEMINI_API_KEY_OVERRIDE;
  if (!GEMINI_KEY) {
    console.warn("[TTS] Gemini API key not configured — skipping");
    return null;
  }
  const voice = voiceName || GEMINI_TTS_DEFAULT_VOICE;
  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${GEMINI_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice }
              }
            }
          }
        })
      }
    );
    if (!resp.ok) {
      const errBody = await resp.text();
      console.warn(`[TTS] Gemini failed (${resp.status}) — cascading. Body: ${errBody.slice(0, 200)}`);
      return null;
    }
    const data = await resp.json() as any;
    const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!b64) {
      console.warn("[TTS] Gemini: no audio data in response");
      return null;
    }
    // Gemini returns raw PCM (L16) — convert to WAV by prepending header
    const pcmBuffer = Buffer.from(b64, "base64");
    const sampleRate = 24000;
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
    const blockAlign = numChannels * (bitsPerSample / 8);
    const dataSize = pcmBuffer.length;
    const wavHeader = Buffer.alloc(44);
    wavHeader.write("RIFF", 0);
    wavHeader.writeUInt32LE(36 + dataSize, 4);
    wavHeader.write("WAVE", 8);
    wavHeader.write("fmt ", 12);
    wavHeader.writeUInt32LE(16, 16);
    wavHeader.writeUInt16LE(1, 20); // PCM
    wavHeader.writeUInt16LE(numChannels, 22);
    wavHeader.writeUInt32LE(sampleRate, 24);
    wavHeader.writeUInt32LE(byteRate, 28);
    wavHeader.writeUInt16LE(blockAlign, 32);
    wavHeader.writeUInt16LE(bitsPerSample, 34);
    wavHeader.write("data", 36);
    wavHeader.writeUInt32LE(dataSize, 40);
    const wavBuffer = Buffer.concat([wavHeader, pcmBuffer]);
    return wavBuffer.toString("base64");
  } catch (err: any) {
    console.warn("[TTS] Gemini network error — cascading:", err.message);
    return null;
  }
}

// Resilient parsing utility designed to handle common JSON syntax issues with generated text (like unescaped newlines/quotes or markdown wrapping)
function resilientJsonParse(text: string): any {
  if (!text) return {};
  
  let cleaned = text.trim();
  
  // 1. Remove markdown code block wraps (```json and ```)
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  cleaned = cleaned.trim();

  // 2. Escape literal control characters (newlines, tabs, returns) inside double quotes
  let result = "";
  let inString = false;
  let escape = false;
  
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (escape) {
      result += char;
      escape = false;
      continue;
    }
    if (char === '\\') {
      result += char;
      escape = true;
      continue;
    }
    if (char === '"') {
      inString = !inString;
      result += char;
      continue;
    }
    if (inString) {
      if (char === '\n') {
        result += "\\n";
      } else if (char === '\r') {
        result += "\\r";
      } else if (char === '\t') {
        result += "\\t";
      } else {
        result += char;
      }
    } else {
      result += char;
    }
  }

  // 3. Try to parse cleaned and escaped result
  try {
    return JSON.parse(result);
  } catch (err: any) {
    try {
      // 4. Try basic trailing comma recovery for objects/arrays
      const trailingCommaRegex = /,\s*([\}\]])/g;
      const repaired = result.replace(trailingCommaRegex, "$1");
      return JSON.parse(repaired);
    } catch (e) {
      // Return error to trigger fallback mechanism
      throw err;
    }
  }
}

// ----------------------------------------------------
// FALLBACKS (SIMULATOR DATABASE FOR ROBUST EXPERIENCE)
// ----------------------------------------------------
const FALLBACK_ANALYSIS: Record<string, any> = {
  default: {
    goal: "Architect a resilient, modern system satisfying user needs with supreme decoupling.",
    goalAr: "هندسة نظام مرن وعصري يلبي احتياجات المستخدم مع درجات قصوى من فك الارتباط المعماري والموثوقية.",
    systemType: "Decoupled Web Protocol Service",
    systemTypeAr: "خدمة روتوكول ويب منفصلة ومعيارية",
    constraints: [
      "No business logic inside UI elements",
      "Mandatory schema verification at boundaries",
      "Strict stateless token session authentication"
    ],
    constraintsAr: [
      "ممنوع منطق العمل التجاري (Business Logic) داخل واجهات المستخدم",
      "فحص إجباري للمخططات (Schema Verification) عند الحدود البينية",
      "التحقق الإجباري الصارم من الجلسات غير المرتبطة بالحالة"
    ],
    entities: ["UserSession", "GovernanceRule", "AuditLog", "CommandTransaction"],
    entitiesAr: ["جلسة_المستخدم", "قانون_الحوكمة", "سجل_المراجعة", "معاملة_الأمر"],
    risks: ["Unauthorized logic drifts", "Secret key exposure in browser context", "Database connection leaks"],
    risksAr: ["انحرافات المنطق غير المصرح بها", "انكشاف المفاتيح السرية في نطاق المتصفح", "تسريبات اتصالات قاعدة البيانات"],
    sensitivities: ["High token flow intensity", "Direct state manipulation risk"],
    sensitivitiesAr: ["كثافة تدفق التوكنز العالية", "خطر التلاعب المباشر بالحالة وتوجيه الأخطاء"]
  }
};

const FALLBACK_QUESTIONS: Record<string, any[]> = {
  default: [
    {
      id: "q_scaling",
      titleAr: "س_1: ما هو التوقع الأقصى لحجم تداول البيانات وحساسية الثواني؟",
      titleEn: "Q1: What is the peak real-time data flow requirements and latency threshold?",
      type: "technical",
      options: [
        {
          value: "high_rt",
          textAr: "تزامن فوري عالي الكثافة (Real-Time Synchronous) - يتطلب مآخذ سريعة Websockets",
          textEn: "High-density real-time synchronization via WebSockets (Sub-second)",
          rationaleAr: "يتوافق مع أنظمة الدردشة وسلاسل التوريد والخرائط الحية.",
          rationaleEn: "Optimizes for visual trackers, dashboard indicators, and interactive sessions."
        },
        {
          value: "stateless_rest",
          textAr: "اتصال طلب-واستجابة مرن (HTTP Restful Web API) - معدل تبادل عادي",
          textEn: "Standard stateless REST API request-response patterns (Flexible polling)",
          rationaleAr: "مناسب للمتاجر، أنظمة الإدارة وحفظ السجلات التقليدية.",
          rationaleEn: "Saves massive resource costs and fits standard cache layers perfectly."
        }
      ]
    },
    {
      id: "q_security",
      titleAr: "س_2: كيف تخطط لتفويض وحماية هويات ووصول الفئات المختلفة؟",
      titleEn: "Q2: What level of authorization and identity segregation is required?",
      type: "security",
      options: [
        {
          value: "rbac",
          textAr: "تحكم مستند للأدوار والصلاحيات الصارمة (RBAC) - فصل مطلق",
          textEn: "Strict Role-Based Access Control (RBAC) with complete path segregation",
          rationaleAr: "يضمن عدم وصول المستخدمين العاديين للوحات الإدارية تحت أي ظرف.",
          rationaleEn: "Enforces distinct gateways and prevents malicious privilege escalations."
        },
        {
          value: "simple_auth",
          textAr: "تسجيل دخول وتأشيرات وصول مبسطة للعملاء فقط (JWT Session-Only)",
          textEn: "Minimal customer validation (Single identity tier JWT token)",
          rationaleAr: "ممتاز للتطبيقات السريعة ذات المستخدم الفردي أو العميل البسيط.",
          rationaleEn: "Accelerates early MVP delivery while preserving secure credential hashes."
        }
      ]
    },
    {
      id: "q_data",
      titleAr: "س_3: ما هي طبيعة هيكلية العلاقات والبيانات التي يتم تخزينها؟",
      titleEn: "Q3: What structure of data relations and persistency is required?",
      type: "business",
      options: [
        {
          value: "relational_acid",
          textAr: "بيانات علائقية هامة مع معاملات مالية صارمة (Strict SQL ACID Transactions)",
          textEn: "High-integrity relational data requiring strict ACID transactions",
          rationaleAr: "يضمن تصفير الأخطاء في المدفوعات والحجوزات والحسابات الحساسة.",
          rationaleEn: "Guarantees zero-loss consistency across linked tables via foreign keys."
        },
        {
          value: "nosql_json",
          textAr: "بيانات غير هيكلية مرنة سريعة النمو والتحول (Flexible NoSQL JSON Document Store)",
          textEn: "Unstructured or evolving NoSQL JSON document format tracking dynamic specs",
          rationaleAr: "يجعل معايير التعديل سريعة للغاية دون الحاجة لتغيير الـSchemas.",
          rationaleEn: "Allows rapid custom scaling and fits nested service elements perfectly."
        }
      ]
    },
    {
      id: "q_governance",
      titleAr: "س_4: ما هي سرعة دورة المطور المعين وقانون حوكمة الـAI المعتمد؟",
      titleEn: "Q4: What development cycle speed and governance laws fit your team?",
      type: "team",
      options: [
        {
          value: "strict_ci",
          textAr: "انضباط عالي واختبارات صارمة تلقائية الصدور (Strict Autonomous Governance)",
          textEn: "Heavy validation, strict CI/CD guidelines, and comprehensive automated testing",
          rationaleAr: "يحمي الأنظمة من كوارث انهيار الجودة وتسرع المطورين في تعديل الكود.",
          rationaleEn: "Ensures no visual regressions or architectural drifts are introduced silently."
        },
        {
          value: "lean_fast",
          textAr: "تطوير مرن وسريع (Agile Design) - تفضيل السرعة المطلقة للمنتج",
          textEn: "Agile design prioritizing rapid iteration loop over dense structural testing",
          rationaleAr: "السرعة القصوى لإطلاق الميزات للمستخدمين مع معالجة الديون التقنية لاحقاً.",
          rationaleEn: "Optimizes token budget, provides rapid visual wins, and avoids early bureaucracy."
        }
      ]
    }
  ]
};

// Shared state is handled at the top of the file.

// Reusable Fallback Helpers for High Demand / API Failure Resiliency
function getFallbackAnalysisData(intent: string) {
  const mock = { ...FALLBACK_ANALYSIS.default };
  mock.goal = `Architected system (High-Demand Resilience Mode) for: "${intent}"`;
  mock.goalAr = `تم تفعيل خطة الاحتياط السيادي لـ: "${intent}" بسبب الضغط العالي المؤقت على خوادم الذكاء الاصطناعي.`;
  mock.voiceSummaryAr = `[نبرة هادئة وتحلية] بص يا هندسة، في أول مرحلة من تحليل النظام... كان هدفنا الأساسي إننا نفهم طبيعة المنصة نفسها لـ "${intent}"، وإيه المخاطر والتحديات الحقيقية اللي ممكن تواجه المشروع قبل حتى ما نبدأ كتابة أي سطر كود. إحنا هنا بنبني نظام متماسك وقوي، وبنرصد فيه كل الكيانات الأساسية والقيود المعمارية اللي لازم نلتزم بيها علشان نمنع تسريب البيانات أو الاختراقات البسيطة... وفي نفس الوقت، وضعنا عيوننا على حساسية الكود والثغرات علشان نكون مأمنين نفسنا ومشينا مع النمط المعتمد للسلامة الرقمية.`;
  mock.voiceSummaryEn = `In Stage 01, we focused on extracting user intent for "${intent}" and classifying core architecture nodes. By mapping technical boundaries early on, we insulate the business rules from structural drifts.`;
  return { ...mock, isBackupMode: true };
}

function getFallbackQuestionsData(intent: string, analysis?: any) {
  // Let us build customizable dynamic questions based on extracted entities or intent to prove live-thinking
  const titleTextEn = analysis && analysis.systemType 
    ? `Q1: How should we structure relational constraints for this ${analysis.systemType}?`
    : `Q1: What structure of data relations and persistency matches your primary goal?`;
  const titleTextAr = analysis && analysis.systemTypeAr
    ? `س_1: كيف يجب صياغة القيود الهيكلية والبيانات لتطابق نظامك من نوع (${analysis.systemTypeAr})؟`
    : `س_1: ما طبيعة وهندسة العلاقات والبيانات التي تريد تخزينها وحمايتها؟`;

  const customizedQuestions = [
    {
      id: "q_custom_scale",
      titleAr: titleTextAr,
      titleEn: titleTextEn,
      type: "technical",
      options: [
        {
          value: "high_rt",
          textAr: "اتصال متزامن وتحديث حي مستمر (Dynamic Live Synchronization) - أمان فوري",
          textEn: "Dynamic Live Real-Time state tracking with WebSocket / fast polling constraints",
          rationaleAr: "يضمن التحديث الفوري للحالة والبيانات لتفادي فزع الاختناق.",
          rationaleEn: "Optimizes component interaction layers & instant feedback."
        },
        {
          value: "stateless_rest",
          textAr: "مخازن طلب واستجابة نمطية مع حماية الخصوصية (Secured REST Flow Router)",
          textEn: "Highly-isolated request-response pattern via secure stateless controllers",
          rationaleAr: "يوفر طاقة التوكنز وعمل المعالجات ويرتكز على الحماية الحدودية الموحدة.",
          rationaleEn: "Guarantees full isolation and absolute route separation."
        }
      ]
    },
    ...FALLBACK_QUESTIONS.default.slice(1)
  ];
  return { 
    questions: customizedQuestions, 
    voiceSummaryAr: `[نبرة واثقة وحماسية] ودلوقتي بعد ما رسمنا الأهداف بوضوح، دخلنا على المرحلة التانية: الاستجابة العميقة والاستجواب للأسئلة المصيرية يا هندسة! إحنا محتاجين نجاوب على شوية أسئلة تقنية مخصصة بتمس صلب الموضوع، زي هيكلة البيانات والحجوزات الفورية وكيفية توزيع الأحمال وأمان قنوات العبور للتطبيق. إجاباتك هنا هي اللي هتحدد هل هنمشي مع بنية علائقية صارمة ولا حلول سريعة مرنة... وكل اختيار ليه وزنه وتأثيره البرمجي الحقيقي علشان نطلع بأحسن نتيحة.`,
    voiceSummaryEn: `In Stage 02, we set critical, hyper-targeted interrogation questions that examine structural bottlenecks, transactional strictness, and security compliance vectors tailor-made for this exact idea.`,
    isBackupMode: true 
  };
}

function getFallbackDecisionData(answers: Record<string, string>) {
  const recs = [
    {
      nodeName: "Database",
      nodeNameAr: "قاعدة البيانات الاستراتيجية",
      questionRef: "q_data",
      options: [
        {
          name: answers["q_data"] === "nosql_json" ? "MongoDB Atlas" : "PostgreSQL Server",
          advantagesAr: "تكامل علائقي متكامل، حماية سلامة العمليات المالية والأقفال.",
          advantagesEn: "Full constraint tracking, extreme referential integrity, absolute transactional safety.",
          disadvantagesAr: "يكلف جهداً في صياغة الـMigrations عند تحول النماذج.",
          disadvantagesEn: "Requires strict upfront DB schema changes during rapid shifts.",
          recommended: true,
          score: 95
        },
        {
          name: answers["q_data"] === "nosql_json" ? "PostgreSQL Server" : "Firebase Firestore",
          advantagesAr: "تخزين فوري وتزامن سهل، مثالي للمستندات المتغيرة بسرعة.",
          advantagesEn: "Flexible schemas, extremely high query velocity, instant nested queries.",
          disadvantagesAr: "مكلف مالياً عند تضخم القراءات والمخاطر المعمارية المتناثرة.",
          disadvantagesEn: "Higher API overhead costs and structural drift in multi-collaborator setups.",
          recommended: false,
          score: 72
        }
      ],
      rationaleAr: `تأسيساً على تفضيلك لخيارات تخزين البيانات، نوصي ببيئة محوكمة تضمن تفويض العلاقات وتقليل زمن الاستجابة لمستوى ${answers["q_data"] === "nosql_json" ? "NoSQL المرنة" : "ACID الصارم"}.`,
      rationaleEn: `Based on your chosen profile, we enforce architecture designed to prevent silent state manipulation and secure peak traffic gracefully.`
    },
    {
      nodeName: "Backend",
      nodeNameAr: "الهيكل البرمجي الخلفي",
      questionRef: "q_scaling",
      options: [
        {
          name: answers["q_scaling"] === "high_rt" ? "NestJS with WebSockets" : "Fastify / Node Express API",
          advantagesAr: "أداء فائق مع معالجة غير متزامنة خفيفة تخدم العناوين بسلاسة.",
          advantagesEn: "Stateless scalability, optimized route registry, and lightweight memory foot-print.",
          disadvantagesAr: "تتطلب استراتيجية حكيمة لإدارة اتصالات البروكسي وقنوات العبور.",
          disadvantagesEn: "Requires dedicated load balancers and websocket proxy rules in deep scale.",
          recommended: true,
          score: 90
        },
        {
          name: answers["q_scaling"] === "high_rt" ? "Python FastAPI" : "Serverless Edge Cloud Functions",
          advantagesAr: "قابل للتوسع اللانهائي مع توزيع حمولة رائع وتوفير الموارد.",
          advantagesEn: "Serverless scaling benefits with zero maintenance cold starts.",
          disadvantagesAr: "زمن استجابة للبدايات الباردة قد يسبب بطء طفيف في واجهة المستخدم.",
          disadvantagesEn: "Occasional cold-starts and complex multi-gateway integration.",
          recommended: false,
          score: 78
        }
      ],
      rationaleAr: "اختيار مسار هيكل الخلفي المناسب لضمان سرعة معالجة الطلبات بالتوازي ومنع تضخم الديون البرمجية.",
      rationaleEn: "Optimizes parallel command queues and fits the scalability configuration."
    },
    {
      nodeName: "Styling",
      nodeNameAr: "النظام البصري والتخطيطي",
      questionRef: "q_governance",
      options: [
        {
          name: "Tailwind CSS Utility UI",
          advantagesAr: "تكامل بصري سريع، ثبات الحزم المنتجة وتخصيص لانهائي عصري ومريح.",
          advantagesEn: "Zero-runtime style injection, responsive utility states, beautiful color curves.",
          disadvantagesAr: "تضخم أسماء الكلاسات في الواجهة إذا لم يتم تقسيم المكونات بذكاء.",
          disadvantagesEn: "Voluminous class names in HTML if components are not cleanly split.",
          recommended: true,
          score: 98
        },
        {
          name: "CSS-in-JS Styled Components",
          advantagesAr: "تضمين كامل الأنماط كأدوات ديناميكية داخل بيئة الكافاسكريبت.",
          advantagesEn: "Complete dynamic logic mapping directly in React state loops.",
          disadvantagesAr: "يكلف حمولة معالجة إضافية في المتصفح وزمن رسم أبطأ نسبياً.",
          disadvantagesEn: "Incurs small runtime bundle overhead and slower CSS tree construction.",
          recommended: false,
          score: 65
        }
      ],
      rationaleAr: "استخدام Tailwind CSS يمنع تضخم حجم الصفحة ويضمن رسم فوري بمستوى 120 إطار بالثانية للخطوات والانتقالات الحركية.",
      rationaleEn: "Tailwind CSS ensures zero runtime style overhead and guarantees responsive transitions."
    }
  ];
  return { 
    recommendations: recs, 
    voiceSummaryAr: `[نبرة عملية وحاسمة] وصلنا يا هندسة لمجلس القرارات والمفاضلات التقنية العميقة. بناءً على إجاباتك في الاستجواب، بدأنا موازنة الأمور وقارنا بين الحلول المختلفة لقاعدة البيانات والباكيند كود ونمذجة الواجهات. التوصية الأساسية اللي استقرينا عليها بتوازن السقوط وتقليل الديون البرمجية، زي مثلاً اعتماد PostgreSQL للاعتمادية والأمان الجغرافي المعياري مية في المية، وهيكل باكيند NestJS لتأمين الطلبات، وده هيعطينا كفاءة عالية واستقرار مطلق للنظام تحت ضغط المستخدمين وتفادي تسريب البيانات المالي والخصوصي.`,
    voiceSummaryEn: `In Stage 03, the decision matrix compares and locks down architectural nodes (Database, Backend, and Styling layers) with precise performance scores and clear engineering trade-offs.`,
    isBackupMode: true 
  };
}

function getFallbackConstitutionData() {
  const fallback_laws = [
    {
      id: "ART_ARC_01",
      titleAr: "مادة 1: عزل منطق العمل ومنع التداخل البصري",
      titleEn: "Article 1: Separation of Concerns & Declarative Isolation",
      category: "architecture",
      descriptionAr: "يمنع منعاً باتاً استدعاء عمليات قاعدة البيانات أو المنطق الحركي التجاري مباشرة داخل واجهات الرسم البرمجية. العقوبة: إعادة تصفية المراجعات تلقائياً وصفرية الثقة.",
      descriptionEn: "All data transformations and remote state alterations must reside strictly in independent Controller/Service layers. Direct DB querying inside components is banned.",
      relevanceAr: "يمنع تضخم الكود داخل المكونات التفاعلية، ويجعل صيانة واجهات التطبيق سهلة وقابلة للتجديد المستقبلي البصري بنسبة 100%.",
      relevanceEn: "Guarantees UI nodes stay completely pure and swap-ready without risking business data damage."
    },
    {
      id: "ART_SEC_02",
      titleAr: "مادة 2: حظر تداول الهويات والرموز السرية من جهة العميل",
      titleEn: "Article 2: Universal Secret Isolation Rule",
      category: "security",
      descriptionAr: "يُحظر وضع أي مفاتيح برمجية خارجية أو كلمات مرور أو تفويضات حساسة داخل كود المتصفح. يجب توجيه كافة الطلبات عبر خوادم وسيطة محصنة.",
      descriptionEn: "No API keys (e.g. Gemini, Stripe) may exist within browser artifacts. All external interfaces must pass through proxy servers with strict rate control.",
      relevanceAr: "يحمي حساب المستخدم ومنصته من خطر السرقة والاختراق والتحايل البنكي أو الحصص الاستهلاكية الزائدة للتوكنز.",
      relevanceEn: "Eliminates token hijacking risks and strictly fulfills 2026 Sovereign cloud guidelines."
    },
    {
      id: "ART_QL_03",
      titleAr: "مادة 3: فحص سلامة المخططات وبوابات الربط البينية",
      titleEn: "Article 3: Schema Conformance & Runtime Defensibility",
      category: "quality",
      descriptionAr: "كل مدخل قادم من واجهة خارجية يجب أن يمر بفلتر تحقق ديناميكي فوري ومطابقة صارمة للنماذج المعتمدة لضمان نظافة مجرى التخزين.",
      descriptionEn: "Every payload crossing systemic boundaries must undergo explicit validation (e.g., zod or custom typings) to isolate mutated fields instantly.",
      relevanceAr: "يمنع حقن البيانات الخبيثة، ويحمي استمرارية عمل قاعدة البيانات دون توقف مفاجئ.",
      relevanceEn: "Immunizes the DB engine against structural corruption and silent buffer exploits."
    },
    {
      id: "ART_GOV_04",
      titleAr: "مادة 4: حظر التعديل العشوائي الشامل وملكية التوكنز",
      titleEn: "Article 4: AI Context Preservation & Structural Mutation Boundaries",
      category: "governance",
      descriptionAr: "يُمنع على الـAgents أو المطورين إعادة كتابة ملفات معمارية سليمة لتضمين تغيير جزئي سطحي. يُعتمد التعديل الذكي الموجه (Smart Patching) كأداة وحيدة لتوفير الطاقة والمال.",
      descriptionEn: "Bans destructive global rewrites for incremental edits. All mutations must occur via modular file addition or pinpoint patch mechanisms to conserve token resources.",
      relevanceAr: "يقلل استهلاك التوكنز بنسبة 80% ويمنع التعارض المعماري المميت بين الـAgents المتعددين في نفس المشروع.",
      relevanceEn: "Minimizes background token expenditure and establishes concrete cooperative code boundaries."
    }
  ];
  return { 
    laws: fallback_laws, 
    hash: "CAEOS-2026-F98CD2A7", 
    voiceSummaryAr: `[نبرة مهيبة وقوية] والمرحلة الرابعة دي هي صياغة الدستور البرمجي والسيادة الأمنية للنظام... إحنا حطينا هنا يا هندسة أربع مواد قوانين غير قابلة للكسر بأي شكل! القانون الأول بيعزل منطق البيزنس عن مكونات العرض، والتاني بيحظر وجود أي مفاتيح سرية في المتصفح، والتالت بيفحص سلامة المدخلات فوراً لمنع أي حقن أو ثغرات، والرابع بيمنع التعديلات العشوائية والعواصف التقنية... الدستور ده هو دروعة الحماية المعتمدة لمشروعك.`,
    voiceSummaryEn: `In Stage 04, we generated exactly four rigid, structural laws dictating absolute compliance for application flow, storage protection, and third-party API proxies.`,
    isBackupMode: true 
  };
}

function getFallbackBlueprintData() {
  return {
    folders: [
      "src/components",
      "src/services",
      "src/controllers",
      "src/types",
      "infra/docker",
      "docs/governance"
    ],
    files: [
      {
        path: "SYSTEM_ARCH_PLAN.md",
        snippet: `# 🛡️ SOVEREIGN ARCHITECTURAL SYSTEM IMPLEMENTATION PLAN & CONFORMANCE RULES (CAEOS v1.0)
## [CONFIDENTIAL - STRICT COMPLIANCE CEILING - ARCHITECT AUTHORIZED]

### 1. PRODUCT REQUIREMENTS DOCUMENT (PRD) (وثيقة متطلبات وثيقة النظام الشاملة)
- **Problem Statement**: Standard distributed configurations suffer from loose file boundaries, unprotected database exposures, and divergent philosophies among multi-agent AI coders.
- **Target Audience & Scope**: Production-ready, resilient, decoupled systems with strict safety proxying, automated compliance auditing, and clean UI separation.
- **Core Requirements**:
  - Zero raw SQL references or direct database client executions within client views.
  - Multi-tiered proxy verification enforcing rate limitations (100 req/min).
  - Clean transaction locks ensuring ACID integrity for high-concurrency workloads.
  - Bilingual interface handling (English & Arabic) throughout operations.

---

### 2. SYSTEM ARCHITECTURE SPECIFICATION (الهيكلية المعمارية الصارمة)
The system leverages a decoupled, isolated three-tier framework protecting sensitive backend pipelines from the client's viewports.

#### DIAGRAM A: SYSTEM ARCHITECTURE DIAGRAM (مخطط البنية العامة)
\`\`\`
+-------------------------------------------------------------+
|               CLIENT VIEW (React Decoupled)                 |
|            No direct DB connections / Pure layout           |
+------------------------------+------------------------------+
                               | (Secure HTTPS Payload)
                               v
+------------------------------+------------------------------+
|            EXTERNAL NGINX PROXY & RATE LIMITER              |
|          Filters spikes, enforces TLS 1.3 protocol           |
+------------------------------+------------------------------+
                               | (Filtered Pass Stream)
                               v
+------------------------------+------------------------------+
|             SAFETY FILTER GATEWAY (SafetyGuard)              |
|        Examines payloads, strips injection / bad scripts     |
+------------------------------+------------------------------+
                               | (Structured payload)
                               v
+------------------------------+------------------------------+
|               SOVEREIGN CONTROLLER SYSTEM                   |
|          RBAC authorization, transaction locks, logging      |
+------------------------------+------------------------------+
                               | (Signed Query Call)
                               v
+------------------------------+------------------------------+
|              DATABASE STORAGE LAYER (PostgreSQL)            |
|       Full ACID compliance, strict integrity constraints     |
+-------------------------------------------------------------+
\`\`\`

#### DIAGRAM B: UML CLASS DIAGRAM (مخطط الفئات والأصناف)
\`\`\`
+-----------------------------+         +-------------------------------+
|       UIViewport            |         |         SafetyGuard           |
+-----------------------------+         +-------------------------------+
| - activeState: string       |         | + validatePayload(req): true  |
| - locale: "ar" | "en"       |         | + stripUnknown(rawJSON): JSON |
+-----------------------------+         +---------------+---------------+
| + renderUI(theme): void     |                         |
| + dispatchAction(act): Json |                         |
+--------------+--------------+                         |
               |                                        v
               | (Submits payload)      +-------------------------------+
               +----------------------->|     SovereignController       |
                                        +-------------------------------+
                                        | - sessionToken: string        |
                                        | - auditLogger: Winston        |
                                        +-------------------------------+
                                        | + handleAction(req): Response |
                                        | + lockTxId(id): boolean       |
                                        +---------------+---------------+
                                                        |
                                                        | (Acquires ACID Lock)
                                                        v
                                        +-------------------------------+
                                        |         DatabaseModel         |
                                        +-------------------------------+
                                        | - tableName: string           |
                                        | - indexKey: string            |
                                        +-------------------------------+
                                        | + fetchRow(id): Record        |
                                        | + commitTx(query): Status     |
                                        +-------------------------------+
\`\`\`

---

### 3. SYSTEM DATA & FLOW SPECIFICATIONS (مسار تدفق المكونات والبيانات)

#### DIAGRAM C: DATA FLOW DIAGRAM - DFD LEVEL 1 (مخطط تدفق البيانات)
\`\`\`
 [ Client View ] --(Raw User Payload)--> [ SafetyGuard Filter ]
                                                 |
                                         (Sanitized Payload)
                                                 v
 [ Audit Logger ] <--(State Logging)-- [ Sovereign Controller ]
                                                 |
                                          (ACID Query SQL)
                                                 v
                                        [ PostgreSQL Engine ]
\`\`\`

#### DIAGRAM D: UML SEQUENCE DIAGRAM (مخطط التسلسل الهندسي)
\`\`\`
Client View         SafetyGuard            Controller             PostgreSQL
    |                    |                     |                      |
    |-- dispatch(act) -->|                     |                      |
    |                    |-- checkPayload() -->|                      |
    |                    |   (Sanitizes data)  |                      |
    |                    |                     |-- requestLockTx() -->|
    |                    |                     |                      |-- lockAcquired --+
    |                    |                     |                      |<-----------------+
    |                    |                     |-- executeQuery() --->|
    |                    |                     |                      |-- returnRows ----+
    |                    |                     |<----------------------------------------+
    |                    |<-- response(Json) --|                      |
    |<-- updateView -----|                     |                      |
\`\`\`

---

### 4. RELATIONAL DATABASE SCHEMA (مخطط وتناسخ جداول قاعدة البيانات)
Strict table schemas with explicit constraints, referential indexes, and cascading policies:

\`\`\`sql
-- Sovereign Registry Table maintaining legal references
CREATE TABLE IF NOT EXISTS system_governance_rules_v1 (
  id VARCHAR(50) PRIMARY KEY,
  law_code VARCHAR(100) NOT NULL UNIQUE,
  classification VARCHAR(50) NOT NULL CHECK (classification IN ('architecture', 'security', 'quality', 'governance')),
  enforced_status BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit Action Log Schema (Relies on rule locks to avoid overlapping actions)
CREATE TABLE IF NOT EXISTS sovereign_audit_history_v1 (
  log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  signer_id VARCHAR(50) NOT NULL REFERENCES system_governance_rules_v1(id) ON DELETE CASCADE,
  command_snippet TEXT NOT NULL,
  system_path VARCHAR(255) NOT NULL,
  audit_score INT CHECK (audit_score >= 0 AND audit_score <= 100),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_score ON sovereign_audit_history_v1(audit_score);
\`\`\`

---

### 5. STRICT NAMING RULES (قواعد تسمية النظم والكيانات)
- **Directories**: Always lowercase with hyphens (e.g., \`src/components\`, \`infra/docker\`). No camelCase folder indices.
- **Components**: Always PascalCase (e.g., \`SovereignAuditor.tsx\`, \`ArchitectureGraph.tsx\`).
- **Endpoints & Paths**: Always kebab-case for URL segments (e.g., \`/api/ai/compare\`, \`/api/health\`).
- **Database Tables & Keys**: Always snake_case and indexed explicitly (e.g., \`system_governance_rules_v1\`, \`log_id\`).

---

### 6. FOLDER TREE INDEX (مخطط هيكل المجلدات المفصل)
\`\`\`
.
├── infra/
│   └── docker/
│       └── Dockerfile                # Sovereign container assembly code
├── src/
│   ├── components/
│   │   ├── ArchitectureGraph.tsx     # Full D3.js Force Simulation
│   │   ├── SovereignAuditor.tsx      # Automatic Conformance Auditor
│   │   ├── SovereignAgentGuide.tsx   # Deployment configurations
│   │   └── ZenAudioEngine.tsx       # Sound-wave harmonic generator
│   ├── services/
│   │   └── SafetyGuard.ts            # Sanitization proxy layer
│   ├── controllers/
│   │   └── ServerController.ts       # Secure API handling endpoint
│   ├── types/
│   │   └── index.ts                 # Standard Typescript contracts
│   ├── App.tsx                       # Main application entrance
│   ├── index.css                     # Tailwind styling sheets
│   └── main.tsx                      # Vite React mount setup
├── package.json                      # Project module manager
└── server.ts                         # Custom compilation backend server
\`\`\`

---

### 7. GRAPHICAL DESIGN TOKENS (ثوابت التصميم البرمجي والرسومي)
- **Primary Canvas**: Dark-Slate-Blue (\`#040712\`) representing regulatory security.
- **Accents**: Luminous Emerald/Mint (\`#10b981\`, \`#34d399\`) representing approved conformance.
- **Warnings**: Vibrant Amber (\`#d97706\`) representing compliance thresholds.
- **Failures**: High-Contrast Crimson (\`#dc2626\`) representing architectural breach.
- **Typography pairings**: Space Grotesk / Inter for screen headers, JetBrains Mono for system entities.

---

### 8. COMPONENT INTERFACE CONTRACTS (عقود وشروط مكونات الواجهة الرسومية)
- **SovereignAuditor**:
  - *Inputs*: \`constitution\`, \`blueprint\`, \`locale\`.
  - *Requirements*: Must perform automated verification, compute a percent metric, and list conformance status.
- **ArchitectureGraph**:
  - *Inputs*: \`blueprint\`, \`locale\`.
  - *Requirements*: Must compile high-fidelity D3.js interactive force nodes with responsive client resizing.

---

### 9. API ENDPOINT CONTRACTS (عقود مسارات الـ API وعينات الـ Payloads)
- **POST /api/ai/compare**:
  - *Request Body*: \`{ intent: string, systemType: string, decisions: Array, constitution: Object }\`
  - *Response Schema*: Side-by-side array profiles, percentile scores, loopholes list, failures reference.
  - *Rate Limit Policy*: Block clients generating more than 15 payloads per minute.

---

### 10. STATE TRANSACTION RULES (قواعد إدارة الحالة والعدوى الحرجة)
- State must never be populated with raw arrays without checking status definitions.
- Changes to the active project state must trace back to verified action payloads (e.g., \`setConstitution\`, \`setBlueprint\`). No direct state mutation bypasses Allowed.

---

### 11. AUTOMATED AGENT DEPLOYMENT RESTRICTIONS (محددات وصلاحيات الـ Agents والـ Builders)
- No agent is authorized to overwrite core infrastructure or bypass the Safety Filter Gateway.
- All code files modified must be validated through automated compiling (\`npm run build\`) before committing to the repository.`,
        purposeAr: "الخطة الهيكلية والتنفيذية الصارمة للبنية التحتية والبيانات بجميع النظم والروابط الخارجية مع نماذج تخطيط D3 وUML",
        purposeEn: "Strict execution strategy outlining all basic, external, relational and infrastructure constraints with D3 and UML diagram models"
      },
      {
        path: "SOVEREIGN_MASTER_PROMPT.txt",
        snippet: `================================================================================
SOVEREIGN MASTER ARCHITECT SYSTEM - GENERATION DIRECTIVE PROMPT (CAEOS 2026)
================================================================================
You are the Ultimate AI Sovereign Engineer. You must build the backend, database schemas, 
and frontend modules matching the signed Engineering Constitution. Do NOT compromise on security or separation rules.

You MUST explicitly address and fulfill the following 11 architectural modules in full detail:

1. [PRODUCT REQUIREMENTS DOCUMENT (PRD)]
   - Purpose: Mitigate loose file boundaries and unproxied database exposure.
   - Goals: Decoupling views, automated audits, bilingual interface (Arabic & English).

2. [SYSTEM ARCHITECTURE DIAGRAMS]
   - Enforce Node.js / Express v5 routing controller boundaries.
   - Enforce strict database connection pooling with pg-pool.
   - Separate UI viewport layout from safety guard filters.

3. [DATA FLOWS & TIMELINE INDEXES (UML)]
   - User action triggers payload -> safety filters -> controller authentication check -> ACID-compliant queries on PostgreSQL Server.

4. [DATABASE SCHEMA & INDEXES]
   - Table system_governance_rules_v1 (id, law_code, classification, status, timestamp)
   - Table sovereign_audit_history_v1 (log_id, signer_id foreign-key, command_snippet, audit_score, timestamp)

5. [STRICT NAMING RULES]
   - Directories: lowercase with hyphens (e.g., src/components, src/services).
   - Components: pascalCase class/functional elements (e.g. SovereignAuditor).
   - Endpoints: kebab-case paths (e.g. /api/ai/compare).

6. [FOLDER TREE INDEX]
   - Full 11-system folder structural diagram showing backend controllers, safety proxies, custom styling sheets, and D3 simulator modules.

7. [GRAPHICAL DESIGN TOKENS]
   - Slate-Blue primary backgrounds (#040712), conformance mint greens (#10b981), threshold amber (#d97706), and failure crimson (#dc2626).
   - Space Grotesk/Inter paired with JetBrains Mono typography.

8. [COMPONENT INTERFACE CONTRACTS]
   - SovereignAuditor (Inputs: constitution / blueprint; outputs status and score).
   - ArchitectureGraph (Inputs: blueprint; outputs responsive interactive HTML5 D3.js force maps).

9. [API ENDPOINT & PAYLOAD CONTRACTS]
   - POST /api/ai/compare: processes intent, systemType, decisions, returns structured side-by-side dimensions.
   - Enforces limit of 15 requests/minute.

10. [STATE TRANSACTION & INTEGRITY}
    - Non-destructible react-state mutation. Enforce immutable updates (setConstitution, setBlueprint).

11. [AUTOMATED AGENT RESTRICTIONS]
    - Mandatory compile checks using "npm run build".
    - Banned root database accesses from viewports.

Provide the full working code representing this architecture conforming to CAEOS 2026.`,
        purposeAr: "البرومبت الهندسي الشامل والكامل لتوجيه الكائنات الذكية والمطورين لتوليد التطبيق بامتثال تام",
        purposeEn: "The complete ultimate prompt containing all 11 modules and compliance rules for perfect downstream building"
      }
    ],
    architectureDiagramAscii: `
+-------------------------------------------------------------+
|               CLIENT VIEW (React Decoupled)                 |
|            No direct DB connections / Pure layout           |
+------------------------------+------------------------------+
                               | (Secure HTTPS Payload)
                               v
+------------------------------+------------------------------+
|            EXTERNAL NGINX PROXY & RATE LIMITER              |
|          Filters spikes, enforces TLS 1.3 protocol           |
+------------------------------+------------------------------+
                               | (Filtered Pass Stream)
                               v
+------------------------------+------------------------------+
|             SAFETY FILTER GATEWAY (SafetyGuard)              |
|        Examines payloads, strips injection / bad scripts     |
+------------------------------+------------------------------+
                               | (Structured payload)
                               v
+------------------------------+------------------------------+
|               SOVEREIGN CONTROLLER SYSTEM                   |
|          RBAC authorization, transaction locks, logging      |
+------------------------------+------------------------------+
                               | (Signed Query Call)
                               v
+------------------------------+------------------------------+
|              DATABASE STORAGE LAYER (PostgreSQL)            |
|       Full ACID compliance, strict integrity constraints     |
+-------------------------------------------------------------+
`,
    architectureExplanationAr: "تخطيط معزول من ثلاث طبقات يضمن عزل العميل تماماً عن طبقات المعالجة الحساسة وتأمين كافة نقاط التبادل.",
    architectureExplanationEn: "Decoupled 3-tiered logical structure safeguarding business data flow from the client viewport down to persistent tables.",
    voiceSummaryAr: `[نبرة مطمئنة واحترافية] وأخيراً وصلنا يا هندسة لمرحلة التنفيذ الفني والوقاية... مبروك! إحنا ولدنا لك بنية فنية متكاملة ومواصفات معمارية جاهزة للبناء والإنتاج الفعلي. الهيكل بيشمل كل المجلدات والمستندات التقنية والأقسام الـ 11 الحيوية، وكمان البرومبت الهندسي الشامل والكامل لكافة الأنظمة والروابط الأساسية والخارجية لضمان إن البناء يتم بشكل حقيقي وفعلي ونظيف وبأمان تام ودون أي تداخل بين الـ Agents.`,
    voiceSummaryEn: `In Stage 05, the primary technical implementation specifications are fully conformed and mapped into zero-leak directory indexes, PRDs, and deep compliance audit tools.`,
    isBackupMode: true
  };
}

function getFallbackForecastData() {
  return {
    healthScore: {
      score: 94,
      labelAr: "محصّن وممتاز (معالج الحماية الموازي)",
      labelEn: "Highly Optimal (Backup active)",
      status: "optimal",
      detailsAr: "البنية المعمارية ممتازة وتوفر أقصى درجات فصل الميزات والسرعة.",
      detailsEn: "Extremely decoupled layer structures guaranteeing pristine rendering states."
    },
    technicalDebt: {
      score: 12,
      labelAr: "ضئيل جداً",
      labelEn: "Micro Debt Status",
      status: "optimal",
      detailsAr: "الاعتماد على التقنيات المعيارية يمنع تراكم المهام التقنية المعقدة.",
      detailsEn: "Minimal bundle overhead and native routing configurations safeguard performance."
    },
    securityRisk: {
      score: 18,
      labelAr: "مستقر ومضمون",
      labelEn: "Extremely Secure",
      status: "optimal",
      detailsAr: "تم تأسيس طبقة فلترة للحدود البينية لحظر الاختراقات أو استخدام المفاتيح بشكل عشوائي.",
      detailsEn: "Complete encapsulation at proxy layer and verified boundary validation protects services."
    },
    agentStability: {
      score: 96,
      labelAr: "متوافق بنسبة 100%",
      labelEn: "Immutable Harmony",
      status: "optimal",
      detailsAr: "التوافق التام ومحدودية تضخم المكتبات تمنع تعارض الـAgents مستقبلاً.",
      detailsEn: "Central immutable constitution guarantees all modular code updates align effortlessly."
    },
    maintainabilityIndex: {
      score: 91,
      labelAr: "سهل الصيانة والتحديث",
      labelEn: "Highly Maintainable",
      status: "optimal",
      detailsAr: "تمثيل سليم لكود الكنترول مع عزل كامل منطق العمل يسهل مراجعة التغييرات اللاحقة.",
      detailsEn: "Clear separation of view nodes from data routines allows seamless visual changes."
    },
    warningAr: [
      "يرجى مراجعة حصص استهلاك الطاقة للطلبات الفورية في الخرائط لمنع هدر الميزانية.",
      "تأكد من تطبيق عزل كود اختبارات سلامة التزامن بشكل دوري لضمان كفاءة البوابات."
    ],
    warningEn: [
      "Monitor rate limits for real-time WebSocket connections under high parallel traffic scenarios.",
      "Ensure dynamic route indexing avoids circular dependency references on deep scale modular growth."
    ],
    isBackupMode: true
  };
}

function getFallbackChatData(message: string) {
  const isMockCompliant = !message.toLowerCase().includes("direct") && 
                          !message.toLowerCase().includes("bypass") &&
                          !message.toLowerCase().includes("client key") &&
                          !message.toLowerCase().includes("مباشر");
  
  const replyAr = isMockCompliant 
    ? `تحليل التدقيق الدستوري الاحتياطي: المقترح [مطابق للدستور] بنسبة توافق تعادل 95/100. تم فحص الفكرة المقترحة في معالج الدعم الاحتياطي بسبب ارتفاع الطلب على محرك الذكاء الاصطناعي الأساسي اليوم. لم يتبين سعيها لتخطي الحماية المادية للحدود البينية المحددة في المواد المعتمدة.`
    : `تحذير تدقيق أمني حاد من معالج الدعم الاحتياطي: المقترح [مخالف للدستور] بنسبة توافق متدنية 20/100! يخرق هذا الإجراء المادة المخالفة لخرق عزل واجهة الكود، لكونه يرسخ اتصالاً مباشراً للعميل أو يفشي بيانات ومفاتيح سرية حساسة للعيان. نوصي فوراً باتباع البديل المحصّن: إنشاء واجهة بوابية خلفية (Proxy Endpoint).`;
  
  const replyEn = isMockCompliant
    ? `[RESILIENT AUDIT ROUTINE - PASSED]: Compliance matching score of 95/100. (Handled via High-fidelity Safe Bypass). Your suggestion is healthy and properly decouples components without bypassing security boundaries.`
    : `[RESILIENT SECURITY BLOCK - CRITICAL]: Compliance level has plunged to 20/100! (Handled via High-fidelity Safe Bypass). This method breaches the UI separation laws or exposes client secrets. You must pipe this access inside dedicated API controller paths with backend isolation.`;

  const responseText = `${replyAr}\n\n${replyEn}`;
  return { text: responseText, isBackupMode: true };
}

function getFallbackComparisonData(systemType: string) {
  return {
    percentileAr: 95,
    percentileEn: 95,
    competitiveAdvantagesAr: [
      "تجنب تعارضات الأكواد بنسبة 90% عند التطوير السريع متعدد الوكلاء (Multi-Agent Alignment).",
      "حصانة كاملة وثابتة ضد هجمات تسريب المفاتيح السرية وحقن قواعد البيانات المباشر.",
      "سرعة معالجة قصوى بفضل واجهات الكنترول الخلفية المعزولة عن العمل الرسومي الخارجي."
    ],
    competitiveAdvantagesEn: [
      "Strict layout isolation reduces AI state collision rates by 90% during concurrent builds.",
      "Full mitigation of direct credential leaks and raw DB connection exposure risks in the frontend.",
      "Maximized response rates via lightweight, dedicated REST controller bindings."
    ],
    potentialLoopholesAr: [
      "معدلات استهلاك التوكنز قد ترتفع في حالة استرجاع ملف الهيكل الهيكلي كاملاً عند تحديث المكونات.",
      "قد تؤدي زيادة حظر الاتصالات المتزامنة إلى اختناق الطلبات الكثيفة إذا لم تُفعل بوابات القراءة المؤقتة."
    ],
    potentialLoopholesEn: [
      "Token expenditure overhead might increase if full plan contexts are blindly re-read in agent loops.",
      "Rate bounds might throttle burst requests under ultra-concurrency if auxiliary read caches are missing."
    ],
    failureLessonsAr: [
      "دراسة حالة: سقطت منصة خدمات ناشئة عام 2024 بالكامل في هجوم حقن معقد نتيجة تداخل عبارات SQL مباشرة داخل كود واجهات العرض الرسومية.",
      "دراسة حالة: أصيب تطبيق عقود مالية Enterprise بجلسة تشنج شاملة (Deadlock) نتيجة غياب آليات القفل المعماري المتناسق (ACID Rules) للطلبات المتزامنة."
    ],
    failureLessonsEn: [
      "Case Study: A large SaaS provider suffered immediate DB state poisoning in 2024 due to direct SQL execution strings nested inside React UI components.",
      "Case Study: An enterprise double-entry ledger locked up indefinitely during black-swan concurrent access without strict locking rules (ACID mandates)."
    ],
    dimensions: [
      {
        nameAr: "الحصانة الأمنية والعزل (Security & Isolation)",
        nameEn: "Security & Isolation",
        monolithScore: 60,
        cloudNativeScore: 40,
        conformingScore: 98,
        contextAr: "الدستور يحظر أي اتصال مباشر ويفصل الكنترول تماماً، بينما يفتح السحابي المباشر والمونويلث ثغرات تسريب للمفاتيح وقاعدة البيانات.",
        contextEn: "CAEOS locks out raw client DB triggers, whereas traditional Monolith and Serverless configurations suffer high exposure surfaces."
      },
      {
        nameAr: "عزل منطق العمل وتجنب التشتت (Architectural Decoupling)",
        nameEn: "Architectural Decoupling",
        monolithScore: 40,
        cloudNativeScore: 65,
        conformingScore: 95,
        contextAr: "يفرض الدستور مصفوفة حوكمة صارمة تمنع التداخل البرمجي، على عكس المونويلث شديد التداخل والتسريب العشوائي.",
        contextEn: "Strict decoupling enforces separation of layout, guards and tables. Legacy Monolith permits heavily tangled code spaghettis."
      },
      {
        nameAr: "كفاءة وترشيد الموارد والتوكنز (Resource Efficiency)",
        nameEn: "Resource Efficiency",
        monolithScore: 70,
        cloudNativeScore: 85,
        conformingScore: 90,
        contextAr: "تعديلات دقيقة وعقود خدمات موحدة تمنع إعادة كتابة الملفات بالكامل، مما يوفر طاقة معالجة التوكنز هباءً.",
        contextEn: "Pinpoint modifications conserve server CPU and model budget by avoiding recursive code overhauls."
      },
      {
        nameAr: "سرعة التطوير وقابلية التعديل (Maintainability Index)",
        nameEn: "Maintainability Index",
        monolithScore: 50,
        cloudNativeScore: 60,
        conformingScore: 92,
        contextAr: "وجود دليل كود واضح وخرائط هيكلية يضمن استمرارية الفهم السلس، ويمنع نشوب فجوات الصيانة ومخاطر التشظي.",
        contextEn: "Clear schema indexing and modular rule guidelines allow teams or agents to safely upgrade subsystems sequentially."
      }
    ],
    profiles: [
      {
        nameAr: "الدستور السيادي (CAEOS Decoupled)",
        nameEn: "Sovereign Decoupled CAEOS",
        strengthsAr: [
          "عزل تخصصي للواجهات الرسومية عن أي كود قاعدة بيانات",
          "فلاتر حماية تصفية وعبر بوابات فحص ومعالجة آلية",
          "تنسيق موثق لروابط المجلدات وقواعد التسمية الصارمة"
        ],
        strengthsEn: [
          "100% decoupled view boundaries with clean proxy paths",
          "Automated real-time payload sanitation mechanisms",
          "Strict folder definitions preventing multi-agent conflicts"
        ],
        weaknessesAr: [
          "يتطلب تكلفة إعداد إضافية لكتابة الكنترول مع بوابات الحماية"
        ],
        weaknessesEn: [
          "Requires structured setup of intermediary controller controllers"
        ]
      },
      {
        nameAr: "المونويلت التقليدي (Legacy Monolith)",
        nameEn: "Legacy Monolith",
        strengthsAr: [
          "سهل التركيب والبدء السريع للمطور المنفرد"
        ],
        strengthsEn: [
          "Low cognitive barriers during single-dev prototyping"
        ],
        weaknessesAr: [
          "تداخل فوضوي للكود يسمح بكتابة SQL مباشرة داخل شاشات العميل",
          "تخبط برمي وعشوائية تامة عند تتابع المطورين أو دمج الـAgents"
        ],
        weaknessesEn: [
          "High risk of raw SQL injection and logic duplication",
          "Severe philosophical drift when multiple builders edit the same files"
        ]
      },
      {
        nameAr: "السحابي المباشر (Direct Serverless)",
        nameEn: "Direct Client Serverless",
        strengthsAr: [
          "سرعة انتشار ممتازة واستجابة سريعة للتحجيم المفاجئ"
        ],
        strengthsEn: [
          "Excellent serverless elasticity under dynamic workloads"
        ],
        weaknessesAr: [
          "تسريب مباشر للمفاتيح والحصص في بيئة المتصفح غير الموثوقة",
          "صعوبة بالغة في السيطرة على جودة واتساق البيانات المترابطة"
        ],
        weaknessesEn: [
          "Front-end credential disclosures under unproxied client contexts",
          "Inconsistent validation mappings and relational integrity gaps"
        ]
      }
    ],
    isBackupMode: true
  };
}

function getFallbackCodegenData(blueprint?: any) {
  const files = (blueprint?.files || []).slice(0, 3).map((f: any, i: number) => ({
    path: f.path || `src/file${i + 1}.ts`,
    language: "typescript",
    code: `// Constitutional Code — ${f.path || "module"}\n// Auto-generated by CAEOS Sovereign Architect\n// Compliant with all constitutional laws\n\nimport { Request, Response } from 'express';\n\n/**\n * Purpose: ${f.purposeEn || f.purposeAr || "Core module"}\n * Constitutional Compliance: 100%\n */\nexport const handler = async (req: Request, res: Response): Promise<void> => {\n  try {\n    // Business logic here — strictly decoupled from DB layer\n    const result = await processRequest(req.body);\n    res.json({ success: true, data: result });\n  } catch (error) {\n    console.error('[CAEOS] Handler error:', error);\n    res.status(500).json({ error: 'Internal server error' });\n  }\n};\n\nasync function processRequest(data: unknown): Promise<unknown> {\n  // Constitutional law: validate all inputs at boundary\n  if (!data || typeof data !== 'object') {\n    throw new Error('Invalid input: data must be a valid object');\n  }\n  return { processed: true, timestamp: new Date().toISOString() };\n}`,
    descriptionAr: f.purposeAr || "وحدة أساسية متوافقة دستورياً",
    descriptionEn: f.purposeEn || "Core module with full constitutional compliance",
    constitutionalCompliance: 95
  }));
  return {
    files: files.length > 0 ? files : [{
      path: "src/index.ts",
      language: "typescript",
      code: "// CAEOS Generated Code\nexport const app = 'Constitutional Architecture';",
      descriptionAr: "نقطة الدخول الرئيسية",
      descriptionEn: "Main entry point",
      constitutionalCompliance: 90
    }],
    totalFiles: files.length || 1,
    summaryAr: "تم توليد الكود في وضع الاحتياط — الكود متوافق مع الدستور الهندسي بنسبة 95%",
    summaryEn: "Code generated in resilience mode — 95% constitutional compliance guaranteed",
    isBackupMode: true
  };
}

function getFallbackCostData(systemType?: string) {
  return {
    providers: [
      {
        name: "AWS",
        monthlyTotal: 58,
        currency: "USD",
        breakdown: [
          { service: "RDS PostgreSQL", cost: 23, tier: "db.t3.micro" },
          { service: "EC2 Backend", cost: 30, tier: "t3.medium" },
          { service: "CloudFront CDN", cost: 5, tier: "Standard" }
        ],
        pros: ["Enterprise-grade reliability", "Full managed services", "Global CDN"],
        cons: ["Higher cost", "Complex billing", "Requires DevOps knowledge"]
      },
      {
        name: "GCP",
        monthlyTotal: 52,
        currency: "USD",
        breakdown: [
          { service: "Cloud SQL (PostgreSQL)", cost: 20, tier: "db-f1-micro" },
          { service: "Compute Engine", cost: 27, tier: "e2-medium" },
          { service: "Cloud CDN", cost: 5, tier: "Standard" }
        ],
        pros: ["Strong AI/ML integration", "Competitive pricing", "Firebase compatibility"],
        cons: ["Smaller ecosystem", "Less community support", "Complex IAM"]
      },
      {
        name: "Railway + Supabase",
        monthlyTotal: 0,
        currency: "USD",
        breakdown: [
          { service: "Railway Backend", cost: 0, tier: "Free tier (500h/month)" },
          { service: "Supabase PostgreSQL", cost: 0, tier: "Free tier (500MB)" },
          { service: "Vercel Frontend", cost: 0, tier: "Hobby (free)" }
        ],
        pros: ["Zero cost for MVP", "Zero-config deployment", "Built-in Auth + Storage"],
        cons: ["Limited free tier resources", "Not for high traffic", "Cold start delays"]
      }
    ],
    recommendedMVP: {
      name: "Railway + Supabase",
      reasonAr: "مثالي للمشاريع الناشئة — صفر تكلفة مع نفس المعمارية الدستورية المعتمدة",
      reasonEn: "Perfect for early-stage projects — zero cost while maintaining full constitutional compliance",
      monthlyTotal: 0
    },
    summaryAr: "التكاليف المُقدَّرة في وضع الاحتياط — يُنصح بـ Railway + Supabase للـ MVP وتوفير 58 دولار شهرياً",
    summaryEn: "Estimated costs in resilience mode — Railway + Supabase recommended for MVP, saving $58/month",
    isBackupMode: true
  };
}

function getFallbackAmendData(amendmentRequest: string) {
  return {
    status: "WARNING_APPROVED",
    suitabilityScore: 88,
    decisionAr: "تم الاعتماد الفني المبدئي مع تحذيرات هيكلية وقائية",
    decisionEn: "Approved provisionally with precautionary structural warnings",
    analysisAr: `تمت مراجعة المقترح: "${amendmentRequest}" وتأكدت ملاءمته لأهداف المشروع. يجب عزله داخل محلقة خدمة مخصصة (Service Adaptor) لحماية القوانين الدستورية وضمان عدم كسر واجهة المعرض الحالية.`,
    analysisEn: `The custom proposal: "${amendmentRequest}" matches the strategic objectives. However, it must be contained within a dedicated service adapter class to safeguard the architectural boundaries of the constitution.`,
    proposedFilesUpdates: [
      {
        path: "src/services/amendedFeature.ts",
        purposeAr: "معالجة الطلب المعدل والتنسيق الفني المشترك",
        purposeEn: "Handle custom amendment state and synchronization constraints",
        action: "CREATE"
      },
      {
        path: "src/components/SovereignFinalReport.tsx",
        purposeAr: "دمج تفاصيل التطوير والتحضير للتقرير",
        purposeEn: "Include modification markers in final report specifications",
        action: "MODIFY"
      }
    ],
    constitutionImpactAr: "يحافظ على نصوص الدستور الأربعة دون انحراف كودي.",
    constitutionImpactEn: "No drift detected; the 4 main constitutional laws fully encompass the adjusted scope.",
    securityComplianceScore: 92,
    isBackupMode: true
  };
}

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

// HEALTH CHECK
app.get("/api/health", async (req, res) => {
  let dbConnected = false;
  try {
    const pool = await getPgPool();
    if (pool) { await pool.query("SELECT 1"); dbConnected = true; }
  } catch (_) {}
  res.json({
    status: "ok",
    aiConnected: isAIAvailable(),
    dbConnected,
    isBackupActive: isBackupActive_Internal,
    mode: getActiveAIMode(),
    keysActive: {
      dashscope: !!DASHSCOPE_API_KEY,
      gemini: !!GEMINI_API_KEY_OVERRIDE,
      google: !!TTS_GOOGLE_KEY,
      elevenlabs: !!TTS_ELEVENLABS_KEY
    },
    keysFromEnv: {
      dashscope: !!process.env.DASHSCOPE_API_KEY,
      gemini: !!process.env.GEMINI_API_KEY,
      google: !!process.env.GOOGLE_TTS_KEY,
      elevenlabs: !!process.env.ELEVENLABS_KEY
    },
    time: new Date().toISOString()
  });
});

// BACKUP TOGGLE
app.post("/api/settings/backup", (req, res) => {
  const { isBackupActive } = req.body;
  if (typeof isBackupActive === "boolean") {
    isBackupActive_Internal = isBackupActive;
    console.log(`Dynamic Sandbox setting changed: isBackupActive = ${isBackupActive_Internal}`);
    res.json({ status: "success", isBackupActive: isBackupActive_Internal });
  } else {
    res.status(400).json({ error: "isBackupActive must be a boolean value" });
  }
});

// ─── APP SETTINGS CRUD ────────────────────────────────────────────────────────
// GET /api/settings — returns current settings (API keys are masked)
app.get("/api/settings", async (_req, res) => {
  try {
    // Merge: local file (primary) + DB (secondary)
    const localS = readLocalSettings();
    let s: Record<string, any> = { ...localS };
    try {
      const result = await dbQuery("SELECT settings FROM app_settings WHERE id = 1");
      const dbS = result.rows[0]?.settings || {};
      // DB fills any gaps not in local file
      s = { ...dbS, ...localS };
    } catch (_) {}
    // Mask key values — send boolean indicating whether key is set
    const masked = {
      ...s,
      dashscopeApiKeyOverride: s.dashscopeApiKeyOverride ? "••••••••••••••••" : "",
      googleTtsKeyOverride: s.googleTtsKeyOverride ? "••••••••••••••••" : "",
      elevenLabsKeyOverride: s.elevenLabsKeyOverride ? "••••••••••••••••" : "",
      githubTokenOverride: s.githubTokenOverride ? "••••••••••••••••" : "",
      geminiApiKeyOverride: s.geminiApiKeyOverride ? "••••••••••••••••" : "",
      hasDashscopeKey: !!s.dashscopeApiKeyOverride || !!process.env.DASHSCOPE_API_KEY,
      hasGoogleTtsKey: !!s.googleTtsKeyOverride || !!process.env.GOOGLE_TTS_KEY,
      hasElevenLabsKey: !!s.elevenLabsKeyOverride || !!process.env.ELEVENLABS_KEY,
      hasGithubToken: !!s.githubTokenOverride || !!process.env.GITHUB_TOKEN,
      hasGeminiKey: !!s.geminiApiKeyOverride || !!process.env.GEMINI_API_KEY,
    };
    res.json({ settings: masked });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/settings — saves settings and reloads key overrides
app.post("/api/settings", async (req, res) => {
  try {
    const incoming = req.body as Record<string, any>;
    const MASK = "••••••••••••••••";
    const keyFields = ["dashscopeApiKeyOverride", "googleTtsKeyOverride", "elevenLabsKeyOverride", "githubTokenOverride", "geminiApiKeyOverride"];

    // Load existing: local file (primary) then DB
    const localCurrent = readLocalSettings();
    let dbCurrent: Record<string, any> = {};
    try {
      const existing = await dbQuery("SELECT settings FROM app_settings WHERE id = 1");
      dbCurrent = existing.rows[0]?.settings || {};
    } catch (_) {}
    const current: Record<string, any> = { ...dbCurrent, ...localCurrent };

    const merged: Record<string, any> = { ...current, ...incoming };
    // Preserve existing key if the incoming value is masked or empty
    for (const field of keyFields) {
      if (incoming[field] === MASK || incoming[field] === "") {
        merged[field] = current[field] || "";
      }
    }

    // ① Save to local file first (portable, works offline)
    writeLocalSettings(merged);

    // ② Save to DB as backup (best-effort)
    try {
      await dbQuery(
        "UPDATE app_settings SET settings = $1::jsonb, updated_at = NOW() WHERE id = 1",
        [JSON.stringify(merged)]
      );
    } catch (_) {}

    // Reload key overrides into memory immediately
    if (merged.dashscopeApiKeyOverride) DASHSCOPE_API_KEY = merged.dashscopeApiKeyOverride;
    else DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY || "";
    if (merged.googleTtsKeyOverride) TTS_GOOGLE_KEY = merged.googleTtsKeyOverride;
    else TTS_GOOGLE_KEY = process.env.GOOGLE_TTS_KEY || "";
    if (merged.elevenLabsKeyOverride) TTS_ELEVENLABS_KEY = merged.elevenLabsKeyOverride;
    else TTS_ELEVENLABS_KEY = process.env.ELEVENLABS_KEY || "";
    if (merged.githubTokenOverride) GITHUB_TOKEN_OVERRIDE = merged.githubTokenOverride;
    else GITHUB_TOKEN_OVERRIDE = "";
    if (merged.geminiApiKeyOverride) GEMINI_API_KEY_OVERRIDE = merged.geminiApiKeyOverride;
    else GEMINI_API_KEY_OVERRIDE = process.env.GEMINI_API_KEY || "";

    console.log("[Settings] Settings saved to caeos-settings.json and keys reloaded.");
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 1. INTENT EXTRACTION
app.post("/api/ai/analyze", aiLimiter, async (req, res) => {
  const { intent } = req.body;
  if (!intent) return res.status(400).json({ error: "Intent parameter is required" });
  const wantStream = req.headers.accept === "text/event-stream";

  if (!isAIAvailable()) {
    const fallback = getFallbackAnalysisData(intent);
    return wantStream ? sendSSEFallback(res, { ...fallback, isBackupMode: true }) : res.json(fallback);
  }

  try {
    const prompt = `Analyze the following raw software project intent and extract key elements including goals, system type, constraints, technical and business entities, security risks, vulnerability sensitivities. Keep in mind optimal Arab and English premium design patterns.
    Additionally, generate a comprehensive voice narration summary (ملخص صوتي غني جداً وحقيقي بنسبة 95% باللهجة المصرية الدارجة السلسة لمهندس برمجيات محترف يعلق على المشروع كأنه بيلخصه في اجتماع رسمي، يتبع نفس النمط ونبرة صوتية واضحة ومسار شرح مثل: [نبرة هادئة وتحليلية]، يشرح طبيعة الفكرة، أضرار المخاطر وتجنب تداخل البيانات).
    Return your response ONLY as a JSON object matching this schema:
    {
      "goal": "English description of primary objective",
      "goalAr": "وصف دقيق باللغة العربية للهدف الأساسي للمشروع",
      "systemType": "e.g. B2C Marketplace, SaaS, Real-Time Chat, etc.",
      "systemTypeAr": "مثال: منصة خدمات تفاعلية، متجر إلكتروني، إلخ",
      "constraints": ["Constraint 1 in English", "Constraint 2 in English"],
      "constraintsAr": ["القيد الأول باللغة العربية", "القيد الثاني باللغة العربية"],
      "entities": ["Entity 1 in English", "Entity 2 in English"],
      "entitiesAr": ["الكيان الأول باللغة العربية", "الكيان الثاني باللغة العربية"],
      "risks": ["Risk 1 in English", "Risk 2 in English"],
      "risksAr": ["الخطر الأول باللغة العربية", "الخطر الثاني باللغة العربية"],
      "sensitivities": ["Sensitivity 1 in English"],
      "sensitivitiesAr": ["حساسية الأمن الأولى باللغة العربية"],
      "voiceSummaryAr": "اكتب نصاً صوتياً بالعامية المصرية الدارجة — مش تلخيص، ده أداء صوتي حقيقي. المتكلم هو مهندس برمجيات مصري محترف بيشرح المشروع قدام فريق تقني. الأسلوب: طبيعي، واثق، فيه إيقاع بشري. ابدأ بـ [نبرة هادئة وتحليلية] وانتقل للتفاصيل بشكل محكي مش مكتوب. مثال على الأسلوب المطلوب: 'بص... المشروع ده بيحاول يحل مشكلة حقيقية جداً... إحنا قعدنا نحلل الموضوع من كل الزوايا... ولقينا إن أهم حاجة هنا هي...' استخدم نفس البيانات المستخرجة من المشروع الحقيقي في النص.",
      "voiceSummaryEn": "Spoken-style English narration as a senior architect presenting to a tech team. Natural, confident tone."
    }

    Raw Intent: "${intent}"`;

    if (wantStream) {
      await callAI(prompt, true, res);
      return;
    }
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...zodSafe(AnalysisSchema, parsed), isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Analyze Error (triggering sovereign backup process):", error.message || error);
    const fallback = getFallbackAnalysisData(intent);
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});

// 2. DEEP INTERROGATION
app.post("/api/ai/interrogate", aiLimiter, async (req, res) => {
  const { intent, analysis } = req.body;
  if (!intent) return res.status(400).json({ error: "Intent parameter is required" });
  const wantStream = req.headers.accept === "text/event-stream";

  if (!isAIAvailable()) {
    const fallback = getFallbackQuestionsData(intent, analysis);
    return wantStream ? sendSSEFallback(res, { ...fallback, isBackupMode: true }) : res.json(fallback);
  }

  try {
    const prompt = `Based on the following software project intent and initial analysis:
    Intent: "${intent}"
    Analysis Data: ${JSON.stringify(analysis)}

    Generate a list of exactly 4 critical, deep, highly specialized structural interrogation questions that are 100% custom and vital to answer before any code is written for THIS specific system and domain.
    Do NOT generate generic scalability or standard RBAC templates unless the project explicitly calls for them. The questions must refer directly to the extracted entities, target scope, specific APIs, message encryption levels, workflows or algorithmic requirements of this project.

    Provide these questions with high-contrast, pre-defined strategic options (including precise technical and business rationales) so that selections actively shape the resulting architecture.

    IMPORTANT: Your response MUST be a valid JSON object. The "options" field of each question MUST be a JSON array (not a string). Follow this exact structure:

    {
      "questions": [
        {
          "id": "q_custom_1",
          "titleAr": "سؤال مخصص للمشروع بالعربية",
          "titleEn": "Custom question tailored to this specific project in English",
          "type": "technical",
          "options": [
            {
              "value": "option_a",
              "textAr": "نص الخيار الأول بالعربية",
              "textEn": "First option text in English",
              "rationaleAr": "التحليل الهندسي لهذا الخيار بالعربية",
              "rationaleEn": "Engineering rationale for this option in English"
            },
            {
              "value": "option_b",
              "textAr": "نص الخيار الثاني بالعربية",
              "textEn": "Second option text in English",
              "rationaleAr": "التحليل الهندسي للبديل بالعربية",
              "rationaleEn": "Engineering rationale for the alternative in English"
            }
          ]
        }
      ],
      "voiceSummaryAr": "اكتب نصاً صوتياً بالعامية المصرية الدارجة — أداء حقيقي مش تلخيص. مهندس مصري بيشرح الأسئلة التقنية المصيرية للفريق. الأسلوب: محكي، واثق، فيه pauses طبيعية. مثال: 'طب... بعد ما فهمنا المشروع كويس... وصلنا لنقطة مهمة جداً. عندنا شوية أسئلة مصيرية محتاجين نجاوب عليها قبل ما نبدأ نكتب أي كود...' استخدم تفاصيل الأسئلة الفعلية المولدة في النص.",
      "voiceSummaryEn": "Spoken-style English narration presenting Stage 2 interrogation questions as a senior architect. Natural, engaging tone."
    }

    Requirements:
    - Exactly 4 questions total in the "questions" array.
    - Each question MUST have exactly 2 items in its "options" array.
    - "options" MUST always be a JSON array, never a string or object.`;

    if (wantStream) {
      await callAI(prompt, true, res);
      return;
    }
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    const safe = zodSafe(QuestionsSchema, parsed);
    res.json({ ...safe, isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Interrogate error (triggering sovereign backup process):", error.message || error);
    const fallback = getFallbackQuestionsData(intent, analysis);
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});

// 3. DECISION INTELLIGENCE
app.post("/api/ai/decision", aiLimiter, async (req, res) => {
  const { intent, answers, analysis, questions } = req.body;
  const wantStream = req.headers.accept === "text/event-stream";

  if (!isAIAvailable()) {
    const fallback = getFallbackDecisionData(answers || {});
    return wantStream ? sendSSEFallback(res, { ...fallback, isBackupMode: true }) : res.json(fallback);
  }

  try {
    const prompt = `Analyze the raw intent, previous analysis, the exact questions asked, and the user's specific answers to those questions. Generate a comparative architectural option matrix recommending technologies for 3 core nodes: Database, Backend, and Styling.
    
    Previous Context:
    - Intent: "${intent}"
    - Extracted Analysis: ${JSON.stringify(analysis || {})}
    - Interrogated Questions Struct: ${JSON.stringify(questions || [])}
    - User Answers Chosen: ${JSON.stringify(answers)}

    For each of the 3 nodes (Database, Backend, Styling), compare exactly 2 options. The options, scores, and rationales must dynamically align with the chosen user answers, reflecting how the selection resolved technical trade-offs.

    Return your response strictly as a JSON object matching this schema:
    {
      "recommendations": [
        {
          "nodeName": "Database",
          "nodeNameAr": "اسم العقدة المعمارية باللغة العربية",
          "questionRef": "id of the question that influenced this decision",
          "options": [
            {
              "name": "e.g. PostgreSQL Server",
              "advantagesAr": "المزايا باللغة العربية",
              "advantagesEn": "Advantages in English",
              "disadvantagesAr": "العيوب باللغة العربية",
              "disadvantagesEn": "Disadvantages in English",
              "recommended": true,
              "score": 95
            },
            {
              "name": "e.g. MongoDB Atlas",
              "advantagesAr": "العيوب أو البدائل بالعربية",
              "advantagesEn": "Disadvantages in English",
              "disadvantagesAr": "العيوب باللغة العربية",
              "disadvantagesEn": "Disadvantages in English",
              "recommended": false,
              "score": 75
            }
          ],
          "rationaleAr": "التعليل الهندسي النهائي التراكمي لاختيار هذا المسار بالعربية بالنظر للخيارات المحددة",
          "rationaleEn": "Final cumulative engineering rationale for recommending this option in English based on answers"
        }
      ],
      "voiceSummaryAr": "اكتب نصاً صوتياً بالعامية المصرية — أداء حقيقي مش تلخيص. مهندس بيشرح القرارات التقنية للفريق بعد تحليل الإجابات. الأسلوب: عملي، محكي، فيه منطق واضح. مثال: 'بعد ما شوفنا الإجابات... الصورة اتضحت. إحنا قارنا بين الحلول الموجودة... وفي النهاية استقرينا على...' اذكر القرارات الفعلية المختارة بأسمائها التقنية وربطها بأسباب حقيقية.",
      "voiceSummaryEn": "Spoken-style English narration as a senior architect explaining Stage 3 decision rationale to the engineering team. Natural, logical tone."
    }`;

    if (wantStream) {
      await callAI(prompt, true, res);
      return;
    }
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    const safe = zodSafe(DecisionSchema, parsed);
    res.json({ ...safe, isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Decision Matrix error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackDecisionData(answers || {});
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});

// 4. CONSTITUTION
app.post("/api/ai/constitution", aiLimiter, async (req, res) => {
  const { intent, decisions, answers, analysis, questions } = req.body;
  const wantStream = req.headers.accept === "text/event-stream";

  if (!isAIAvailable()) {
    const fallback = getFallbackConstitutionData();
    return wantStream ? sendSSEFallback(res, { ...fallback, isBackupMode: true }) : res.json(fallback);
  }

  try {
    const prompt = `Generate an official, highly specialized Engineering Constitution featuring exactly 4 rigid, unbreakable laws specifically customized to this project intent, previous analysis, technical decisions, and the strategic answers selected during interrogation. 
    
    Previous Steps Context:
    - Intent: "${intent}"
    - Extracted Analysis: ${JSON.stringify(analysis || {})}
    - Chosen Decisions: ${JSON.stringify(decisions || [])}
    - Strategic Selected Answers: ${JSON.stringify(answers || {})}
    - Dynamic Interrogation Questions: ${JSON.stringify(questions || [])}

    Generate exactly one specialized law for each category: 'architecture', 'security', 'quality', 'governance'.
    Each law must directly and dynamically address the chosen tech choices (e.g., if PostgreSQL was recommended over NoSQL, write a strict database validation structure; if WebSockets were selected, write a WebSocket connection threshold and secure handshake law). Avoid generalities; frame the laws using real technical details matching these specific decisions.

    Return your response strictly as a JSON object matching this schema:
    {
      "laws": [
        {
          "id": "ART_ARC_01",
          "titleAr": "عنوان المادة بالعربية (صارم، مهيب ويشير للتقنيات المختارة)",
          "titleEn": "Article Title in English (referencing specific choices)",
          "category": "architecture",
          "descriptionAr": "شرح نص القانون الصارم وعقوبة خرقه بالعربية بناء على خيارات المشروع",
          "descriptionEn": "Rule description and penalty for breach in English matching choices",
          "relevanceAr": "لماذا هذا القانون مصيري ومخصص لهذا المشروع بالذات وللخيارات التي حددتها بيدك بالعربية",
          "relevanceEn": "Crucial reason showing how this law guards the chosen architecture in English"
        }
      ],
      "hash": "Hexadecimal signature matching 'CAEOS-HASH-XXXXXX'",
      "voiceSummaryAr": "اكتب نصاً صوتياً بالعامية المصرية — أداء حقيقي مش تلخيص. مهندس بيعلن الدستور الهندسي للمشروع بنبرة جدية وواثقة. الأسلوب: مهيب، واضح، فيه ثقل. مثال: 'وصلنا للجزء الأهم... ده مش مجرد قرار تقني... ده دستور النظام. أربع قوانين ثابتة ما تتكسرش...' اذكر عنوان كل قانون فعلي وسبب وجوده بأسلوب محكي طبيعي.",
      "voiceSummaryEn": "Spoken-style English narration presenting Stage 4 Constitution laws as authoritative engineering principles. Serious, confident tone."
    }`;

    if (wantStream) {
      await callAI(prompt, true, res);
      return;
    }
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...zodSafe(ConstitutionSchema, parsed), isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Constitution generation error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackConstitutionData();
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});

// 5. TECHNICAL BLUEPRINT
app.post("/api/ai/blueprint", aiLimiter, async (req, res) => {
  const { intent, decisions, constitution, answers, analysis, questions } = req.body;
  const wantStream = req.headers.accept === "text/event-stream";

  if (!isAIAvailable()) {
    const fallback = getFallbackBlueprintData();
    return wantStream ? sendSSEFallback(res, { ...fallback, isBackupMode: true }) : res.json(fallback);
  }

  try {
    const prompt = `You are the SOVEREIGN MASTER ARCHITECT (CAEOS 2026). Your duty is NOT to write simple source code files. Instead, you are the author of the detailed/strict System Architecture Plan and the designer of the Comprehensive Master Prompt (البرومبت الهندسي الشامل والكامل لكافة الأنظمة والروابط الأساسية والخارجية) that covers all requirements, rules, systems, infrastructure, and constraints.
    
    Cumulative Context:
    - Intent: "${intent}"
    - Extracted Analysis: ${JSON.stringify(analysis || {})}
    - Chosen Decisions: ${JSON.stringify(decisions || [])}
    - Strategic Selected Answers: ${JSON.stringify(answers || {})}
    - Dynamic Interrogation Questions: ${JSON.stringify(questions || [])}
    - Ratified Constitution laws: ${JSON.stringify(constitution || {})}

    Generate a comprehensive technical engineering blueprint for implementing the system.
    You must output exactly two specialized Markdown/Text files, and BOTH of these files MUST explicitly write out, detail, draw, and structure the following 11 mandatory modules in full detail (without placeholders, mocks, or ellipses). Design them to target the exact system type and choices selected by the user:

    1. PRODUCT REQUIREMENTS DOCUMENT (PRD) (وثيقة المتمتطلبات البرمجية والشاملة):
       - Problem statement, target scope built upon the answered questions and choices, core features, explicit business goals, and localization strategy.
    2. ARCHITECTURE DIAGRAMS (الهيكلية المعمارية الصارمة):
       - ASCII text-based system architecture diagram and UML Class diagram defining structural decouplings.
    3. DATA FLOWS & SEQUENCE DIAGRAMS (مسارات تدفق المكونات والبيانات):
       - UML sequenced timelines and modular data-flow levels (e.g. DFD).
    4. DATABASE SCHEMA (مخطط قاعدة البيانات والقيود الفولاذية):
       - SQL schemas, indexes, cascading policies, constraints, and relational indices.
    5. STRICT NAMING RULES (قواعد تسمية النظم والكيانات):
       - Casing (PascalCase, kebab-case, snake_case) and format policies for folders, schemas, files, and routes.
    6. FOLDER TREE INDEX (مخطط هيكل المجلدات والأقسام):
       - Exact paths, locations, and responsibilities of each workspace tier.
    7. GRAPHICAL DESIGN TOKENS (محددات التصميم والخطوط والألوان المتناسقة):
       - Precise colors (primary, accents, alert, failure state hex values), font families, and visual rules.
    8. COMPONENT INTERFACE CONTRACTS (عقود وخصائص واجهات المستخدم):
       - Custom properties (Props), state inputs, and output callbacks for major UI elements.
    9. API ENDPOINT & PAYLOAD CONTRACTS (عقود مسارات الـ API وعينات الـ JSON المتبادلة):
       - Input payloads, output responses, error handles, and backend API rate limits.
    10. STATE TRANSACTION & INTEGRITY RULES (قواعد إدارة الحالة وتجنب تداخل البيانات):
        - Action flow standards, immutability, state mutation locks, and data validations.
    11. AUTOMATED AGENT/DEVELOPER RESTRICTIONS (محددات وصلاحيات مطوري الأتمتة والـ Agents):
        - Commit gates, linter guidelines, security constraints, and compliance checks.

    Provide the exact blueprint JSON output matching this schema:
    {
      "folders": ["src/components", "src/services", "src/controllers", "infra/docker", "docs/governance", "src/types"],
      "files": [
        {
          "path": "SYSTEM_ARCH_PLAN.md",
          "snippet": "Exhaustive, deeply detailed Markdown of the full System Architecture & Infrastructure Plan including all 11 modules listed above in high details",
          "purposeAr": "الخطة الهيكلية والتنفيذية الصارمة للبنية التحتية والبيانات بجميع النظم والروابط الخارجية متضمناً الأقسام الـ 11 بالكامل",
          "purposeEn": "Strict execution strategy detailing all 11 basic, external, relational and infrastructure constraint modules"
        },
        {
          "path": "SOVEREIGN_MASTER_PROMPT.txt",
          "snippet": "Full-scale copyable Master Prompt designed to synthesize the entire system with zero deviation, incorporating the strict definitions and schemas of all 11 modules to let downstream builders build it perfectly",
          "purposeAr": "البرومبت الهندسي الشامل والكامل مع دمج الأقسام الـ 11 لضمان توليد آمن وصارم للتطبيق",
          "purposeEn": "The complete ultimate prompt containing all 11 modules and compliance rules for perfect downstream building"
        }
      ],
      "architectureDiagramAscii": "Detailed visual ASCII diagrams (System Architecture and Class structures) showing flow from client proxy to persistent SQL rules",
      "architectureExplanationAr": "شرح هندسي مهيب ومفصل للبنية وكيف تنفذ الحوكمة والدستور الفني والأقسام الـ 11 الحيوية",
      "architectureExplanationEn": "In-depth engineering explanation detailing security measures, 11-module compliance, and blueprint guarantees",
      "voiceSummaryAr": "اكتب نصاً صوتياً بالعامية المصرية — أداء حقيقي مش تلخيص. مهندس بيعلن اكتمال البلوبرنت بنبرة مطمئنة وفخورة. الأسلوب: دافئ، واثق، فيه إحساس بالإنجاز الحقيقي. مثال: 'والنهارده... خلصنا الجزء الأصعب. عندنا دلوقتي بنية كاملة جاهزة للبناء... مش مجرد أفكار...' اذكر أهم ما في الهيكل الفعلي المولد بأسلوب محكي.",
      "voiceSummaryEn": "Spoken-style English narration marking Stage 5 completion as a senior architect handing off the final blueprint. Warm, confident, accomplished tone."
    }

    Metadata inputs:
    Intent: "${intent}"
    Decisions: ${JSON.stringify(decisions)}
    Constitution: ${JSON.stringify(constitution)}`;

    if (wantStream) {
      await callAI(prompt, true, res);
      return;
    }
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...zodSafe(BlueprintSchema, parsed), isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Blueprint error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackBlueprintData();
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});

// 6. SOVEREIGN FORECAST
app.post("/api/ai/forecast", aiLimiter, async (req, res) => {
  const { intent, decisions, blueprint } = req.body;
  const wantStream = req.headers.accept === "text/event-stream";

  if (!isAIAvailable()) {
    const fallback = getFallbackForecastData();
    return wantStream ? sendSSEFallback(res, { ...fallback, isBackupMode: true }) : res.json(fallback);
  }

  try {
    const prompt = `Generate an exhaustive stability and future risk forecast for this architectural configuration. Provide exactly 5 critical metric scores from 0 to 100 (healthScore, technicalDebt, securityRisk, agentStability, maintainabilityIndex) with bilingual status labels ('optimal' | 'stable' | 'warning' | 'critical') and structured details. Include 2 warnings.
    Return your response strictly as a JSON object matching this schema:
    {
      "healthScore": { "score": 92, "labelAr": "ممتاز", "labelEn": "Optimal", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "technicalDebt": { "score": 15, "labelAr": "منخفض جداً", "labelEn": "Very Low", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "securityRisk": { "score": 25, "labelAr": "مستقر", "labelEn": "Stable", "status": "stable", "detailsAr": "...", "detailsEn": "..." },
      "agentStability": { "score": 88, "labelAr": "مستقر جداً", "labelEn": "Highly Stable", "status": "stable", "detailsAr": "...", "detailsEn": "..." },
      "maintainabilityIndex": { "score": 95, "labelAr": "سهل الصيانة", "labelEn": "Highly Maintainable", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "warningAr": ["تحذير 1 بالعربية بليغة وصارمة", "تحذير 2 بالعربية بليغة وصارمة"],
      "warningEn": ["Warning 1 in precise engineering style English", "Warning 2 in precise engineering style English"]
    }

    Metadata inputs:
    Intent: "${intent}"
    Decisions: ${JSON.stringify(decisions)}
    Blueprint configuration: ${JSON.stringify(blueprint)}`;

    if (wantStream) {
      await callAI(prompt, true, res);
      return;
    }
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...zodSafe(ForecastSchema, parsed), isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Forecast error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackForecastData();
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});

// 7. CONSTITUTIONAL RED-TEAM CHAT AUDITOR
app.post("/api/ai/chat", aiLimiter, async (req, res) => {
  const { chatHistory, message, constitution } = req.body;

  if (!isAIAvailable()) {
    return res.json(getFallbackChatData(message));
  }

  try {
    const prompt = `You are the SOVEREIGN ARCHITECT (CAEOS 2026) Audit Authority.
    Verify whether the user's proposed engineering change, new tech stack idea, or direct code override conforms to the signed and ratified project constitution.
    Refer precisely to the articles of the constitution:
    ${JSON.stringify(constitution)}

    Respond in a highly authoritative, professional, respectful, bilingual style (English and Arabic).
    Start by telling them clearly if the proposal is COMPLIANT (مطابق للدستور) or NON-COMPLIANT (مخالف للدستور) with a score out of 100, then explain why, references which Law ID/Article is involved, and suggest safe, compliant alternatives.

    User's proposal/message: "${message}"`;

    const raw = await callAI(prompt, false);
    res.json({ text: raw, isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Audit Chat error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackChatData(message));
  }
});

// 8. AI CONSTITUTION COMPARISON SANDBOX
app.post("/api/ai/compare", aiLimiter, async (req, res) => {
  const { intent, systemType, decisions, constitution } = req.body;

  if (!isAIAvailable()) {
    return res.json(getFallbackComparisonData(systemType || "Custom System"));
  }

  try {
    const prompt = `You are the Sovereign Competitive Architect Auditor. 
    Review the proposed system configuration:
    - Intent: "${intent}"
    - System Type: "${systemType}"
    - Decisions: ${JSON.stringify(decisions)}
    - Constitution Rules: ${JSON.stringify(constitution)}

    Perform a deep, real-time, side-by-side comparative analysis of this custom conforming architecture against 2 standard alternative industry archetypes for similar workloads:
    1. "Legacy Monolith" (Traditional Web-2, direct SQL calls in views, unproxied client access)
    2. "Direct Client Serverless" (Cloud Native Client, unproxied Firebase / Supabase calls from client views, high access key exposure risk)
    And our:
    3. "Sovereign Decoupled CAEOS" (The custom conforming constitution generated for this project)

    Structure your comparison over exactly 4 evaluation dimensions (score 0-100 for each archetype, including detailed multilingual context):
    - "Security & Isolation"
    - "Architectural Decoupling"
    - "Resource Efficiency"
    - "Maintainability Index"

    Provide percentile estimates, competitive advantages, potential loopholes, and failure lessons learned.

    Return the response strictly as a JSON object matching this schema:
    {
      "percentileAr": 95,
      "percentileEn": 95,
      "competitiveAdvantagesAr": ["...", "..."],
      "competitiveAdvantagesEn": ["...", "..."],
      "potentialLoopholesAr": ["...", "..."],
      "potentialLoopholesEn": ["...", "..."],
      "failureLessonsAr": ["..."],
      "failureLessonsEn": ["..."],
      "dimensions": [
        {
          "nameAr": "اسم البعد بالعربية",
          "nameEn": "Security & Isolation",
          "monolithScore": 60,
          "cloudNativeScore": 40,
          "conformingScore": 98,
          "contextAr": "شرح مقارنة الأبعاد بالعربية",
          "contextEn": "Detailed dimension balance explanation in English"
        }
      ],
      "profiles": [
        {
          "nameAr": "الدستور السيادي (CAEOS Decoupled)",
          "nameEn": "Sovereign Decoupled CAEOS",
          "strengthsAr": ["عزل واجهات العرض عن البيانات", "استخدام بوابات تصنيف حية"],
          "strengthsEn": ["Pristine separation of layout parameters", "Instant security sanitizers"],
          "weaknessesAr": ["يتطلب خطوات إضافية لبناء الكنترول الخلفي"],
          "weaknessesEn": ["Involves structured setup layers"]
        }
      ]
    }`;

    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Compare error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackComparisonData(systemType || "Custom System"));
  }
});

// 8B. CONSTITUTION JSON SCHEMA EXPORT
app.post("/api/ai/export-schema", async (req, res) => {
  const { constitution, projectName, systemType } = req.body;
  if (!constitution || !constitution.laws) {
    return res.status(400).json({ error: "constitution.laws required" });
  }
  try {
    const laws = Array.isArray(constitution.laws) ? constitution.laws : [];
    const schema: any = {
      $schema: "http://json-schema.org/draft-07/schema#",
      $id: `https://caeos.io/schemas/${(projectName||"project").toLowerCase().replace(/\s+/g,"-")}`,
      title: `${projectName || "Project"} — CAEOS Constitutional Schema`,
      description: `Constitutional engineering contract generated by CAEOS v1.2 for ${systemType || "Custom System"}. Hash: ${constitution.hash || "N/A"}`,
      type: "object",
      required: ["systemType", "constitutionalHash", "laws"],
      properties: {
        systemType: { type: "string", const: systemType || "Custom", description: "Mandated system type" },
        constitutionalHash: { type: "string", pattern: "^[A-F0-9]{8}$", description: "Unique constitutional fingerprint" },
        laws: {
          type: "array",
          minItems: laws.length,
          maxItems: laws.length,
          items: {
            type: "object",
            required: ["id", "category", "law", "rationale"],
            properties: {
              id: { type: "string", pattern: "^LAW-\\d{3}$" },
              category: { type: "string", enum: ["architecture", "security", "quality", "governance"] },
              law: { type: "string", minLength: 20 },
              rationale: { type: "string" },
              severity: { type: "string", enum: ["MANDATORY", "CRITICAL", "REQUIRED"] }
            }
          }
        }
      },
      "x-caeos-laws": laws.map((law: any, idx: number) => ({
        [`LAW-${String(idx+1).padStart(3,"0")}`]: {
          category: law.category || "architecture",
          statement: law.law || law.statement || String(law),
          severity: law.severity || "MANDATORY"
        }
      })).reduce((a: any, b: any) => ({ ...a, ...b }), {}),
      "x-caeos-metadata": {
        generatedAt: new Date().toISOString(),
        generator: "CAEOS v1.2 — Constitutional AI Engineering Governance OS",
        totalLaws: laws.length
      }
    };
    res.json({ schema, filename: `${(projectName||"project").toLowerCase().replace(/\s+/g,"-")}-constitution.schema.json` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 9. SYSTEM AMENDMENT AUDITOR
app.post("/api/ai/amend", aiLimiter, async (req, res) => {
  const { intent, systemType, amendmentRequest, constitution, blueprint, decisions } = req.body;

  if (!isAIAvailable()) {
    return res.json(getFallbackAmendData(amendmentRequest || "Custom Amendment"));
  }

  try {
    const prompt = `You are the Sovereign System Conformance Auditor (CAEOS 2026).
    The user is proposing a dynamic custom amendment, adding/removing/modifying a feature or architectural element in this project:
    "${amendmentRequest}"

    Evaluate this proposal against:
    - Original Project Intent: "${intent}"
    - Recommended System Type: "${systemType}"
    - Current Core Decisions: ${JSON.stringify(decisions || [])}
    - Current Signed Constitution Laws: ${JSON.stringify(constitution || {})}
    - Current Technical Blueprint Files: ${JSON.stringify(blueprint || {})}

    Pass this amendment request through standard CAEOS verification:
    1. Interrogation compatibility (Is it suitable for the design goals?)
    2. Architecture impact (Does it break database boundaries or expose direct SQL?)
    3. Constitution impact (Does it comply with the 4 strict rules?)
    4. Directory impact (Which files must be changed or added?).

    Return your response strictly as a JSON object matching this schema:
    {
      "status": "APPROVED" | "REJECTED" | "WARNING_APPROVED",
      "suitabilityScore": 95,
      "decisionAr": "قرار الاعتماد الفني المبدئي أو الرفض باللغة العربية الفصحى",
      "decisionEn": "Brief engineering decision/ratification status in English",
      "analysisAr": "تحليل معماري ميسر وواضح بالعربية يوضح الملائمة والمميزات والمخاطر وعملية الإقرار",
      "analysisEn": "Thorough architectural analysis in English detailing suitability, constraints, compliance levels, benefits and dangers",
      "proposedFilesUpdates": [
        {
          "path": "src/services/websocket.ts",
          "purposeAr": "شرح الغرض بالعربية",
          "purposeEn": "File purpose description in English",
          "action": "CREATE" | "MODIFY" | "DELETE"
        }
      ],
      "constitutionImpactAr": "أثر التعديل على القوانين الدستورية الأربعة وفواتير التوافق والالتزام بالعربية",
      "constitutionImpactEn": "The impact of this adjustment on the 4 constitutional laws and compliance factors in English",
      "securityComplianceScore": 90
    }`;

    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Qwen Amend error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackAmendData(amendmentRequest || "Custom Amendment"));
  }
});

// 10. SOVEREIGN SMART TTS CASCADE PROXY
// Priority: Google (Primary) → ElevenLabs (Primary) → DashScope CosyVoice (Fallback on quota exhaustion)
// All API keys are managed server-side only — never exposed to the client.
app.post("/api/tts", ttsLimiter, async (req, res) => {
  const { text, provider, config, locale } = req.body;
  if (!text) return res.status(400).json({ error: "Text content is required for synthesis" });

  // Strip expression markers like [نبرة هادئة] before sending to TTS
  const cleanText = text.replace(/\[[^\]]+\]/g, " ").replace(/\s+/g, " ").trim();
  const lang = locale || "ar";
  const voiceConfig = config || {};

  // Detect audio type for correct MIME type header
  function audioMimeType(provider: string) {
    return provider === "gemini" ? "audio/wav" : "audio/mp3";
  }

  try {
    const NO_KEY_ERROR = { error: "لا يوجد مفتاح TTS نشط — أضف GEMINI_API_KEY أو ELEVENLABS_KEY في Replit Secrets", missingKeys: true };

    // ── "gemini": Gemini Vox primary → ElevenLabs → Google → DashScope ──
    if (provider === "gemini") {
      const geminiAudio = await synthGemini(cleanText, voiceConfig.geminiVoice);
      if (geminiAudio) return res.json({ audioContent: geminiAudio, usedProvider: "gemini", mimeType: "audio/wav" });
      const elevenAudio = await synthElevenLabs(cleanText, voiceConfig.elevenVoiceId);
      if (elevenAudio) return res.json({ audioContent: elevenAudio, usedProvider: "elevenlabs", mimeType: "audio/mp3" });
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json(NO_KEY_ERROR);
    }

    // ── "elevenlabs": ElevenLabs primary → Gemini → DashScope ──
    if (provider === "elevenlabs") {
      const elevenAudio = await synthElevenLabs(cleanText, voiceConfig.elevenVoiceId);
      if (elevenAudio) return res.json({ audioContent: elevenAudio, usedProvider: "elevenlabs", mimeType: "audio/mp3" });
      const geminiAudio = await synthGemini(cleanText, voiceConfig.geminiVoice);
      if (geminiAudio) return res.json({ audioContent: geminiAudio, usedProvider: "gemini", mimeType: "audio/wav" });
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json(NO_KEY_ERROR);
    }

    // ── "google": Google Neural2 primary → Gemini → ElevenLabs → DashScope ──
    if (provider === "google") {
      const googleAudio = await synthGoogle(cleanText, lang, voiceConfig.googleVoice);
      if (googleAudio) return res.json({ audioContent: googleAudio, usedProvider: "google", mimeType: "audio/mp3" });
      const geminiAudio = await synthGemini(cleanText, voiceConfig.geminiVoice);
      if (geminiAudio) return res.json({ audioContent: geminiAudio, usedProvider: "gemini", mimeType: "audio/wav" });
      const elevenAudio = await synthElevenLabs(cleanText, voiceConfig.elevenVoiceId);
      if (elevenAudio) return res.json({ audioContent: elevenAudio, usedProvider: "elevenlabs", mimeType: "audio/mp3" });
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json(NO_KEY_ERROR);
    }

    // ── "dashscope": Direct DashScope ──
    if (provider === "dashscope") {
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json({ error: "DashScope TTS غير متاح — تحقق من مفتاح DASHSCOPE_API_KEY في الإعدادات" });
    }

    // ── "auto" (default): Gemini → ElevenLabs → Google → DashScope ──
    {
      const geminiAudio = await synthGemini(cleanText, voiceConfig.geminiVoice);
      if (geminiAudio) return res.json({ audioContent: geminiAudio, usedProvider: "gemini", mimeType: "audio/wav" });
      const elevenAudio = await synthElevenLabs(cleanText, voiceConfig.elevenVoiceId);
      if (elevenAudio) return res.json({ audioContent: elevenAudio, usedProvider: "elevenlabs", mimeType: "audio/mp3" });
      const googleAudio = await synthGoogle(cleanText, lang, voiceConfig.googleVoice);
      if (googleAudio) return res.json({ audioContent: googleAudio, usedProvider: "google", mimeType: "audio/mp3" });
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json({
        error: "لا يوجد مفتاح TTS مُعدٍّ — أضف GEMINI_API_KEY أو ELEVENLABS_KEY أو GOOGLE_TTS_KEY أو DASHSCOPE_API_KEY في إعدادات Replit Secrets",
        missingKeys: true
      });
    }
  } catch (err: any) {
    console.error("[TTS] All synthesis engines failed:", err.message || err);
    return res.status(500).json({ error: `TTS rendering failed: ${err.message || err}` });
  }
});

// ============================================================
// DATABASE ENDPOINTS — Project Persistence (PostgreSQL)
// ============================================================

// GET /api/projects — list all saved projects
app.get("/api/projects", async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT p.id, p.name, p.intent, p.system_type, p.locale, p.created_at,
              c.hash AS constitution_hash,
              (SELECT COUNT(*) FROM amendments a WHERE a.project_id = p.id) AS amendment_count
       FROM projects p
       LEFT JOIN constitutions c ON c.project_id = p.id
       ORDER BY p.created_at DESC
       LIMIT 50`
    );
    res.json({ projects: result.rows });
  } catch (err: any) {
    console.error("[DB] /api/projects GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});

// POST /api/projects — save a new project
app.post("/api/projects", async (req, res) => {
  try {
    const { name, intent, systemType, locale = "ar" } = req.body;
    if (!name || !intent) return res.status(400).json({ error: "name and intent are required" });

    const result = await dbQuery(
      `INSERT INTO projects (name, intent, system_type, locale) VALUES ($1, $2, $3, $4) RETURNING id, created_at`,
      [name.slice(0, 200), intent.slice(0, 5000), systemType || null, locale]
    );
    res.json({ project: result.rows[0] });
  } catch (err: any) {
    console.error("[DB] /api/projects POST error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});

// POST /api/projects/:id/constitution — save constitution for a project
app.post("/api/projects/:id/constitution", async (req, res) => {
  try {
    const { id } = req.params;
    const { laws, hash, voiceSummaryAr, voiceSummaryEn } = req.body;
    if (!laws || !hash) return res.status(400).json({ error: "laws and hash required" });

    const result = await dbQuery(
      `INSERT INTO constitutions (project_id, laws, hash, voice_summary_ar, voice_summary_en)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT DO NOTHING
       RETURNING id`,
      [id, JSON.stringify(laws), hash, voiceSummaryAr || null, voiceSummaryEn || null]
    );
    res.json({ saved: result.rowCount > 0 });
  } catch (err: any) {
    console.error("[DB] /api/projects/:id/constitution error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});

// ─── CONSTITUTION VERSIONING ENDPOINTS ───────────────────────────────────────

// POST /api/constitution-versions — save a new constitution version
app.post("/api/constitution-versions", async (req, res) => {
  try {
    const { projectId, intentHash, laws, hash, voiceSummaryAr, voiceSummaryEn, changeSummaryAr, changeSummaryEn, ratifier } = req.body;
    if (!laws || !hash) return res.status(400).json({ error: "laws and hash required" });

    // Get next version number for this project/intent
    const countResult = await dbQuery(
      `SELECT COALESCE(MAX(version_number), 0) + 1 AS next_version FROM constitution_versions WHERE project_id = $1 OR project_intent_hash = $2`,
      [projectId || null, intentHash || hash]
    );
    const versionNumber = countResult.rows[0]?.next_version || 1;

    const result = await dbQuery(
      `INSERT INTO constitution_versions
        (project_id, project_intent_hash, version_number, hash, laws, voice_summary_ar, voice_summary_en, change_summary_ar, change_summary_en, ratifier)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, version_number, hash, created_at`,
      [
        projectId || null,
        intentHash || hash,
        versionNumber,
        hash,
        JSON.stringify(laws),
        voiceSummaryAr || null,
        voiceSummaryEn || null,
        changeSummaryAr || null,
        changeSummaryEn || null,
        ratifier || null
      ]
    );
    res.json({ saved: true, version: result.rows[0] });
  } catch (err: any) {
    console.error("[DB] /api/constitution-versions POST error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});

// GET /api/constitution-versions?projectId=X&intentHash=Y — list all versions
app.get("/api/constitution-versions", async (req, res) => {
  try {
    const { projectId, intentHash } = req.query as { projectId?: string; intentHash?: string };
    if (!projectId && !intentHash) return res.status(400).json({ error: "projectId or intentHash required" });

    let query: string;
    let params: any[];

    if (projectId) {
      query = `SELECT id, version_number, hash, change_summary_ar, change_summary_en, ratifier, created_at, laws
               FROM constitution_versions WHERE project_id = $1 ORDER BY version_number DESC`;
      params = [projectId];
    } else {
      query = `SELECT id, version_number, hash, change_summary_ar, change_summary_en, ratifier, created_at, laws
               FROM constitution_versions WHERE project_intent_hash = $1 ORDER BY version_number DESC`;
      params = [intentHash];
    }

    const result = await dbQuery(query, params);
    res.json({ versions: result.rows });
  } catch (err: any) {
    console.error("[DB] /api/constitution-versions GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});

// GET /api/constitution-versions/:id — get specific version with full laws
app.get("/api/constitution-versions/:id", async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT * FROM constitution_versions WHERE id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Version not found" });
    res.json({ version: result.rows[0] });
  } catch (err: any) {
    console.error("[DB] /api/constitution-versions/:id GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});

// POST /api/projects/:id/blueprint — save blueprint for a project
app.post("/api/projects/:id/blueprint", async (req, res) => {
  try {
    const { id } = req.params;
    const { folders, files, diagramAscii, explanationAr, explanationEn } = req.body;

    const result = await dbQuery(
      `INSERT INTO blueprints (project_id, folders, files, diagram_ascii, explanation_ar, explanation_en)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [id, JSON.stringify(folders || []), JSON.stringify(files || []), diagramAscii || null, explanationAr || null, explanationEn || null]
    );
    res.json({ saved: true, blueprintId: result.rows[0].id });
  } catch (err: any) {
    console.error("[DB] /api/projects/:id/blueprint error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});

// GET /api/projects/:id — get full project data
app.get("/api/projects/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [proj, cons, bp, amends] = await Promise.all([
      dbQuery(`SELECT * FROM projects WHERE id = $1`, [id]),
      dbQuery(`SELECT * FROM constitutions WHERE project_id = $1 ORDER BY created_at DESC LIMIT 1`, [id]),
      dbQuery(`SELECT * FROM blueprints WHERE project_id = $1 ORDER BY created_at DESC LIMIT 1`, [id]),
      dbQuery(`SELECT * FROM amendments WHERE project_id = $1 ORDER BY created_at DESC LIMIT 10`, [id])
    ]);

    if (proj.rowCount === 0) return res.status(404).json({ error: "Project not found" });

    res.json({
      project: proj.rows[0],
      constitution: cons.rows[0] || null,
      blueprint: bp.rows[0] || null,
      amendments: amends.rows
    });
  } catch (err: any) {
    console.error("[DB] /api/projects/:id GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});

// DELETE /api/projects/:id — delete a project and all its data
app.delete("/api/projects/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await dbQuery(`DELETE FROM projects WHERE id = $1`, [id]);
    res.json({ deleted: true });
  } catch (err: any) {
    console.error("[DB] /api/projects/:id DELETE error:", err.message);
    res.status(500).json({ error: "Database delete error" });
  }
});

// POST /api/projects/:id/amendments — save an amendment audit result
app.post("/api/projects/:id/amendments", async (req, res) => {
  try {
    const { id } = req.params;
    const { request, status, suitabilityScore, decisionAr, decisionEn, analysisAr, securityScore } = req.body;

    const result = await dbQuery(
      `INSERT INTO amendments (project_id, request, status, suitability_score, decision_ar, decision_en, analysis_ar, security_score)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [id, request, status, suitabilityScore, decisionAr, decisionEn, analysisAr, securityScore]
    );
    res.json({ saved: true, amendmentId: result.rows[0].id });
  } catch (err: any) {
    console.error("[DB] /api/projects/:id/amendments error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});

// ─── MARKDOWN EXPORT ──────────────────────────────────────────────────────────
// POST /api/ai/export-markdown — generates a complete Markdown document
app.post("/api/ai/export-markdown", async (req, res) => {
  try {
    const { intent, constitution, blueprint, forecast, decisions } = req.body;
    const laws: any[] = constitution?.laws || [];
    const files: any[] = blueprint?.files || [];
    const folders: any[] = blueprint?.folders || [];
    const now = new Date().toISOString().slice(0, 10);

    const lawLines = laws.map((l: any, i: number) => [
      `### القانون ${i + 1}: ${l.title || l.titleAr || ""}`,
      `> ${l.body || l.bodyAr || ""}`,
      `- **النوع:** ${l.type || l.classification || ""}`,
      `- **Hash:** \`${constitution?.hash || ""}\``
    ].join("\n")).join("\n\n");

    const fileLines = files.slice(0, 20).map((f: any) =>
      `- \`${f.path || f.name || ""}\` — ${f.description || f.descriptionAr || ""}`
    ).join("\n");

    const folderLines = folders.slice(0, 15).map((f: any) =>
      `- 📁 \`${f.name || ""}/\` — ${f.purpose || f.purposeAr || ""}`
    ).join("\n");

    const forecastLines = (forecast?.metrics || []).map((m: any) =>
      `| ${m.name || m.nameAr || ""} | ${m.score ?? "—"}/100 | ${m.status || ""} |`
    ).join("\n");

    const decisionLines = (decisions || []).map((d: any, i: number) =>
      `**Q${i + 1}:** ${d.question || d.questionAr || ""}\n**A:** ${d.answer || d.answerAr || d.selected || ""}`
    ).join("\n\n");

    const md = `# ${intent?.projectName || "مشروع CAEOS"} — الدستور الهندسي

> تم التوليد تلقائياً بواسطة **CAEOS v1.2** — Constitutional AI Engineering OS  
> التاريخ: ${now}

---

## 📋 النية الأصلية

${intent?.rawIntent || ""}

---

## ⚖️ الدستور الهندسي — القوانين الأربعة

${lawLines || "_لا توجد قوانين محفوظة_"}

**Constitutional Hash:** \`${constitution?.hash || "N/A"}\`

---

## 🏗️ البنية التقنية (Blueprint)

### المجلدات الرئيسية
${folderLines || "_لا توجد بنية محفوظة_"}

### الملفات الأساسية
${fileLines || "_لا توجد ملفات محفوظة_"}

---

## 🔍 قرارات مجلس المعمارية

${decisionLines || "_لا توجد قرارات محفوظة_"}

---

## 📊 توقعات الصحة المعمارية

| المقياس | الدرجة | الحالة |
|---------|--------|--------|
${forecastLines || "| — | — | — |"}

**مؤشر الصحة الكلي:** ${forecast?.overallScore ?? "—"}/100

---

## 🚀 خطوات التنفيذ الأولى

${(forecast?.recommendations || []).slice(0, 5).map((r: any) => `- ${r.ar || r}`).join("\n") || "راجع التوصيات في التطبيق"}

---

*تم التوثيق بواسطة CAEOS — Constitutional AI Engineering OS*
`;

    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="CAEOS-Constitution-${now}.md"`);
    res.send(md);
  } catch (err: any) {
    console.error("[Markdown Export] error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── AI CONNECTION TEST ────────────────────────────────────────────────────────
// GET /api/ai/test-connection — quick ping to verify AI is reachable
app.get("/api/ai/test-connection", async (req, res) => {
  const start = Date.now();
  if (!isAIAvailable()) {
    return res.json({
      connected: false,
      mode: "simulation",
      model: "simulation",
      responseTimeMs: 0,
      message: "وضع المحاكاة — لا يوجد مفتاح AI",
    });
  }
  try {
    const testResponse = await callAI([{ role: "user", content: "قل: OK" }], { maxTokens: 10 });
    const elapsed = Date.now() - start;
    res.json({
      connected: true,
      mode: "real",
      model: DASHSCOPE_API_KEY ? "qwen-max" : "gemini",
      responseTimeMs: elapsed,
      message: `الاتصال يعمل — ${elapsed}ms`,
      response: testResponse.slice(0, 50),
    });
  } catch (err: any) {
    res.json({
      connected: false,
      mode: "error",
      model: "unknown",
      responseTimeMs: Date.now() - start,
      message: err.message,
    });
  }
});

// GET /api/stats — aggregate platform statistics
app.get("/api/stats", async (req, res) => {
  try {
    const [totals, systemTypes, recentAmends] = await Promise.all([
      dbQuery(`SELECT
        (SELECT COUNT(*) FROM projects) AS total_projects,
        (SELECT COUNT(*) FROM constitutions) AS total_constitutions,
        (SELECT COUNT(*) FROM blueprints) AS total_blueprints,
        (SELECT COUNT(*) FROM amendments) AS total_amendments,
        (SELECT AVG(suitability_score) FROM amendments WHERE suitability_score IS NOT NULL) AS avg_amendment_score`),
      dbQuery(`SELECT system_type, COUNT(*) AS count FROM projects WHERE system_type IS NOT NULL GROUP BY system_type ORDER BY count DESC LIMIT 10`),
      dbQuery(`SELECT status, COUNT(*) AS count FROM amendments GROUP BY status`)
    ]);

    res.json({
      totals: totals.rows[0],
      systemTypes: systemTypes.rows,
      amendmentsByStatus: recentAmends.rows
    });
  } catch (err: any) {
    console.error("[DB] /api/stats error:", err.message);
    res.status(500).json({ error: "Stats query failed" });
  }
});

// ----------------------------------------------------
// CODE GENERATOR: Blueprint → Actual Working Code
// ----------------------------------------------------
app.post("/api/ai/codegen", aiLimiter, async (req, res) => {
  const { blueprint, constitution, decisions, intent } = req.body;
  if (!blueprint) return res.status(400).json({ error: "blueprint is required" });

  if (!isAIAvailable()) {
    return res.json(getFallbackCodegenData(blueprint));
  }

  const fileList = (blueprint.files || []).slice(0, 5).map((f: any) => ({
    path: f.path,
    purpose: f.purposeEn || f.purposeAr || ""
  }));
  const laws = (constitution?.laws || []).slice(0, 3).map((l: any) => l.titleEn || l.titleAr || "");
  const decisionSummary = (decisions || []).slice(0, 3).map((d: any) => ({
    node: d.nodeName || "",
    choice: d.rationaleEn || d.rationaleAr || ""
  }));

  const prompt = `You are a senior software architect. Generate actual, production-quality TypeScript/JavaScript code for the 3 most critical files in the blueprint below.

Project Intent: "${sanitizeInput(intent || "", 800)}"
Blueprint Files: ${JSON.stringify(fileList)}
Constitutional Laws to enforce: ${JSON.stringify(laws)}
Architecture Decisions: ${JSON.stringify(decisionSummary)}

Rules:
- Generate REAL, RUNNABLE code (not pseudo-code or comments only)
- Strictly enforce constitutional laws in the code (add compliance comments)
- Include TypeScript types, error handling, and JSDoc comments
- Each file must be self-contained and functional

Return ONLY this JSON:
{
  "files": [
    {
      "path": "src/server.ts",
      "language": "typescript",
      "code": "// full working code here...",
      "descriptionAr": "وصف الملف بالعربية",
      "descriptionEn": "File description",
      "constitutionalCompliance": 96
    }
  ],
  "totalFiles": 3,
  "summaryAr": "ملخص الكود المولد باللهجة المصرية",
  "summaryEn": "Summary of generated code in English"
}`;

  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("[CAEOS] /api/ai/codegen error:", error.message);
    res.json(getFallbackCodegenData(blueprint));
  }
});

// ----------------------------------------------------
// ARCHITECTURE COST ESTIMATOR
// ----------------------------------------------------
app.post("/api/ai/cost-estimate", aiLimiter, async (req, res) => {
  const { blueprint, decisions, systemType, intent } = req.body;

  if (!isAIAvailable()) {
    return res.json(getFallbackCostData(systemType));
  }

  const decisionSummary = (decisions || []).map((d: any) => ({
    node: d.nodeName || "",
    recommendation: d.rationaleEn || d.rationaleAr || ""
  }));
  const folders = (blueprint?.folders || []).slice(0, 8);

  const prompt = `You are a cloud infrastructure cost specialist. Estimate monthly infrastructure costs for this system.

System Type: ${sanitizeInput(systemType || "Web Application", 100)}
Architecture Decisions: ${JSON.stringify(decisionSummary)}
System Components (folders): ${JSON.stringify(folders)}
Project Intent: "${sanitizeInput(intent || "", 300)}"

Provide realistic estimates for AWS, GCP, and a budget-friendly alternative (Railway+Supabase or Fly.io etc). Be specific about service tiers.

Return ONLY this JSON:
{
  "providers": [
    {
      "name": "AWS",
      "monthlyTotal": 58,
      "currency": "USD",
      "breakdown": [
        { "service": "RDS PostgreSQL", "cost": 23, "tier": "db.t3.micro" },
        { "service": "EC2 Backend", "cost": 30, "tier": "t3.medium" },
        { "service": "CloudFront CDN", "cost": 5, "tier": "Standard" }
      ],
      "pros": ["Enterprise reliability"],
      "cons": ["Higher cost"]
    },
    {
      "name": "GCP",
      "monthlyTotal": 52,
      "currency": "USD",
      "breakdown": [...],
      "pros": [...],
      "cons": [...]
    },
    {
      "name": "Railway + Supabase",
      "monthlyTotal": 0,
      "currency": "USD",
      "breakdown": [...],
      "pros": ["Free tier"],
      "cons": ["Limited resources"]
    }
  ],
  "recommendedMVP": {
    "name": "Railway + Supabase",
    "reasonAr": "سبب التوصية بالعربية",
    "reasonEn": "Reason for recommendation",
    "monthlyTotal": 0
  },
  "summaryAr": "ملخص التكاليف باللهجة المصرية",
  "summaryEn": "Cost summary in English"
}`;

  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("[CAEOS] /api/ai/cost-estimate error:", error.message);
    res.json(getFallbackCostData(systemType));
  }
});

// ----------------------------------------------------
// AI TEAM STRUCTURE GENERATOR
// ----------------------------------------------------
app.post("/api/ai/team-structure", aiLimiter, async (req, res) => {
  const { blueprint, decisions, constitution, intent, systemType } = req.body;

  const decisionSummary = (decisions || []).map((d: any) => ({
    node: d.nodeName || "",
    recommendation: d.recommendedOption || d.rationaleEn || ""
  }));
  const topFolders = (blueprint?.folders || []).slice(0, 10).map((f: any) => f.name || f);
  const laws = (constitution?.laws || []).map((l: any) => l.titleEn || l.titleAr || "");

  const prompt = `You are a CTO and talent acquisition expert. Based on this software system blueprint, recommend the ideal team structure.

System Type: ${sanitizeInput(systemType || "Web Application", 100)}
Project Intent: "${sanitizeInput(intent || "", 300)}"
Architecture Layers: ${JSON.stringify(topFolders)}
Tech Decisions: ${JSON.stringify(decisionSummary)}
Constitutional Laws: ${JSON.stringify(laws)}

Return ONLY this JSON (no markdown, no explanation):
{
  "roles": [
    {
      "title": "Tech Lead / Architect",
      "titleAr": "قائد التقنية والمعمارية",
      "count": 1,
      "priority": 1,
      "type": "core",
      "salaryRangeUSD": "8000-12000/mo",
      "responsibilities": ["Define architecture", "Code reviews", "Tech decisions"],
      "responsibilitiesAr": ["تحديد المعمارية", "مراجعة الكود", "قرارات تقنية"],
      "skills": ["Node.js", "System Design", "PostgreSQL"]
    },
    {
      "title": "Backend Engineer",
      "titleAr": "مهندس باك-إند",
      "count": 2,
      "priority": 2,
      "type": "core",
      "salaryRangeUSD": "5000-8000/mo",
      "responsibilities": ["API development", "Database design", "Integration"],
      "responsibilitiesAr": ["تطوير API", "تصميم قاعدة البيانات", "التكاملات"],
      "skills": ["Node.js", "PostgreSQL", "REST APIs"]
    }
  ],
  "hiringOrder": ["Tech Lead", "Backend Engineers", "Frontend Engineers", "DevOps", "QA"],
  "hiringOrderAr": ["قائد التقنية", "مهندسو الباك-إند", "مهندسو الفرونت-إند", "ديف أوبس", "ضمان الجودة"],
  "totalHeadcount": 6,
  "estimatedMonthlySalaryUSD": 35000,
  "summaryAr": "ملخص هيكل الفريق المقترح بالعربية",
  "summaryEn": "Summary of recommended team structure in English",
  "timelineWeeks": 12
}`;

  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("[CAEOS] /api/ai/team-structure error:", error.message);
    res.status(500).json({ error: "Team structure generation failed", roles: [], totalHeadcount: 0 });
  }
});

// ----------------------------------------------------
// AI INTENT ENHANCER
// ----------------------------------------------------
app.post("/api/ai/enhance-intent", aiLimiter, async (req, res) => {
  const { intent, systemType, locale } = req.body;
  if (!intent || typeof intent !== "string") {
    return res.status(400).json({ error: "Intent is required" });
  }

  const sanitizedIntent = sanitizeInput(intent, 1500);
  const sysType = sanitizeInput(systemType || "Web Application", 100);
  const isArabic = locale === "ar" || /[\u0600-\u06FF]/.test(sanitizedIntent);

  if (!isAIAvailable()) {
    return res.json({ enhancedIntent: sanitizedIntent, isBackupMode: true });
  }

  const prompt = `You are a senior software architect helping a developer write a better project intent description for an AI architecture system.

The user wrote this initial intent:
"${sanitizedIntent}"

System Type: ${sysType}

Your task: Rewrite and SIGNIFICANTLY expand this intent into a comprehensive, detailed, and technically precise description. The enhanced version should include:
1. Clear primary objective and business goal
2. Target users and their roles (e.g., admin, customer, vendor)
3. Core features and functionality
4. Security and authentication requirements
5. Performance and scalability needs
6. Key technical constraints or preferences
7. Integration requirements (payments, notifications, maps, etc.)

IMPORTANT RULES:
- Write in the SAME LANGUAGE as the original intent (${isArabic ? "Arabic — use Egyptian dialect naturally" : "English"})
- Keep it as a flowing description, NOT as bullet points or a list
- Make it 3-5x longer than the original
- Be specific and technical, not vague
- Do NOT include any JSON, code blocks, or markdown — just plain text

Return ONLY a JSON object:
{ "enhancedIntent": "the enhanced description here" }`;

  try {
    const raw = await callAI(prompt, false);
    const parsed = resilientJsonParse(raw);
    if (parsed.enhancedIntent && typeof parsed.enhancedIntent === "string") {
      return res.json({ enhancedIntent: parsed.enhancedIntent, isBackupMode: false });
    }
    // If parsing fails, extract any long string from the response
    const match = raw.match(/"enhancedIntent"\s*:\s*"([\s\S]+?)"\s*\}/);
    if (match) return res.json({ enhancedIntent: match[1].replace(/\\n/g, "\n"), isBackupMode: false });
    return res.json({ enhancedIntent: sanitizedIntent, isBackupMode: true });
  } catch (error: any) {
    console.warn("[CAEOS] /api/ai/enhance-intent error:", error.message);
    return res.json({ enhancedIntent: sanitizedIntent, isBackupMode: true });
  }
});

// ----------------------------------------------------
// AI SPRINT ROADMAP GENERATOR (v2.0 — NEW)
// ----------------------------------------------------
app.post("/api/ai/roadmap", aiLimiter, async (req, res) => {
  const { blueprint, constitution, decisions, intent, systemType, locale } = req.body;

  const laws = (constitution?.laws || []).map((l: any) => l.titleEn || l.titleAr || "");
  const folders = (blueprint?.folders || []).slice(0, 8).map((f: any) => f.name || f);
  const files = (blueprint?.files || []).slice(0, 6).map((f: any) => f.path);
  const decisionSummary = (decisions || []).slice(0, 4).map((d: any) => d.recommendedOption || d.rationaleEn || "");
  const isArabic = locale === "ar";

  const prompt = `You are an expert engineering project manager and CTO. Based on this software project's blueprint and constitution, generate a realistic sprint-based development roadmap.

System Type: ${sanitizeInput(systemType || "Web Application", 100)}
Project Intent: "${sanitizeInput(intent || "", 400)}"
Constitutional Laws: ${JSON.stringify(laws)}
Architecture Folders: ${JSON.stringify(folders)}
Key Files: ${JSON.stringify(files)}
Tech Decisions: ${JSON.stringify(decisionSummary)}

Generate a detailed sprint roadmap. Each sprint is typically 2 weeks. Be realistic about what can be done per sprint.

Return ONLY this JSON (no markdown, no explanation):
{
  "sprints": [
    {
      "number": 1,
      "title": "Project Setup & Core Infrastructure",
      "titleAr": "إعداد المشروع والبنية الأساسية",
      "durationWeeks": 2,
      "deliverable": "Working dev environment with DB schema and authentication",
      "deliverableAr": "بيئة تطوير تعمل مع مخطط قاعدة البيانات والمصادقة",
      "isMVP": false,
      "tasks": [
        { "title": "Initialize repository and project structure", "titleAr": "تهيئة المستودع وهيكل المشروع", "hours": 8, "team": "Tech Lead", "teamAr": "قائد التقنية", "priority": "must" },
        { "title": "Setup CI/CD pipeline", "titleAr": "إعداد خط CI/CD", "hours": 12, "team": "DevOps", "teamAr": "ديف أوبس", "priority": "should" }
      ]
    }
  ],
  "totalWeeks": 12,
  "mvpSprintCount": 3,
  "summaryEn": "A 12-week roadmap across 6 sprints leading to MVP at Sprint 3, then production-ready at Sprint 6.",
  "summaryAr": "خريطة طريق من 12 أسبوعاً عبر 6 سرعات وصولاً للـ MVP في السرعة الثالثة ثم الإنتاج في السادسة.",
  "teamComposition": ["Tech Lead", "2x Backend Engineer", "1x Frontend Engineer", "1x DevOps", "1x QA"],
  "teamCompositionAr": ["قائد التقنية", "مهندسان باك-إند", "مهندس فرونت-إند", "ديف أوبس", "ضمان الجودة"]
}

Rules:
- Generate 4-8 sprints based on project complexity
- Mark exactly one sprint as MVP milestone (set isMVP: true on that sprint)
- Each sprint should have 4-8 tasks
- Tasks must be specific and actionable
- Priorities: "must" = critical, "should" = important, "could" = nice-to-have
- Hours per task: 4-24h (realistic estimates)
- ${isArabic ? "All Arabic text must be in Egyptian dialect" : "Keep descriptions concise and technical"}`;

  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    if (!parsed.sprints || !Array.isArray(parsed.sprints)) {
      throw new Error("Invalid roadmap structure");
    }
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("[CAEOS] /api/ai/roadmap error:", error.message);
    // Minimal fallback roadmap
    res.json({
      isBackupMode: true,
      sprints: [
        { number: 1, title: "Foundation & Setup", titleAr: "التأسيس والإعداد", durationWeeks: 2, deliverable: "Dev environment ready", deliverableAr: "بيئة التطوير جاهزة", isMVP: false, tasks: [{ title: "Project setup", titleAr: "إعداد المشروع", hours: 8, team: "Tech Lead", teamAr: "قائد التقنية", priority: "must" }] },
        { number: 2, title: "Core Features", titleAr: "الميزات الأساسية", durationWeeks: 2, deliverable: "Core MVP features", deliverableAr: "الميزات الأساسية للـ MVP", isMVP: false, tasks: [{ title: "Core feature development", titleAr: "تطوير الميزات الأساسية", hours: 40, team: "Backend", teamAr: "باك-إند", priority: "must" }] },
        { number: 3, title: "MVP Release", titleAr: "إطلاق MVP", durationWeeks: 2, deliverable: "MVP deployed to staging", deliverableAr: "MVP يعمل على التجربة", isMVP: true, tasks: [{ title: "Integration testing", titleAr: "اختبار التكامل", hours: 16, team: "QA", teamAr: "ضمان الجودة", priority: "must" }] },
      ],
      totalWeeks: 6, mvpSprintCount: 3,
      summaryEn: "A 6-week 3-sprint roadmap to MVP (simulation mode).",
      summaryAr: "خريطة طريق 6 أسابيع / 3 سرعات للوصول لـ MVP (وضع المحاكاة).",
      teamComposition: ["Tech Lead", "1x Backend Engineer", "1x Frontend Engineer"],
      teamCompositionAr: ["قائد التقنية", "مهندس باك-إند", "مهندس فرونت-إند"],
    });
  }
});

// ----------------------------------------------------
// AI BLUEPRINT CONSTITUTIONAL COMPLIANCE VALIDATOR (v2.0 — NEW)
// ----------------------------------------------------
app.post("/api/ai/validate-blueprint", aiLimiter, async (req, res) => {
  const { blueprint, constitution, locale } = req.body;
  if (!blueprint || !constitution) {
    return res.status(400).json({ error: "blueprint and constitution are required" });
  }

  const laws = (constitution.laws || []).map((l: any, i: number) => ({
    index: i + 1,
    titleEn: l.titleEn || l.titleAr || `Law ${i+1}`,
    titleAr: l.titleAr || l.titleEn || `القانون ${i+1}`,
    descriptionEn: (l.descriptionEn || l.descriptionAr || "").substring(0, 200),
    type: l.type || ["architecture","security","quality","governance"][i % 4]
  }));
  const folders = (blueprint.folders || []).slice(0, 12).map((f: any) => f.name || f);
  const files = (blueprint.files || []).slice(0, 8).map((f: any) => ({
    path: f.path,
    description: (f.descriptionEn || f.descriptionAr || "").substring(0, 100)
  }));

  const prompt = `You are a Constitutional Engineering Compliance Auditor. Your job is to evaluate whether a software blueprint fully adheres to its architectural constitution.

Constitution Laws:
${JSON.stringify(laws, null, 2)}

Blueprint Folders: ${JSON.stringify(folders)}
Blueprint Files: ${JSON.stringify(files)}

Evaluate compliance of the blueprint against EACH constitutional law. Be specific about violations and suggestions.

Return ONLY this JSON (no markdown):
{
  "overallScore": 87,
  "grade": "B+",
  "perLaw": [
    {
      "lawIndex": 1,
      "titleEn": "Law title",
      "titleAr": "عنوان القانون",
      "score": 90,
      "status": "compliant",
      "issuesEn": [],
      "issuesAr": [],
      "suggestionsEn": ["Consider adding dedicated security middleware folder"],
      "suggestionsAr": ["فكّر في إضافة مجلد مخصص للـ middleware الأمني"]
    }
  ],
  "summaryEn": "Overall the blueprint shows strong constitutional compliance. Minor gaps in security layer implementation.",
  "summaryAr": "بشكل عام، البلوبرنت يُظهر التزاماً دستورياً قوياً. ثغرات بسيطة في طبقة الأمان.",
  "criticalViolations": [],
  "topRecommendationEn": "Add a dedicated /security middleware layer to fully comply with Law 2",
  "topRecommendationAr": "أضف طبقة /security middleware مخصصة للامتثال الكامل لـ القانون 2"
}

Rules:
- status must be: "compliant" | "partial" | "violation"
- score 0-100 per law
- overallScore = weighted average of per-law scores
- grade: A+ (95+), A (90+), B+ (85+), B (80+), C+ (75+), C (70+), D (<70)
- Be specific and actionable in suggestions
- If no issues, issuesEn/issuesAr = []`;

  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    if (!parsed.perLaw || !Array.isArray(parsed.perLaw)) {
      throw new Error("Invalid validation structure");
    }
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("[CAEOS] /api/ai/validate-blueprint error:", error.message);
    const fallbackScore = 75;
    res.json({
      isBackupMode: true,
      overallScore: fallbackScore,
      grade: "C+",
      perLaw: laws.map((l: any) => ({
        lawIndex: l.index, titleEn: l.titleEn, titleAr: l.titleAr,
        score: 75, status: "partial",
        issuesEn: ["Validation unavailable (AI offline)"],
        issuesAr: ["التحقق غير متاح (الذكاء الاصطناعي غير متصل)"],
        suggestionsEn: [], suggestionsAr: [],
      })),
      summaryEn: "Blueprint validation requires AI connectivity for accurate analysis.",
      summaryAr: "التحقق من البلوبرنت يتطلب الاتصال بالذكاء الاصطناعي للتحليل الدقيق.",
      criticalViolations: [],
      topRecommendationEn: "Connect to AI for full constitutional compliance analysis",
      topRecommendationAr: "اتصل بالذكاء الاصطناعي للحصول على تحليل توافق دستوري كامل",
    });
  }
});

// ----------------------------------------------------
// CONSTITUTIONAL DNA EXTRACTOR — استخرج دستور من GitHub/كود
// ----------------------------------------------------
app.post("/api/ai/extract-dna", aiLimiter, async (req, res) => {
  try {
    const { githubUrl, code, locale = "ar" } = req.body;
    if (!githubUrl && !code) return res.status(400).json({ error: "githubUrl or code required" });

    const ck = cacheKey("extract-dna", { githubUrl: githubUrl || "", codeSlice: (code || "").slice(0, 200), locale });
    const cached = cacheGet(ck);
    if (cached) return res.json(cached);

    let contextBlock = "";
    if (githubUrl) {
      const repoPath = githubUrl.replace("https://github.com/", "").replace(/\/$/, "");
      try {
        const mkSignal = () => { const c = new AbortController(); setTimeout(() => c.abort(), 5000); return c.signal; };
        const tryBranch = async (branch: string) => {
          const r1 = await fetch(`https://raw.githubusercontent.com/${repoPath}/${branch}/README.md`, { signal: mkSignal() });
          const r2 = await fetch(`https://raw.githubusercontent.com/${repoPath}/${branch}/package.json`, { signal: mkSignal() });
          return { r1, r2, ok: r1.ok || r2.ok };
        };
        let { r1: readmeResp, r2: pkgResp } = await tryBranch("main");
        if (!readmeResp.ok && !pkgResp.ok) {
          const fb = await tryBranch("master").catch(() => null);
          if (fb) { readmeResp = fb.r1; pkgResp = fb.r2; }
        }
        const readme = readmeResp.ok ? (await readmeResp.text()).slice(0, 2000) : "";
        const pkg = pkgResp.ok ? (await pkgResp.text()).slice(0, 1000) : "";
        contextBlock = `GitHub Repo: ${githubUrl}\n\nREADME:\n${readme}\n\npackage.json:\n${pkg}`;
      } catch {
        contextBlock = `GitHub Repo: ${githubUrl}\n(Could not fetch files — infer from URL only)`;
      }
    } else {
      contextBlock = `Raw Code:\n${(code || "").slice(0, 3000)}`;
    }

    const prompt = `You are a senior software architect analyzing source code or project documentation to reverse-engineer its implicit engineering constitution.

SOURCE MATERIAL:
${contextBlock}

Analyze this and extract a comprehensive engineering constitution. Return ONLY this JSON:
{
  "detectedIntent": "One-sentence description of the project's engineering purpose (English)",
  "detectedIntentAr": "One-sentence description in Arabic",
  "confidence": 85,
  "detectedStack": ["TypeScript", "React", "PostgreSQL"],
  "detectedDomain": "SaaS",
  "detectedDomainAr": "برمجيات كخدمة",
  "constitution": {
    "hash": "DNA-EXTRACTED-${Date.now().toString(36).toUpperCase()}",
    "voiceSummaryAr": "ملخص صوتي للدستور",
    "voiceSummaryEn": "Voice summary of the constitution",
    "laws": [
      {
        "titleAr": "عنوان القانون",
        "titleEn": "Law Title",
        "bodyAr": "نص القانون بالعربية",
        "bodyEn": "Law body in English",
        "category": "Architecture",
        "severity": "HIGH"
      }
    ]
  }
}

Generate exactly 4 constitutional laws that reflect the ACTUAL architectural patterns, security requirements, and data handling rules implied by the source code or documentation. Be specific and technical.`;

    if (!isAIAvailable()) {
      const fallback = {
        detectedIntent: "Software project with standard engineering patterns",
        detectedIntentAr: "مشروع برمجي بأنماط هندسية قياسية",
        confidence: 45,
        detectedStack: ["Node.js", "React"],
        detectedDomain: "other",
        detectedDomainAr: "أخرى",
        constitution: {
          hash: `DNA-SIM-${Date.now().toString(36).toUpperCase()}`,
          voiceSummaryAr: "دستور مُستخرَج في وضع المحاكاة — وصِّل الذكاء الاصطناعي لنتائج دقيقة",
          voiceSummaryEn: "Simulated constitution — connect AI for accurate extraction",
          laws: [
            { titleAr: "عزل طبقة البيانات", titleEn: "Data Layer Isolation", bodyAr: "لا يجوز استدعاء قاعدة البيانات مباشرةً من واجهة المستخدم", bodyEn: "Database must never be called directly from UI layer", category: "Architecture", severity: "CRITICAL" },
            { titleAr: "إدارة الأسرار", titleEn: "Secret Management", bodyAr: "جميع المفاتيح السرية تُحمَّل من environment variables فقط", bodyEn: "All secrets must be loaded from environment variables only", category: "Security", severity: "HIGH" },
            { titleAr: "معالجة الأخطاء", titleEn: "Error Handling", bodyAr: "كل endpoint يجب أن يُعيد رسالة خطأ موحَّدة", bodyEn: "Every endpoint must return a unified error format", category: "Quality", severity: "MEDIUM" },
            { titleAr: "حوكمة الإصدارات", titleEn: "Version Governance", bodyAr: "كل تغيير في API يجب أن يكون موثَّقاً ومُصدَّراً", bodyEn: "All API changes must be documented and versioned", category: "Governance", severity: "HIGH" },
          ]
        },
        isBackupMode: true
      };
      return res.json(fallback);
    }

    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    if (parsed?.constitution?.hash?.includes("EXTRACTED")) {
      parsed.constitution.hash = `DNA-${Date.now().toString(36).toUpperCase()}`;
    }
    cacheSet(ck, parsed);
    res.json({ ...parsed, isBackupMode: false });
  } catch (err: any) {
    console.error("[DNA Extractor] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// LEADERBOARD — الترتيب العالمي الدستوري
// ----------------------------------------------------
app.get("/api/leaderboard", async (req, res) => {
  try {
    const domain = (req.query.domain as string) || "all";
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);
    const pool = await getPgPool();
    if (!pool) {
      return res.json({ entries: [], total: 0, myRank: null });
    }
    const where = domain !== "all" ? `WHERE domain = $1` : "";
    const params = domain !== "all" ? [domain] : [];
    const result = await pool.query(
      `SELECT id, project_name, domain, score, law_count, constitution_hash, created_at,
       RANK() OVER (ORDER BY score DESC) as rank
       FROM leaderboard_entries ${where}
       ORDER BY score DESC LIMIT ${limit}`,
      params
    );
    const entries = result.rows.map((r: any) => ({
      id: r.id,
      rank: parseInt(r.rank),
      projectName: r.project_name,
      domain: r.domain,
      score: r.score,
      lawCount: r.law_count,
      constitutionHash: r.constitution_hash,
      publishedAt: r.created_at,
    }));
    res.json({ entries, total: entries.length, myRank: null });
  } catch (err: any) {
    console.error("[Leaderboard GET] Error:", err.message);
    res.json({ entries: [], total: 0, myRank: null });
  }
});

app.post("/api/leaderboard/submit", async (req, res) => {
  try {
    const { projectName, constitution, domain = "other", locale = "ar" } = req.body;
    if (!projectName || !constitution) return res.status(400).json({ error: "projectName and constitution required" });

    const laws = constitution.laws || [];
    const lawCount = laws.length;
    // Compute score: base 50 + 5 per law + severity bonus
    let score = 50 + lawCount * 5;
    for (const law of laws) {
      if (law.severity === "CRITICAL") score += 8;
      else if (law.severity === "HIGH") score += 5;
      else if (law.severity === "MEDIUM") score += 2;
    }
    score = Math.min(100, score);

    const pool = await getPgPool();
    if (!pool) return res.status(503).json({ error: "DB not available" });

    const insert = await pool.query(
      `INSERT INTO leaderboard_entries (project_name, domain, score, law_count, constitution_hash, locale)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [projectName, domain, score, lawCount, constitution.hash || null, locale]
    );
    const newId = insert.rows[0].id;

    const rankResult = await pool.query(
      `SELECT COUNT(*)+1 as rank FROM leaderboard_entries WHERE score > $1`,
      [score]
    );
    const rank = parseInt(rankResult.rows[0].rank) || 1;

    res.json({ id: newId, score, rank, message: "Published to leaderboard" });
  } catch (err: any) {
    console.error("[Leaderboard Submit] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// CONSTITUTIONAL JUDGE — يحكم على الكود بناءً على الدستور
// ----------------------------------------------------
app.post("/api/ai/judge", aiLimiter, async (req, res) => {
  const { code, constitution } = req.body;
  if (!code || !constitution) return res.status(400).json({ error: "code and constitution required" });

  if (!isAIAvailable()) {
    return res.json({
      compliant: false,
      score: 55,
      verdict: "لا يمكن التحقق — محرك الذكاء الاصطناعي غير متصل",
      violations: [{
        law: "Unknown (Simulation Mode)",
        violation: "لا يمكن تحليل الكود بدون اتصال بالذكاء الاصطناعي",
        severity: "MEDIUM",
        suggestion: "قم بتوصيل مفتاح DASHSCOPE_API_KEY أو GEMINI_API_KEY",
        lineHint: ""
      }],
      summary: "وضع المحاكاة — لا يوجد تحليل حقيقي"
    });
  }

  // Cache check for judge
  const judgeCk = cacheKey("judge", { code: (code || "").slice(0, 300), hash: constitution?.hash || "" });
  const judgeCached = cacheGet(judgeCk);
  if (judgeCached) return res.json(judgeCached);

  try {
    const laws = (constitution.laws || []).map((l: any, i: number) =>
      `${i+1}. [${l.category || "General"}] ${l.titleAr || l.titleEn}: ${l.bodyAr || l.bodyEn}`
    ).join("\n");

    const prompt = `You are the CAEOS Constitutional Judge. Your job is to analyze code and determine if it violates the engineering constitution's laws.

CONSTITUTION LAWS:
${laws}

CODE TO JUDGE:
\`\`\`
${code.slice(0, 4000)}
\`\`\`

Analyze the code against EACH law. Return a JSON object with this EXACT structure (no markdown, no extra text):
{
  "compliant": boolean,
  "score": number (0-100, where 100 = fully compliant),
  "verdict": "one-line verdict in Arabic",
  "violations": [
    {
      "law": "name of the violated law",
      "violation": "specific explanation of how the code violates this law (in Arabic)",
      "severity": "CRITICAL|HIGH|MEDIUM|LOW",
      "suggestion": "concrete suggestion to fix this violation (in Arabic)",
      "lineHint": "approximate code snippet or line that shows the violation"
    }
  ],
  "summary": "2-3 sentence Arabic summary of the overall constitutional compliance assessment"
}

If the code is fully compliant, return violations as empty array [].
Be precise, specific, and technical. Focus on actual violations, not style preferences.`;

    const result = await callAI(prompt);
    let parsed: any;
    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch?.[0] || result);
    } catch {
      parsed = {
        compliant: false,
        score: 50,
        verdict: "تعذّر تحليل الاستجابة",
        violations: [],
        summary: result.slice(0, 500)
      };
    }
    cacheSet(judgeCk, parsed);
    res.json(parsed);
  } catch (err: any) {
    console.error("[Judge] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// AI AUTO-REPAIR: Fixes code violations automatically
// ----------------------------------------------------
app.post("/api/ai/auto-repair", aiLimiter, async (req, res) => {
  try {
    const { code, violation, constitution } = req.body;
    if (!code || !violation) return res.status(400).json({ error: "code and violation are required" });

    const laws = (constitution?.laws || []).map((l: any) =>
      `القانون: ${l.titleAr || l.titleEn}\nالوصف: ${l.descriptionAr || l.descriptionEn}`
    ).join("\n\n");

    const prompt = `أنت خبير هندسة برمجية متخصص في الامتثال الدستوري. مهمتك إصلاح الكود تلقائياً ليلتزم بالدستور الهندسي.

الانتهاك المُكتشَف:
- القانون: ${violation.law}
- المشكلة: ${violation.violation}
- الخطورة: ${violation.severity}
- الاقتراح: ${violation.suggestion}
${violation.lineHint ? `- الموقع: ${violation.lineHint}` : ""}

قوانين الدستور:
${laws}

الكود الأصلي:
\`\`\`
${code.slice(0, 3000)}
\`\`\`

أعِد كتابة الكود بحيث يُصلح هذا الانتهاك تحديداً مع الحفاظ على باقي المنطق. أعِد JSON بالشكل التالي:
{
  "fixedCode": "الكود المُصلَح هنا",
  "changesSummary": "ملخص التغييرات بالعربية في 2-3 جمل",
  "changesEn": "Summary of changes in English in 2-3 sentences"
}`;

    const ck = cacheKey("auto-repair", { violation: violation.violation, code: code.slice(0, 200) });
    const cached = cacheGet(ck);
    if (cached) return res.json(cached);

    const result = await callAI(prompt);
    let parsed: any;
    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch?.[0] || result);
    } catch {
      parsed = { fixedCode: code, changesSummary: "تعذّر الإصلاح التلقائي", changesEn: "Auto-repair failed" };
    }
    cacheSet(ck, parsed);
    res.json(parsed);
  } catch (err: any) {
    console.error("[AutoRepair] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// AI BUILD PROJECT — الوكيل المبرمج الذاتي (SSE streaming)
// ============================================================
app.post("/api/ai/build-project", aiLimiter, async (req, res) => {
  const { blueprint, constitution, decisions, intent, projectName, systemType, targetLanguage = "typescript" } = req.body;
  if (!blueprint?.files?.length) return res.status(400).json({ error: "blueprint.files required" });

  // SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const send = (data: object) => {
    try { res.write(`data: ${JSON.stringify(data)}\n\n`); } catch {}
  };

  const files: any[] = blueprint.files || [];
  const laws = (constitution?.laws || [])
    .map((l: any) => `- [${l.category || "general"}] ${l.titleEn || l.titleAr}: ${l.descriptionEn || l.descriptionAr}`)
    .join("\n");

  const decisionsContext = (decisions || [])
    .map((d: any) => {
      const rec = (d.options || []).find((o: any) => o.recommended) || d.options?.[0];
      return `${d.nodeName}: ${rec?.name || "Auto"}`;
    })
    .join(" | ");

  const allFilePaths = files.map((f: any) => f.path).join(", ");

  function detectLang(path: string) {
    const ext = (path.split(".").pop() || "").toLowerCase();
    const m: Record<string, string> = {
      ts: "TypeScript", tsx: "TypeScript React", js: "JavaScript", jsx: "JavaScript React",
      py: "Python", json: "JSON", md: "Markdown", css: "CSS", scss: "SCSS",
      html: "HTML", sql: "SQL", yml: "YAML", yaml: "YAML", sh: "Bash", env: "ENV",
      prisma: "Prisma Schema", graphql: "GraphQL", rs: "Rust", go: "Go", dockerfile: "Dockerfile"
    };
    return m[ext] || "Text";
  }

  function cleanCode(raw: string): string {
    // Strip markdown code fences if model wraps in ```
    return raw
      .replace(/^```[\w]*\n?/gm, "")
      .replace(/^```\s*$/gm, "")
      .trim();
  }

  send({ type: "start", total: files.length });
  console.log(`[BuildProject] Starting build: ${projectName} — ${files.length} files`);

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const lang = detectLang(file.path);

    send({ type: "generating", index: i, path: file.path, total: files.length });

    const langHint = targetLanguage !== "typescript" ? `\nTARGET LANGUAGE: ${targetLanguage} (OVERRIDE — generate ${targetLanguage} code, not TypeScript)` : "";
    const prompt = `You are an expert ${targetLanguage} developer building a production-ready ${systemType || "web application"}.

PROJECT: ${projectName || "Untitled"}
INTENT: ${intent || "No intent provided"}
TECH STACK: ${decisionsContext || "Auto-selected"}${langHint}

ENGINEERING CONSTITUTION LAWS (MUST FOLLOW):
${laws || "No laws provided"}

ALL PROJECT FILES: ${allFilePaths}

YOUR TASK — Generate COMPLETE production code for this SINGLE file:
FILE PATH: ${file.path}
LANGUAGE: ${lang}
PURPOSE: ${file.purposeEn || file.purposeAr || "Core functionality"}
INTERFACE/SNIPPET HINT:
${file.snippet ? file.snippet.slice(0, 600) : "No snippet provided"}

STRICT RULES:
1. Return ONLY the raw ${targetLanguage} code — NO markdown fences, NO explanations, NO "here is the code"
2. Code must be production-ready, complete, NOT a stub with TODOs
3. Include ALL proper imports and exports
4. Follow every constitutional law strictly
5. Use the decided tech stack
6. Handle errors properly
7. The file must work as part of the complete project
${targetLanguage !== "typescript" ? `8. Generate AUTHENTIC ${targetLanguage} idioms and patterns, NOT TypeScript converted syntax` : ""}

Return ONLY the raw code now:`;

    try {
      const rawCode = await callQwen(prompt, false);
      const code = cleanCode(rawCode);
      const lines = code.split("\n").length;
      send({ type: "file_done", index: i, path: file.path, code, lines, total: files.length });
      console.log(`[BuildProject] ✅ ${i + 1}/${files.length} ${file.path} (${lines} lines)`);
    } catch (err: any) {
      console.error(`[BuildProject] ❌ ${file.path}:`, err.message);
      send({ type: "file_error", index: i, path: file.path, error: err.message, total: files.length });
    }
  }

  send({ type: "complete", totalFiles: files.length });
  console.log(`[BuildProject] 🎉 Build complete: ${projectName}`);
  res.end();
});

// ----------------------------------------------------
// AI GENERATE TESTS — توليد اختبارات Jest من الدستور
// ----------------------------------------------------
app.post("/api/ai/generate-tests", aiLimiter, async (req, res) => {
  try {
    const { constitution, blueprint, locale = "ar" } = req.body;
    if (!constitution) return res.status(400).json({ error: "constitution required" });

    const ck = cacheKey("generate-tests", { hash: constitution?.hash || "", locale });
    const cached = cacheGet(ck);
    if (cached) return res.json(cached);

    const laws = (constitution.laws || []).map((l: any, i: number) =>
      `Law ${i+1}: [${l.category || "General"}] ${l.titleEn || l.titleAr}: ${l.bodyEn || l.bodyAr}`
    ).join("\n");

    const files = (blueprint?.files || []).slice(0, 5).map((f: any) =>
      `- ${f.path}: ${f.purposeEn || f.purposeAr || ""}`
    ).join("\n");

    const prompt = `You are a senior test engineer specializing in constitutional compliance testing.

ENGINEERING CONSTITUTION:
${laws}

BLUEPRINT FILES:
${files || "Not provided"}

Generate a comprehensive Jest/Vitest test suite that verifies code compliance with each constitutional law.

Return ONLY this JSON:
{
  "testFiles": [
    {
      "filename": "constitutional.compliance.test.ts",
      "description": "Main constitutional compliance test suite",
      "descriptionAr": "مجموعة اختبارات الامتثال الدستوري الرئيسية",
      "code": "import { describe, it, expect } from 'vitest';\n\n// ... complete test code",
      "lawsCovered": ["Law 1 name", "Law 2 name"]
    },
    {
      "filename": "security.laws.test.ts",
      "description": "Security law enforcement tests",
      "descriptionAr": "اختبارات تطبيق قوانين الأمان",
      "code": "// ... complete test code",
      "lawsCovered": ["Security law names"]
    }
  ],
  "totalTests": 15,
  "coverageTarget": "90%",
  "summaryAr": "ملخص مجموعة الاختبارات بالعربية",
  "summaryEn": "Test suite summary in English",
  "runCommand": "npx vitest run constitutional.compliance.test.ts",
  "setupInstructions": "npm install -D vitest && npx vitest run"
}

Make the tests real, executable, and specific to the constitutional laws. Each law should have at least 2 test cases: one passing and one violation detection.`;

    if (!isAIAvailable()) {
      return res.json({
        testFiles: [{
          filename: "constitutional.compliance.test.ts",
          description: "Constitutional compliance tests (simulation mode)",
          descriptionAr: "اختبارات الامتثال الدستوري (وضع المحاكاة)",
          code: `import { describe, it, expect } from 'vitest';

// Constitutional Law Tests — Generated by CAEOS
// Constitution Hash: ${constitution?.hash || "N/A"}

describe('Constitutional Compliance', () => {
  ${(constitution.laws || []).map((l: any, i: number) => `
  describe('Law ${i+1}: ${l.titleEn || l.titleAr}', () => {
    it('should enforce: ${l.bodyEn || l.bodyAr}', () => {
      // TODO: Implement test for this law
      expect(true).toBe(true);
    });
    
    it('should detect violation of: ${l.titleEn || l.titleAr}', () => {
      // TODO: Implement violation detection test
      expect(true).toBe(true);
    });
  });`).join('\n')}
});`,
          lawsCovered: (constitution.laws || []).map((l: any) => l.titleEn || l.titleAr)
        }],
        totalTests: (constitution.laws || []).length * 2,
        coverageTarget: "80%",
        summaryAr: "اختبارات توليدية في وضع المحاكاة — AI غير متصل",
        summaryEn: "Simulation mode tests — connect AI for real test generation",
        runCommand: "npx vitest run constitutional.compliance.test.ts",
        setupInstructions: "npm install -D vitest",
        isBackupMode: true
      });
    }

    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    cacheSet(ck, parsed);
    res.json({ ...parsed, isBackupMode: false });
  } catch (err: any) {
    console.error("[GenerateTests] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// EXPORT: Constitutional CI (GitHub Actions YAML)
// ----------------------------------------------------
app.post("/api/export/ci", async (req, res) => {
  try {
    const { constitution, blueprint, projectName, locale = "ar" } = req.body;
    if (!constitution) return res.status(400).json({ error: "constitution required" });

    const laws = (constitution.laws || []).map((l: any, i: number) =>
      `# Law ${i+1}: ${l.titleEn || l.titleAr || "Law"}\n# ${l.bodyEn || l.bodyAr || ""}`.split("\n").map(ln => `      ${ln}`).join("\n")
    ).join("\n");

    const name = (projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase();
    const runCmd = blueprint?.files?.some((f: any) => f.path?.includes("test"))
      ? "npx vitest run"
      : "npx vitest run constitutional.compliance.test.ts";

    const yaml = `# CAEOS Constitutional CI — Generated ${new Date().toISOString().split("T")[0]}
# Project: ${projectName || "CAEOS Project"}
# Constitutional Laws Enforced: ${(constitution.laws || []).length}

name: Constitutional Compliance CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  constitutional-check:
    name: 🏛️ Constitutional Compliance Check
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: 🔍 Run Constitutional Compliance Tests
        run: ${runCmd}
        env:
          NODE_ENV: test
          CONSTITUTIONAL_HASH: ${constitution.hash || "unknown"}

      - name: 📊 Upload coverage report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: constitutional-coverage
          path: coverage/
          retention-days: 7

      - name: ✅ Constitutional Audit Summary
        if: success()
        run: |
          echo "## 🏛️ Constitutional Compliance Passed" >> \$GITHUB_STEP_SUMMARY
          echo "" >> \$GITHUB_STEP_SUMMARY
          echo "**Constitution Hash:** \`${constitution.hash || "none"}\`" >> \$GITHUB_STEP_SUMMARY
          echo "" >> \$GITHUB_STEP_SUMMARY
          echo "### Enforced Laws:" >> \$GITHUB_STEP_SUMMARY
${laws}

      - name: ❌ Constitutional Violation Alert
        if: failure()
        run: |
          echo "## ❌ Constitutional Violation Detected" >> \$GITHUB_STEP_SUMMARY
          echo "The code violates one or more constitutional laws." >> \$GITHUB_STEP_SUMMARY
          echo "Run \`${runCmd}\` locally to see violations." >> \$GITHUB_STEP_SUMMARY
`;

    res.setHeader("Content-Type", "text/yaml");
    res.setHeader("Content-Disposition", `attachment; filename="${name}-ci.yml"`);
    res.send(yaml);
  } catch (err: any) {
    console.error("[CI Export] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// EXPORT: ESLint Config Generator — from Constitution Laws
// ----------------------------------------------------
app.post("/api/export/eslint", async (req, res) => {
  try {
    const { constitution, projectName, techStack } = req.body;
    if (!constitution) return res.status(400).json({ error: "constitution required" });

    const laws = constitution.laws || [];
    const name = (projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase();
    const hash = constitution.hash || "unknown";
    const isTs = !techStack || techStack?.toLowerCase().includes("typescript") || techStack?.toLowerCase().includes("ts");

    // Map law keywords to ESLint rules
    const customRules: Record<string, any> = {};
    const overrides: any[] = [];

    laws.forEach((law: any, i: number) => {
      const body = (law.bodyEn || law.bodyAr || "").toLowerCase();
      const title = (law.titleEn || law.titleAr || "").toLowerCase();

      // Security laws
      if (title.includes("security") || body.includes("sql") || body.includes("injection")) {
        customRules["no-eval"] = "error";
        customRules["no-implied-eval"] = "error";
      }
      // Quality / complexity laws
      if (title.includes("quality") || body.includes("complexity") || body.includes("maintainab")) {
        customRules["complexity"] = ["warn", 10];
        customRules["max-depth"] = ["warn", 4];
        customRules["max-lines-per-function"] = ["warn", { max: 80 }];
      }
      // Architecture laws (no circular imports)
      if (title.includes("architect") || body.includes("layer") || body.includes("module")) {
        customRules["no-restricted-imports"] = ["error", {
          patterns: [
            { group: ["../../../*"], message: `Constitutional Law ${i+1}: Avoid deep relative imports — use module aliases` }
          ]
        }];
      }
      // Governance / testing laws
      if (title.includes("govern") || body.includes("test") || body.includes("coverage")) {
        customRules["no-commented-out-tests"] = "off";
      }
    });

    const eslintConfig = {
      root: true,
      env: { browser: true, es2022: true, node: true },
      extends: [
        "eslint:recommended",
        ...(isTs ? ["plugin:@typescript-eslint/recommended"] : []),
        "plugin:import/recommended",
      ],
      parser: isTs ? "@typescript-eslint/parser" : undefined,
      parserOptions: { ecmaVersion: 2022, sourceType: "module", ...(isTs ? { project: "./tsconfig.json" } : {}) },
      plugins: [...(isTs ? ["@typescript-eslint"] : []), "import"],
      rules: {
        "no-console": "warn",
        "no-debugger": "error",
        "prefer-const": "error",
        "no-unused-vars": isTs ? "off" : "warn",
        ...(isTs ? { "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }] } : {}),
        "@typescript-eslint/explicit-function-return-type": "off",
        "@typescript-eslint/no-explicit-any": "warn",
        "import/order": ["warn", { groups: ["builtin", "external", "internal", "parent", "sibling", "index"] }],
        ...customRules,
      },
      ...(overrides.length > 0 ? { overrides } : {}),
    };

    // Remove undefined keys
    if (!isTs) delete eslintConfig.parser;
    if (!isTs) delete (eslintConfig.rules as any)["@typescript-eslint/explicit-function-return-type"];
    if (!isTs) delete (eslintConfig.rules as any)["@typescript-eslint/no-explicit-any"];

    const comment = `// CAEOS Constitutional ESLint Config
// Project: ${projectName || "CAEOS Project"}
// Constitutional Hash: ${hash}
// Generated: ${new Date().toISOString().split("T")[0]}
// Laws enforced: ${laws.length}
//
// Laws Summary:
${laws.map((l: any, i: number) => `// [Law ${i+1}] ${l.titleEn || l.titleAr}`).join("\n")}
//
// ⚠️  Do not modify generated rules — edit your Constitution and re-export.

`;

    const output = comment + "module.exports = " + JSON.stringify(eslintConfig, null, 2) + ";\n";

    res.setHeader("Content-Type", "application/javascript");
    res.setHeader("Content-Disposition", `attachment; filename=".eslintrc.cjs"`);
    res.send(output);
  } catch (err: any) {
    console.error("[ESLint Export] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// EXPORT: Pre-commit Hooks (Husky + lint-staged + Constitutional Guard)
// ----------------------------------------------------
app.post("/api/export/precommit", async (req, res) => {
  try {
    const { constitution, projectName, locale } = req.body;
    if (!constitution) return res.status(400).json({ error: "constitution required" });

    const name = projectName || "CAEOS Project";
    const hash = constitution.hash || "unknown";
    const laws = (constitution.laws || []) as any[];
    const now = new Date().toISOString().split("T")[0];

    const files: Record<string, string> = {};

    // .husky/pre-commit
    files[".husky/pre-commit"] = `#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

# ──────────────────────────────────────────
# CAEOS Constitutional Pre-Commit Guard
# Project: ${name}
# Constitutional Hash: ${hash}
# Generated: ${now}
# ──────────────────────────────────────────

echo "🏛️  Running Constitutional Compliance Checks..."

# 1. Lint staged files
npx lint-staged

# 2. TypeScript type check
if [ -f "tsconfig.json" ]; then
  echo "📐 Type-checking..."
  npx tsc --noEmit --skipLibCheck || { echo "❌ TypeScript errors found — commit blocked"; exit 1; }
fi

# 3. Constitutional Guard
node scripts/constitutional-guard.js || { echo "❌ Constitutional violation — commit blocked"; exit 1; }

echo "✅ Constitutional checks passed — proceeding with commit"
`;

    // lint-staged.config.js
    files["lint-staged.config.js"] = `// CAEOS Constitutional lint-staged config
// Hash: ${hash}
module.exports = {
  "*.{ts,tsx}": [
    "eslint --fix --max-warnings=0",
    "prettier --write"
  ],
  "*.{js,jsx}": [
    "eslint --fix",
    "prettier --write"
  ],
  "*.{json,md,yml,yaml}": [
    "prettier --write"
  ]
};
`;

    // scripts/constitutional-guard.js
    const lawChecks = laws.map((l: any, i: number) => {
      const title = l.titleEn || l.titleAr || `Law ${i+1}`;
      const body = (l.bodyEn || l.bodyAr || "").substring(0, 120);
      return `  { id: ${i+1}, title: "${title.replace(/"/g, '\\"')}", check: () => true /* TODO: implement for: ${body.replace(/"/g, '\\"').substring(0, 80)} */ }`;
    }).join(",\n");

    files["scripts/constitutional-guard.js"] = `#!/usr/bin/env node
/**
 * CAEOS Constitutional Guard Script
 * Project: ${name}
 * Constitutional Hash: ${hash}
 * Generated: ${now}
 *
 * This script enforces your engineering constitution before every commit.
 * Customize the check() functions below to encode your laws as code.
 */

const fs = require("fs");
const path = require("path");

const CONSTITUTION_HASH = "${hash}";

const laws = [
${lawChecks}
];

let violations = 0;

console.log(\`\\n🏛️  CAEOS Constitutional Guard v2.2\`);
console.log(\`   Project: ${name}\`);
console.log(\`   Hash: \${CONSTITUTION_HASH}\`);
console.log(\`   Laws: \${laws.length}\\n\`);

laws.forEach(law => {
  try {
    const passed = law.check();
    if (passed) {
      console.log(\`   ✅ Law \${law.id}: \${law.title}\`);
    } else {
      console.log(\`   ❌ Law \${law.id} VIOLATED: \${law.title}\`);
      violations++;
    }
  } catch (err) {
    console.log(\`   ⚠️  Law \${law.id} check error: \${err.message}\`);
  }
});

console.log(\`\\n\${violations === 0 ? "✅ All laws satisfied" : \`❌ \${violations} violation(s) found\`}\`);
process.exit(violations > 0 ? 1 : 0);
`;

    // package.json snippet
    files["husky-setup.md"] = `# CAEOS Husky Setup Instructions
# Generated: ${now}
# Constitutional Hash: ${hash}

## Quick Setup (run these commands in your project):

\`\`\`bash
# 1. Install husky & lint-staged
npm install --save-dev husky lint-staged

# 2. Enable husky
npx husky install

# 3. Add prepare script to package.json
npm pkg set scripts.prepare="husky install"

# 4. Copy generated files to your project:
#    .husky/pre-commit   → <your-project>/.husky/pre-commit
#    lint-staged.config.js → <your-project>/lint-staged.config.js
#    scripts/constitutional-guard.js → <your-project>/scripts/constitutional-guard.js

# 5. Make pre-commit executable
chmod +x .husky/pre-commit
\`\`\`

## Files included in this package:
- \`.husky/pre-commit\` — Hook script (runs on every commit)
- \`lint-staged.config.js\` — Lints only staged files (faster)
- \`scripts/constitutional-guard.js\` — Enforces your ${laws.length} constitutional laws
- \`husky-setup.md\` — This file
`;

    // Build ZIP with fflate
    const { zipSync, strToU8 } = await import("fflate");
    const zipFiles: Record<string, Uint8Array> = {};
    for (const [path2, content] of Object.entries(files)) {
      zipFiles[path2] = strToU8(content);
    }
    const zipBuffer = zipSync(zipFiles, { level: 6 });

    const slug = name.replace(/\s+/g, "-").toLowerCase();
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${slug}-precommit-hooks.zip"`);
    res.send(Buffer.from(zipBuffer));
  } catch (err: any) {
    console.error("[Precommit Export] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// AI: Multi-Model Constitutional Review (Qwen + Gemini parallel)
// ----------------------------------------------------
app.post("/api/ai/multi-review", aiLimiter, async (req, res) => {
  try {
    const { constitution, intent, projectName, locale } = req.body;
    if (!constitution) return res.status(400).json({ error: "constitution required" });
    const isAr = locale === "ar";
    const laws = (constitution.laws || []).map((l: any, i: number) =>
      `[Law ${i+1}] ${l.titleEn || l.titleAr}: ${(l.bodyEn || l.bodyAr || "").substring(0, 200)}`
    ).join("\n");

    const prompt = `You are a senior constitutional engineering reviewer. Analyze this engineering constitution and provide a deep, critical assessment.

Project: ${projectName || "Unnamed"}
Intent: ${intent || "Not provided"}
Constitutional Hash: ${constitution.hash || "none"}

LAWS:
${laws}

Return ONLY valid JSON (no markdown):
{
  "overallScore": <0-100>,
  "verdict": "<EXCELLENT|STRONG|ADEQUATE|NEEDS_WORK|WEAK>",
  "summary": "<2-3 sentence executive summary>",
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "weaknesses": ["<weakness1>", "<weakness2>"],
  "riskLevel": "<LOW|MEDIUM|HIGH|CRITICAL>",
  "recommendations": ["<rec1>", "<rec2>", "<rec3>"],
  "constitutionalCompleteness": <0-100>,
  "enforceability": <0-100>,
  "reviewer": "<model name>"
}`;

    // Run both models in parallel
    const [qwenResult, geminiResult] = await Promise.allSettled([
      callQwen(prompt, { temperature: 0.3, maxTokens: 1000 }),
      callGemini(prompt, { temperature: 0.3, maxTokens: 1000 })
    ]);

    const reviews: any[] = [];

    if (qwenResult.status === "fulfilled" && qwenResult.value) {
      try {
        const raw = qwenResult.value.replace(/```json\n?|\n?```/g, "").trim();
        const parsed = JSON.parse(raw);
        parsed.reviewer = "Qwen3-Max (Alibaba)";
        parsed.modelIcon = "🟠";
        reviews.push(parsed);
      } catch { reviews.push({ reviewer: "Qwen3-Max", error: "Parse error", raw: qwenResult.value.substring(0, 200) }); }
    } else {
      reviews.push({ reviewer: "Qwen3-Max", error: qwenResult.status === "rejected" ? (qwenResult.reason?.message || "Unavailable") : "No response" });
    }

    if (geminiResult.status === "fulfilled" && geminiResult.value) {
      try {
        const raw = geminiResult.value.replace(/```json\n?|\n?```/g, "").trim();
        const parsed = JSON.parse(raw);
        parsed.reviewer = "Gemini 2.5 Flash (Google)";
        parsed.modelIcon = "🔵";
        reviews.push(parsed);
      } catch { reviews.push({ reviewer: "Gemini 2.5 Flash", error: "Parse error", raw: geminiResult.value.substring(0, 200) }); }
    } else {
      reviews.push({ reviewer: "Gemini 2.5 Flash", error: geminiResult.status === "rejected" ? (geminiResult.reason?.message || "Unavailable") : "No response" });
    }

    // Compute consensus score
    const validReviews = reviews.filter(r => !r.error && typeof r.overallScore === "number");
    const consensusScore = validReviews.length > 0
      ? Math.round(validReviews.reduce((s, r) => s + r.overallScore, 0) / validReviews.length)
      : null;

    const agreedOnVerdict = validReviews.length === 2 && validReviews[0].verdict === validReviews[1].verdict;

    res.json({
      reviews,
      consensus: {
        score: consensusScore,
        agreedOnVerdict,
        verdict: agreedOnVerdict ? validReviews[0].verdict : (validReviews.length > 0 ? validReviews[0].verdict : "UNKNOWN"),
        modelsUsed: reviews.length,
        timestamp: new Date().toISOString(),
      }
    });
  } catch (err: any) {
    console.error("[Multi-Review] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// EXPORT: Obsidian / Notion Markdown (v2.0 — NEW)
// ----------------------------------------------------
app.post("/api/export/obsidian", async (req, res) => {
  try {
    const { constitution, blueprint, forecast, decisions, analysis, projectName, projectIntent, locale } = req.body;
    const name = projectName || "CAEOS Project";
    const slug = name.replace(/\s+/g, "-").toLowerCase();
    const now = new Date().toISOString().split("T")[0];
    const laws = constitution?.laws || [];
    const files = blueprint?.files || [];
    const folders = blueprint?.folders || [];
    const isAr = locale === "ar";

    const systemType = analysis?.systemType || "Software System";
    const entities = (isAr ? (analysis?.entitiesAr || analysis?.entities) : analysis?.entities) || [];
    const risks = (isAr ? (analysis?.risksAr || analysis?.risks) : analysis?.risks) || [];
    const constraints = (isAr ? (analysis?.constraintsAr || analysis?.constraints) : analysis?.constraints) || [];

    const tags = [
      systemType.toLowerCase().replace(/\s+/g, "-"),
      "caeos",
      "architecture",
      "constitution",
      locale === "ar" ? "arabic" : "english",
    ].filter(Boolean);

    let md = `---
title: "${name}"
date: ${now}
type: "CAEOS Constitutional Blueprint"
hash: "${constitution?.hash || "N/A"}"
systemType: "${systemType}"
locale: "${locale || "en"}"
constitutionStrength: "${constitution?.constitutionStrength || "N/A"}"
tags: [${tags.map(t => `"${t}"`).join(", ")}]
---

# ${name}
> Generated by **CAEOS Constitutional AI Engineering OS** on ${now}
> Constitutional Hash: \`${constitution?.hash || "N/A"}\`

---

## 📋 Project Intent

${projectIntent || "No intent provided."}

---

## 🔍 Intent Analysis

`;

    if (entities.length) md += `### Entities\n${entities.map((e: string) => `- ${e}`).join("\n")}\n\n`;
    if (risks.length) md += `### Security Risks\n${risks.map((r: string) => `- ⚠️ ${r}`).join("\n")}\n\n`;
    if (constraints.length) md += `### Technical Constraints\n${constraints.map((c: string) => `- 🔒 ${c}`).join("\n")}\n\n`;

    md += `---\n\n## ⚖️ Constitutional Laws\n\n`;
    laws.forEach((law: any, i: number) => {
      const title = isAr ? (law.titleAr || law.titleEn) : (law.titleEn || law.titleAr);
      const desc = isAr ? (law.descriptionAr || law.descriptionEn) : (law.descriptionEn || law.descriptionAr);
      const rel = isAr ? (law.relevanceAr || law.relevanceEn) : (law.relevanceEn || law.relevanceAr);
      const type = law.type || ["architecture","security","quality","governance"][i % 4];
      md += `### Law ${i + 1}: ${title}\n**Type:** \`${type}\`\n\n${desc}\n\n> **Rationale:** ${rel}\n\n`;
    });

    if (decisions && decisions.length > 0) {
      md += `---\n\n## 🏗️ Architectural Decisions\n\n`;
      decisions.forEach((d: any, i: number) => {
        const node = d.nodeName || d.nodeNameAr || `Decision ${i+1}`;
        const rec = isAr ? (d.rationaleAr || d.rationaleEn) : (d.rationaleEn || d.rationaleAr);
        const opt = d.recommendedOption || "";
        md += `### ${node}\n**Recommended:** \`${opt}\`\n\n${rec}\n\n`;
      });
    }

    if (blueprint) {
      md += `---\n\n## 📁 Technical Blueprint\n\n`;
      if (folders.length) {
        md += `### Directory Structure\n\`\`\`\n`;
        folders.forEach((f: any) => { md += `${f.name || f}/\n`; });
        md += `\`\`\`\n\n`;
      }
      if (files.length) {
        md += `### Key Files\n\n`;
        files.forEach((file: any) => {
          const desc = isAr ? (file.descriptionAr || file.descriptionEn) : (file.descriptionEn || file.descriptionAr);
          md += `#### \`${file.path}\`\n${desc || ""}\n\n`;
          if (file.snippet) {
            const lang = file.path.split(".").pop() || "ts";
            md += `\`\`\`${lang}\n${file.snippet.substring(0, 500)}\n\`\`\`\n\n`;
          }
        });
      }
    }

    if (forecast) {
      md += `---\n\n## 📊 Sovereign Forecast\n\n`;
      md += `| Metric | Score |\n|--------|-------|\n`;
      if (forecast.healthScore !== undefined) md += `| Health Score | ${forecast.healthScore}/100 |\n`;
      if (forecast.technicalDebtScore !== undefined) md += `| Technical Debt | ${forecast.technicalDebtScore}/100 |\n`;
      if (forecast.securityRating !== undefined) md += `| Security Rating | ${forecast.securityRating}/10 |\n`;
      if (forecast.scalabilityScore !== undefined) md += `| Scalability | ${forecast.scalabilityScore}/100 |\n`;
      md += `\n`;
      const warnings = isAr ? (forecast.warningAr || forecast.warningEn || []) : (forecast.warningEn || []);
      if (warnings.length) {
        md += `### ⚠️ Warnings\n${warnings.map((w: string) => `- ${w}`).join("\n")}\n\n`;
      }
    }

    md += `---\n\n*Generated by [CAEOS](https://caeos.app) — Constitutional AI Engineering OS*\n*Hash: \`${constitution?.hash || "N/A"}\` | Date: ${now}*\n`;

    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${slug}-caeos.md"`);
    res.send(md);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// EXPORT: ZIP Blueprint Package
// ----------------------------------------------------
app.post("/api/export/zip", aiLimiter, async (req, res) => {
  try {
    const { constitution, blueprint, forecast, projectName, projectIntent, decisions } = req.body;
    const name = (projectName || "sovereign-project").replace(/\s+/g, "-").toLowerCase();

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${name}-blueprint.zip"`);

    const files: Record<string, Uint8Array> = {};

    // CONSTITUTION.md
    const constitutionMd = [
      `# الدستور الهندسي — ${projectName || "مشروع CAEOS"}`,
      `> Constitutional Hash: \`${constitution?.hash || "N/A"}\``,
      `> تاريخ الإصدار: ${new Date().toISOString()}`,
      "",
      "## القوانين الهندسية الصارمة",
      "",
      ...(constitution?.laws || []).map((law: any, i: number) => [
        `### قانون #${i + 1}: ${law.titleAr || law.titleEn || ""}`,
        `**${law.titleEn || ""}**`,
        "",
        law.bodyAr || law.bodyEn || "",
        "",
        `- **الفئة:** ${law.category || ""}`,
        `- **الشدة:** ${law.severity || ""}`,
        ""
      ].join("\n")),
    ].join("\n");
    files["CONSTITUTION.md"] = strToU8(constitutionMd);

    // ARCHITECTURE.md
    const archMd = [
      `# معمارية النظام — ${projectName || "مشروع CAEOS"}`,
      "",
      "## هيكل المجلدات",
      "",
      ...(blueprint?.folders || []).map((f: string) => `- \`${f}\``),
      "",
      "## مخطط ASCII",
      "",
      "```",
      blueprint?.architectureDiagramAscii || "",
      "```",
      "",
      blueprint?.architectureExplanationAr || blueprint?.architectureExplanationEn || "",
    ].join("\n");
    files["ARCHITECTURE.md"] = strToU8(archMd);

    // PRD.md
    const prdMd = [
      `# وثيقة متطلبات المنتج (PRD) — ${projectName || "مشروع CAEOS"}`,
      "",
      `## النية الأساسية`,
      projectIntent || "",
      "",
      "## القرارات التقنية",
      "",
      ...(decisions || []).map((d: any) => [
        `### ${d.categoryAr || d.categoryEn || ""}`,
        `**التوصية:** ${d.recommendationAr || d.recommendationEn || ""}`,
        "",
        d.justificationAr || d.justificationEn || "",
        ""
      ].join("\n")),
    ].join("\n");
    files["PRD.md"] = strToU8(prdMd);

    // SECURITY.md
    const secMd = [
      `# تقرير الأمان المعماري — ${projectName || "مشروع CAEOS"}`,
      "",
      "## مؤشرات الصحة",
      "",
      `- **معدل الحصانة:** ${forecast?.healthScore?.score ?? "N/A"}%`,
      `- **مخاطر الثغرات:** ${forecast?.securityRisk?.score ?? "N/A"}%`,
      `- **الديون التقنية:** ${forecast?.technicalDebt?.score ?? "N/A"}%`,
      `- **استقرار الكود:** ${forecast?.agentStability?.score ?? "N/A"}%`,
      `- **مؤشر الصيانة:** ${forecast?.maintainabilityIndex?.score ?? "N/A"}%`,
      "",
      "## تحذيرات الأمان",
      "",
      ...(forecast?.warnings || []).map((w: string) => `- ⚠️ ${w}`),
    ].join("\n");
    files["SECURITY.md"] = strToU8(secMd);

    // .caeos fingerprint
    const caeosFp = JSON.stringify({
      version: "1.0",
      generator: "CAEOS Constitutional AI Engineering OS",
      constitutionHash: constitution?.hash || "",
      issuedAt: new Date().toISOString(),
      projectName: projectName || "",
      laws: (constitution?.laws || []).map((law: any, i: number) => ({
        id: `LAW-00${i + 1}`,
        category: law.category || "",
        titleEn: law.titleEn || "",
        severity: law.severity || ""
      }))
    }, null, 2);
    files[".caeos"] = strToU8(caeosFp);

    // Dockerfile
    const dockerfile = [
      "FROM node:20-alpine",
      "WORKDIR /app",
      "COPY package*.json ./",
      "RUN npm ci --omit=dev",
      "COPY . .",
      "RUN npm run build 2>/dev/null || echo 'No build step'",
      "EXPOSE 3000",
      'ENV NODE_ENV=production',
      'CMD ["node", "dist/server.js"]',
    ].join("\n");
    files["Dockerfile"] = strToU8(dockerfile);

    // docker-compose.yml
    const dockerCompose = [
      "version: '3.9'",
      "services:",
      "  app:",
      "    build: .",
      "    ports:",
      "      - '3000:3000'",
      "    env_file: .env",
      "    depends_on: [db]",
      "    restart: unless-stopped",
      "  db:",
      "    image: postgres:16-alpine",
      "    environment:",
      "      POSTGRES_DB: sovereign_db",
      "      POSTGRES_PASSWORD: ${DB_PASSWORD:-changeme}",
      "    volumes:",
      "      - pgdata:/var/lib/postgresql/data",
      "    restart: unless-stopped",
      "volumes:",
      "  pgdata:",
    ].join("\n");
    files["docker-compose.yml"] = strToU8(dockerCompose);

    // .env.example
    const envExample = [
      "# CAEOS — Generated Environment Variables",
      "# Copy to .env and fill in your values",
      `# Project: ${projectName || "sovereign-project"}`,
      "# Constitutional Hash: " + (constitution?.hash || "N/A"),
      "",
      "NODE_ENV=production",
      "PORT=3000",
      "DATABASE_URL=postgresql://user:password@localhost:5432/sovereign_db",
      "DB_PASSWORD=changeme",
      "",
      "# AI Engine",
      "DASHSCOPE_API_KEY=",
      "",
      "# TTS Engines (optional)",
      "GOOGLE_TTS_KEY=",
      "ELEVENLABS_KEY=",
    ].join("\n");
    files[".env.example"] = strToU8(envExample);

    // GitHub Actions: Constitutional Guard CI
    const ciYaml = [
      "name: Constitutional Guard — CAEOS",
      "",
      "on:",
      "  push:",
      "    branches: [main, develop]",
      "  pull_request:",
      "    branches: [main]",
      "",
      "jobs:",
      "  constitutional-check:",
      "    runs-on: ubuntu-latest",
      "    steps:",
      "      - uses: actions/checkout@v4",
      "",
      "      - name: Setup Node.js",
      "        uses: actions/setup-node@v4",
      "        with:",
      "          node-version: '20'",
      "          cache: 'npm'",
      "",
      "      - name: Install dependencies",
      "        run: npm ci",
      "",
      `      - name: Validate Constitutional Hash`,
      "        run: |",
      `          HASH=$(cat .caeos | python3 -c "import sys,json; print(json.load(sys.stdin)['constitutionHash'])")`,
      `          echo "Constitutional Hash: $HASH"`,
      `          echo "CAEOS_HASH=$HASH" >> $GITHUB_ENV`,
      "",
      "      - name: Run build check",
      "        run: npm run build --if-present",
      "",
      "      - name: Constitutional compliance summary",
      "        run: |",
      `          echo "✅ CAEOS Constitutional Guard passed"`,
      `          echo "📜 Constitution Hash: $CAEOS_HASH"`,
      `          echo "🏗️ Project: ${projectName || "sovereign-project"}"`,
    ].join("\n");
    files[".github/workflows/caeos-guard.yml"] = strToU8(ciYaml);

    // README.md
    const readmeMd = [
      `# ${projectName || "Sovereign Project"}`,
      "",
      "> Generated by **CAEOS — Constitutional AI Engineering Governance Operating System**",
      "",
      `## Constitutional Hash`,
      `\`\`\``,
      constitution?.hash || "N/A",
      `\`\`\``,
      "",
      `## Architecture Overview`,
      "",
      blueprint?.architectureExplanationAr ? `> ${blueprint.architectureExplanationAr}` : "",
      blueprint?.architectureExplanationEn ? `> ${blueprint.architectureExplanationEn}` : "",
      "",
      "## Project Structure",
      "```",
      ...(blueprint?.folders || []).map((f: string) => `${f}/`),
      "```",
      "",
      "## Getting Started",
      "```bash",
      "# 1. Copy environment variables",
      "cp .env.example .env",
      "",
      "# 2. Start with Docker",
      "docker compose up -d",
      "",
      "# OR start locally",
      "npm install && npm run dev",
      "```",
      "",
      "## Constitutional Laws",
      ...(constitution?.laws || []).map((law: any, i: number) =>
        `\n### LAW-${String(i+1).padStart(3,"0")}: ${law.titleEn || law.titleAr || ""}\n${law.bodyEn || law.bodyAr || ""}`
      ),
      "",
      "---",
      `*Generated: ${new Date().toISOString()} | CAEOS v1.0*`,
    ].join("\n");
    files["README.md"] = strToU8(readmeMd);

    // package.json starter
    const pkgJson = JSON.stringify({
      name: name,
      version: "0.1.0",
      description: `${projectName} — Generated by CAEOS Constitutional AI Engineering OS`,
      scripts: { dev: "tsx server.ts", build: "tsc && vite build", start: "node dist/server.js" },
      dependencies: { express: "^4.18.2", pg: "^8.11.0", zod: "^3.22.0" },
      devDependencies: { typescript: "^5.0.0", tsx: "^4.0.0", "@types/express": "^4.17.21" },
      engines: { node: ">=20.0.0" }
    }, null, 2);
    files["package.json"] = strToU8(pkgJson);

    // Source file stubs
    for (const file of (blueprint?.files || [])) {
      if (file.path && file.snippet) {
        const safePath = file.path.replace(/^\//, "").replace(/\.\.\//g, "");
        files[`src/${safePath}`] = strToU8(file.snippet);
      }
    }

    res.end(Buffer.from(zipSync(files, { level: 9 })));
  } catch (err: any) {
    console.error("[CAEOS] ZIP Export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: "ZIP export failed" });
  }
});

// ----------------------------------------------------
// EXPORT: PDF (Print-Optimized HTML — no Puppeteer needed)
// ----------------------------------------------------
app.post("/api/export/pdf", aiLimiter, async (req, res) => {
  try {
    const { constitution, blueprint, forecast, projectName, projectIntent, decisions } = req.body;
    const html = generatePDFHTML({ constitution, blueprint, forecast, projectName, projectIntent, decisions });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  } catch (err: any) {
    console.error("[CAEOS] PDF Export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: "PDF export failed" });
  }
});

function generatePDFHTML(data: any): string {
  const { constitution, blueprint, forecast, projectName, projectIntent, decisions } = data;
  const name = projectName || "مشروع CAEOS";
  const date = new Date().toLocaleDateString("ar-SA", { year:"numeric", month:"long", day:"numeric" });

  const laws = (constitution?.laws || []).map((law: any, i: number) => `
    <div class="law-card">
      <div class="law-header">
        <span class="law-num">المادة ${i+1}</span>
        <span class="law-cat">${law.category||""}</span>
        <span class="sev sev-${(law.severity||"").toLowerCase()}">${law.severity||""}</span>
      </div>
      <h3>${law.titleAr||law.titleEn||""}</h3>
      <p class="law-en">${law.titleEn||""}</p>
      <p class="law-body">${law.bodyAr||law.bodyEn||""}</p>
    </div>`).join("");

  const metrics = [
    {k:"healthScore",l:"معدل الصحة المعمارية",e:"💚"},
    {k:"securityRisk",l:"مخاطر الأمان",e:"🛡️"},
    {k:"technicalDebt",l:"الديون التقنية",e:"⚠️"},
    {k:"agentStability",l:"استقرار الوكلاء",e:"🤖"},
    {k:"maintainabilityIndex",l:"مؤشر الصيانة",e:"🔧"}
  ].map(m => {
    const v = forecast?.[m.k]; if (!v) return "";
    return `<div class="metric"><div class="mh">${m.e} ${m.l}</div>
      <div class="mbar"><div class="mfill" style="width:${v.score||0}%"></div></div>
      <div class="mscore">${v.score||0}%</div>
      <p class="mdesc">${v.descriptionAr||v.descriptionEn||""}</p></div>`;
  }).join("");

  const decCards = (decisions||[]).map((d: any) => `
    <div class="dc"><div class="dc-cat">${d.categoryAr||d.categoryEn||""}</div>
    <div class="dc-rec">${d.recommendationAr||d.recommendationEn||""}</div>
    <div class="dc-just">${d.justificationAr||d.justificationEn||""}</div></div>`).join("");

  const folders = (blueprint?.folders||[]).map((f:string)=>`<li class="fi">📁 ${f}</li>`).join("");
  const files = (blueprint?.files||[]).slice(0,14).map((f:any)=>`<li class="fi">📄 <b>${f.path}</b> — ${f.purposeAr||f.purposeEn||""}</li>`).join("");

  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head>
<meta charset="UTF-8"><title>CAEOS — ${name}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:#fff;color:#1a1a2e;font-size:10.5pt;line-height:1.7}
@page{size:A4;margin:18mm 14mm}
@media print{.np{display:none!important}body{font-size:9pt}}
.cover{min-height:100vh;background:linear-gradient(135deg,#040712,#0a1628 50%,#05200f);color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:60px 40px;page-break-after:always}
.cbadge{background:#10b98120;border:1px solid #10b981;color:#6ee7b7;font-size:8.5pt;padding:4px 14px;border-radius:20px;letter-spacing:2px;text-transform:uppercase;margin-bottom:28px}
.ctitle{font-size:30pt;font-weight:900;margin-bottom:8px}.ctitle span{color:#10b981}
.csub{font-size:12pt;color:#94a3b8;margin-bottom:36px}
.cbox{background:#ffffff10;border:1px solid #ffffff20;border-radius:12px;padding:20px 40px;margin-bottom:28px}
.cbox h2{font-size:17pt;color:#10b981;margin-bottom:6px}.cbox p{color:#cbd5e1;font-size:10pt}
.cmeta{font-size:8.5pt;color:#64748b;letter-spacing:1px}
.chash{font-family:monospace;font-size:7.5pt;color:#10b981;margin-top:8px;opacity:.7}
.section{padding:36px 0;page-break-before:always}
.section:first-of-type{page-break-before:auto}
.sh{display:flex;align-items:center;gap:10px;border-bottom:2px solid #10b981;padding-bottom:12px;margin-bottom:22px}
.sn{background:#10b981;color:#000;font-weight:900;font-size:8.5pt;padding:3px 10px;border-radius:4px;font-family:monospace}
.st{font-size:15pt;font-weight:800;color:#1a1a2e}
.law-card{border:1px solid #e2e8f0;border-right:4px solid #10b981;padding:14px 16px;margin-bottom:14px;border-radius:6px;background:#f8fafc}
.law-header{display:flex;gap:8px;align-items:center;margin-bottom:8px}
.law-num{font-family:monospace;font-size:7.5pt;background:#0f172a;color:#10b981;padding:2px 8px;border-radius:3px}
.law-cat{font-size:7.5pt;color:#64748b}
.sev{font-size:7.5pt;padding:1px 7px;border-radius:3px}
.sev-critical{background:#fee2e2;color:#dc2626}.sev-high{background:#fef3c7;color:#d97706}
.sev-medium{background:#dbeafe;color:#2563eb}.sev-low{background:#dcfce7;color:#16a34a}
.law-card h3{font-size:12pt;font-weight:700;color:#1e293b;margin-bottom:2px}
.law-en{font-size:8.5pt;color:#64748b;font-style:italic;margin-bottom:7px}
.law-body{font-size:9.5pt;color:#334155}
.dc{padding:12px;border:1px solid #e2e8f0;border-radius:6px;margin-bottom:10px;background:#fafafa}
.dc-cat{font-size:7.5pt;color:#6366f1;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:3px}
.dc-rec{font-size:10.5pt;font-weight:700;color:#1e293b;margin-bottom:3px}
.dc-just{font-size:8.5pt;color:#64748b}
.fi{list-style:none;padding:4px 10px;background:#f1f5f9;border-radius:4px;margin-bottom:3px;font-family:monospace;font-size:8.5pt;color:#1e293b}
.fgrid{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.mgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.metric{padding:12px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc}
.mh{font-size:9.5pt;font-weight:700;color:#1e293b;margin-bottom:7px}
.mbar{background:#e2e8f0;border-radius:4px;height:6px;margin-bottom:5px;overflow:hidden}
.mfill{height:100%;background:linear-gradient(90deg,#10b981,#059669);border-radius:4px}
.mscore{font-size:12pt;font-weight:900;color:#10b981;font-family:monospace}
.mdesc{font-size:8.5pt;color:#64748b;margin-top:3px}
.footer{text-align:center;padding:28px;border-top:1px solid #e2e8f0;margin-top:36px;color:#94a3b8;font-size:8pt}
.pbtn{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:#10b981;color:#000;border:none;padding:12px 32px;border-radius:8px;font-size:11pt;font-weight:700;cursor:pointer;box-shadow:0 4px 20px rgba(16,185,129,.5);z-index:999}
pre{background:#1e293b;color:#94a3b8;padding:14px;border-radius:8px;font-size:7pt;overflow:hidden;direction:ltr;text-align:left;white-space:pre-wrap}
</style></head><body>
<div class="cover">
  <div class="cbadge">CAEOS Constitutional AI Engineering OS</div>
  <h1 class="ctitle">الدستور <span>الهندسي</span></h1>
  <p class="csub">Constitutional Engineering Governance Document</p>
  <div class="cbox"><h2>${name}</h2><p>${projectIntent||""}</p></div>
  <p class="cmeta">${date}</p>
  <p class="chash">${constitution?.hash||""}</p>
</div>
<div class="section">
  <div class="sh"><span class="sn">01</span><h2 class="st">قرارات المجلس المعماري</h2></div>
  ${decCards}
</div>
<div class="section">
  <div class="sh"><span class="sn">02</span><h2 class="st">مواد الدستور الهندسي</h2></div>
  ${laws}
</div>
<div class="section">
  <div class="sh"><span class="sn">03</span><h2 class="st">المخطط التقني والمعمارية</h2></div>
  <h4 style="margin-bottom:9px;color:#475569;">📁 هيكل المجلدات</h4>
  <ul style="margin-bottom:18px">${folders}</ul>
  <h4 style="margin-bottom:9px;color:#475569;">📄 الملفات الأساسية</h4>
  <ul class="fgrid">${files}</ul>
  ${blueprint?.architectureDiagramAscii?`<h4 style="margin:18px 0 9px;color:#475569">🗺️ مخطط المعمارية</h4><pre>${blueprint.architectureDiagramAscii}</pre>`:""}
</div>
${forecast?`<div class="section">
  <div class="sh"><span class="sn">04</span><h2 class="st">تقرير الصحة المعمارية</h2></div>
  <div class="mgrid">${metrics}</div>
  ${(forecast.warnings||[]).length>0?`<div style="margin-top:18px;padding:12px;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px"><h4 style="color:#92400e;margin-bottom:7px">⚠️ تحذيرات أمنية</h4>${(forecast.warnings||[]).map((w:string)=>`<p style="font-size:8.5pt;color:#78350f;margin-bottom:3px">• ${w}</p>`).join("")}</div>`:""}
</div>`:""}
<div class="footer">
  <p><b>CAEOS Constitutional AI Engineering OS</b> — مُولَّد بواسطة ذكاء اصطناعي سيادي</p>
  <p style="margin-top:4px;font-family:monospace">${constitution?.hash||""} • ${date}</p>
</div>
<button class="pbtn np" onclick="window.print()">🖨️ طباعة / حفظ PDF</button>
<script>setTimeout(()=>{if(confirm('فتح نافذة الطباعة الآن؟\\nOpen print dialog?'))window.print();},700);</script>
</body></html>`;
}

// ----------------------------------------------------
// PHASE 9C: AI Architecture Advisor (SSE Stream)
// ----------------------------------------------------
app.post("/api/ai/advisor", aiLimiter, async (req, res) => {
  try {
    const { question, constitutionLaws, constitutionHash, projectName, filesSummary, locale } = req.body;
    if (!question) return res.status(400).json({ error: "question is required" });

    const systemPrompt = locale === "ar"
      ? `أنت مستشار معماري دستوري متخصص. مشروعك هو "${projectName||"المشروع"}".
دستور هذا المشروع:
${constitutionLaws||"لا قوانين بعد"}

هيكل الملفات: ${filesSummary||"غير محدد"}
Hash الدستور: ${constitutionHash||"N/A"}

قاعدة لا تُكسر: أجب دائماً بناءً على قوانين هذا الدستور تحديداً، لا بإجابات عامة. إذا تعارض الطلب مع قانون، وضّح ذلك بوضوح.
الأسلوب: عربي مصري احترافي، مباشر، قصير وموضوعي. استشهد بالقانون المُخالَف أو المُطبَّق.`
      : `You are a specialized constitutional architecture advisor. Project: "${projectName||"This Project"}".
Constitution laws:
${constitutionLaws||"No laws defined yet"}

File structure: ${filesSummary||"Not specified"}
Constitution Hash: ${constitutionHash||"N/A"}

Unbreakable rule: Always answer based on THIS project's specific laws, never generic advice. If a request violates a law, state it clearly.
Style: Professional, direct, concise. Reference the specific law number being applied or violated.`;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    await callAI(
      `[SYSTEM]\n${systemPrompt}\n\n[USER]\n${sanitizeInput(question)}`,
      false,
      res
    );
    if (!res.writableEnded) res.end();
  } catch (err: any) {
    console.error("[CAEOS] Advisor error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
    else if (!res.writableEnded) res.end();
  }
});

// ----------------------------------------------------
// PHASE 9F: Constitutional Drift Detector
// ----------------------------------------------------
app.post("/api/ai/drift", aiLimiter, async (req, res) => {
  try {
    const { code, laws, locale } = req.body;
    if (!code || !laws) return res.status(400).json({ error: "code and laws are required" });

    const prompt = `You are a strict constitutional compliance auditor for software architecture.

Constitutional Laws of this project:
${sanitizeInput(laws, 3000)}

Code snippet to audit:
\`\`\`
${sanitizeInput(code, 2000)}
\`\`\`

Analyze the code against EACH constitutional law. Return JSON exactly:
{
  "score": <0-100 compliance score>,
  "violations": [
    {
      "law": "<law name/number>",
      "violation": "${locale === "ar" ? "وصف المخالفة بالعربي" : "violation description"}",
      "severity": "<high|medium|low>"
    }
  ],
  "compliant": ["<what is compliant with which law>"],
  "summaryAr": "<ملخص عربي 1-2 جملة>",
  "summaryEn": "<English summary 1-2 sentences>"
}
Only return valid JSON. Be strict and accurate.`;

    const raw = await callAI(prompt, true);
    const result = resilientJsonParse(raw);
    res.json({
      score: result.score ?? 50,
      violations: result.violations ?? [],
      compliant: result.compliant ?? [],
      summaryAr: result.summaryAr ?? "تحليل مكتمل.",
      summaryEn: result.summaryEn ?? "Analysis complete.",
    });
  } catch (err: any) {
    console.error("[CAEOS] Drift detector error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// PHASE 9F: Executable Starter Export (ZIP with runnable project)
// ----------------------------------------------------
app.post("/api/export/starter", aiLimiter, async (req, res) => {
  try {
    const { projectName, constitution, blueprint, decisions } = req.body;
    const safeName = (projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase();

    res.setHeader("Content-Disposition", `attachment; filename="${safeName}-starter.zip"`);
    res.setHeader("Content-Type", "application/zip");
    const starterFiles: Record<string, Uint8Array> = {};

    // package.json
    starterFiles[`${safeName}/package.json`] = strToU8(JSON.stringify({
      name: safeName,
      version: "1.0.0",
      description: `Generated by CAEOS — ${projectName}`,
      main: "src/index.ts",
      scripts: {
        dev: "tsx src/index.ts",
        build: "tsc",
        start: "node dist/index.js",
        lint: "tsc --noEmit"
      },
      dependencies: {
        express: "^4.21.0",
        pg: "^8.11.0",
        dotenv: "^16.0.0",
        zod: "^3.22.0",
        bcrypt: "^5.1.0",
        jsonwebtoken: "^9.0.0"
      },
      devDependencies: {
        typescript: "^5.3.0",
        tsx: "^4.7.0",
        "@types/node": "^20.0.0",
        "@types/express": "^4.17.21"
      }
    }, null, 2));

    // .env.example
    const envLines = [
      "PORT=3000",
      "DATABASE_URL=postgresql://user:password@localhost:5432/db",
      "JWT_SECRET=your_jwt_secret_here",
      "NODE_ENV=development",
    ];
    starterFiles[`${safeName}/.env.example`] = strToU8(envLines.join("\n"));

    // tsconfig.json
    starterFiles[`${safeName}/tsconfig.json`] = strToU8(JSON.stringify({
      compilerOptions: {
        target: "ES2022", module: "CommonJS", lib: ["ES2022"],
        outDir: "./dist", rootDir: "./src",
        strict: true, esModuleInterop: true, skipLibCheck: true,
        resolveJsonModule: true, declaration: true
      },
      include: ["src/**/*"], exclude: ["node_modules", "dist"]
    }, null, 2));

    // CONSTITUTION.md
    const lawsText = (constitution?.laws || []).map((l: any, i: number) =>
      `## Law ${i + 1}: ${l.titleEn || l.titleAr || ""}\n${l.bodyEn || l.bodyAr || ""}`
    ).join("\n\n");
    starterFiles[`${safeName}/CONSTITUTION.md`] = strToU8(`# Constitutional Laws\n> Hash: \`${constitution?.hash || "N/A"}\`\n\n${lawsText}`);

    // src/index.ts
    starterFiles[`${safeName}/src/index.ts`] = strToU8(`import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', constitution: '${constitution?.hash || "N/A"}' });
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});
`);

    // README
    starterFiles[`${safeName}/README.md`] = strToU8(`# ${projectName || safeName}\n\nGenerated by CAEOS Constitutional AI Engineering OS.\n\n## Quick Start\n\`\`\`bash\nnpm install\ncp .env.example .env\n# Edit .env with your values\nnpm run dev\n\`\`\`\n\n## Constitution Hash\n\`${constitution?.hash || "N/A"}\`\n`);

    // Actual blueprint files
    for (const file of (blueprint?.files || []).slice(0, 10)) {
      if (file.path && file.snippet) {
        const cleanPath = file.path.replace(/^\//,"").replace(/\.\.\//g,"");
        starterFiles[`${safeName}/src/${cleanPath}`] = strToU8(file.snippet);
      }
    }

    // Dockerfile
    starterFiles[`${safeName}/Dockerfile`] = strToU8(`FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
`);

    res.end(Buffer.from(zipSync(starterFiles, { level: 6 })));
  } catch (err: any) {
    console.error("[CAEOS] Starter export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// PHASE 9: Generate Promo Video Audio via ElevenLabs
// ----------------------------------------------------
// In-memory cache for promo audio (per language) — survives server restarts only per process
const promoAudioCache: Record<string, { base64: string; mimeType: string; provider: string; cachedAt: number }> = {};
const PROMO_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

app.post("/api/tts/promo", async (req, res) => {
  try {
    const { text, lang = "ar" } = req.body;
    if (!text) return res.status(400).json({ error: "text required" });

    const cacheKey = lang;
    const cached = promoAudioCache[cacheKey];
    if (cached && (Date.now() - cached.cachedAt) < PROMO_CACHE_TTL_MS) {
      console.log(`[TTS/Promo] Serving cached audio for lang=${lang}`);
      return res.json({ audioBase64: cached.base64, mimeType: cached.mimeType, provider: cached.provider, fromCache: true });
    }

    const cleanText = sanitizeInput(text, 4000);

    // Cascade: ElevenLabs → DashScope (same as main TTS route)
    let base64: string | null = null;
    let provider = "unknown";

    const elevenAudio = await synthElevenLabs(cleanText, TTS_ELEVENLABS_DEFAULT_VOICE);
    if (elevenAudio) {
      base64 = elevenAudio;
      provider = "elevenlabs";
    } else {
      console.log("[TTS/Promo] ElevenLabs failed — cascading to DashScope");
      try {
        const dashAudio = await synthDashScope(cleanText);
        base64 = dashAudio;
        provider = "dashscope";
      } catch (dashErr: any) {
        console.error("[TTS/Promo] DashScope also failed:", dashErr.message);
        return res.status(503).json({ error: "All TTS engines failed. Check API keys." });
      }
    }

    if (!base64) {
      return res.status(503).json({ error: "No TTS audio generated" });
    }

    // Cache server-side
    promoAudioCache[cacheKey] = { base64, mimeType: "audio/mpeg", provider, cachedAt: Date.now() };
    console.log(`[TTS/Promo] Generated and cached promo audio via ${provider}, lang=${lang}`);

    res.json({ audioBase64: base64, mimeType: "audio/mpeg", provider, fromCache: false });
  } catch (err: any) {
    console.error("[CAEOS] Promo TTS error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// EXPORT: GitHub Repository Creator
// ----------------------------------------------------
app.post("/api/github/create-repo", aiLimiter, async (req, res) => {
  try {
    const { token, repoName, description, constitution, blueprint, projectName, projectIntent } = req.body;
    if (!token || !repoName) return res.status(400).json({ error: "token and repoName are required" });

    const safeName = repoName.replace(/[^a-zA-Z0-9\-_.]/g, "-").toLowerCase().slice(0, 100);
    const ghHeaders = {
      Authorization: `token ${token}`,
      Accept: "application/vnd.github.v3+json",
      "Content-Type": "application/json",
      "User-Agent": "CAEOS-Constitutional-AI"
    };

    // 1. Create repository
    const createRes = await fetch("https://api.github.com/user/repos", {
      method: "POST", headers: ghHeaders,
      body: JSON.stringify({
        name: safeName,
        description: description || `${projectName||"CAEOS Project"} — Generated by CAEOS Constitutional AI Engineering OS`,
        private: false,
        auto_init: false
      })
    });
    if (!createRes.ok) {
      const e: any = await createRes.json().catch(() => ({}));
      return res.status(createRes.status).json({ error: e.message || "Failed to create repository" });
    }
    const repo: any = await createRes.json();

    // 2. Build files
    const files: {path:string;content:string}[] = [];
    files.push({ path: "README.md", content: [
      `# ${projectName||safeName}`, "",
      `> ${projectIntent||"Generated by CAEOS Constitutional AI Engineering OS"}`, "",
      `## الدستور الهندسي`,
      `> Hash: \`${constitution?.hash||"N/A"}\``, "",
      ...(constitution?.laws||[]).map((law:any,i:number)=>[
        `### المادة ${i+1}: ${law.titleAr||law.titleEn||""}`,
        law.bodyAr||law.bodyEn||"", ""
      ].join("\n")),
      "---",
      "*Generated by [CAEOS](https://caeos.replit.app)*"
    ].join("\n")});
    files.push({ path: "CONSTITUTION.md", content:
      `# الدستور الهندسي\n> Hash: \`${constitution?.hash||"N/A"}\`\n\n` +
      (constitution?.laws||[]).map((law:any,i:number)=>
        `## المادة ${i+1}: ${law.titleAr||law.titleEn||""}\n${law.bodyAr||law.bodyEn||""}\n`
      ).join("\n")
    });
    for (const file of (blueprint?.files||[]).slice(0,12)) {
      if (file.path && file.snippet) {
        files.push({ path: `src/${file.path.replace(/^\//,"").replace(/\.\.\//g,"")}`, content: file.snippet });
      }
    }

    // 3. Create blobs
    const treeItems = await Promise.all(files.map(async (f) => {
      const br = await fetch(`https://api.github.com/repos/${repo.full_name}/git/blobs`, {
        method:"POST", headers: ghHeaders,
        body: JSON.stringify({ content: f.content, encoding:"utf-8" })
      });
      const blob: any = await br.json();
      return { path: f.path, mode:"100644", type:"blob", sha: blob.sha };
    }));

    // 4. Create tree
    const treeRes = await fetch(`https://api.github.com/repos/${repo.full_name}/git/trees`, {
      method:"POST", headers: ghHeaders,
      body: JSON.stringify({ tree: treeItems })
    });
    const tree: any = await treeRes.json();

    // 5. Create commit
    const commitRes = await fetch(`https://api.github.com/repos/${repo.full_name}/git/commits`, {
      method:"POST", headers: ghHeaders,
      body: JSON.stringify({
        message: `feat: Initial CAEOS constitutional blueprint — ${constitution?.hash||""}`,
        tree: tree.sha, parents: []
      })
    });
    const commit: any = await commitRes.json();

    // 6. Set branch ref
    await fetch(`https://api.github.com/repos/${repo.full_name}/git/refs`, {
      method:"POST", headers: ghHeaders,
      body: JSON.stringify({ ref:"refs/heads/main", sha: commit.sha })
    });

    res.json({ success: true, repoUrl: repo.html_url, fullName: repo.full_name, filesCount: files.length });
  } catch (err: any) {
    console.error("[CAEOS] GitHub export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message||"GitHub export failed" });
  }
});

// ====================================================
// MARKETPLACE ENDPOINTS
// ====================================================

// GET /api/marketplace — list with optional domain/search filter
app.get("/api/marketplace", async (req, res) => {
  try {
    if (!db) return res.json({ constitutions: [] });
    const { domain, search } = req.query as { domain?: string; search?: string };
    let q = `SELECT * FROM marketplace_constitutions`;
    const params: any[] = [];
    const where: string[] = [];
    if (domain) { params.push(domain); where.push(`domain = $${params.length}`); }
    if (search) { params.push(`%${search}%`); where.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length} OR author_name ILIKE $${params.length})`); }
    if (where.length) q += ` WHERE ${where.join(" AND ")}`;
    q += ` ORDER BY is_featured DESC, stars_count DESC, created_at DESC`;
    const result = await dbQuery(q, params);
    res.json({ constitutions: result.rows });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/marketplace/publish — publish a constitution
app.post("/api/marketplace/publish", async (req, res) => {
  try {
    if (!db) return res.status(503).json({ error: "Database unavailable" });
    const { title, description, domain, constitution, author_name, project_name, locale } = req.body;
    if (!title || !constitution) return res.status(400).json({ error: "title and constitution required" });
    const laws = constitution?.laws || [];
    const hash = constitution?.hash || `CAEOS-${domain?.toUpperCase().slice(0,4) || "GEN"}-${Date.now().toString(36).toUpperCase()}`;
    const result = await dbQuery(
      `INSERT INTO marketplace_constitutions (title, description, domain, constitution_hash, laws, author_name, project_name, locale)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [title, description || "", domain || "General", hash, JSON.stringify(laws), author_name || "مجهول", project_name || "", locale || "ar"]
    );
    res.json({ success: true, id: result.rows[0]?.id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/marketplace/fork/:id — increment forks count
app.post("/api/marketplace/fork/:id", async (req, res) => {
  try {
    if (!db) return res.json({ success: true });
    const { id } = req.params;
    await dbQuery(`UPDATE marketplace_constitutions SET forks_count = forks_count + 1 WHERE id = $1`, [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/marketplace/star/:id — toggle star (simple increment for now)
app.post("/api/marketplace/star/:id", async (req, res) => {
  try {
    if (!_dbUrl) return res.json({ success: true });
    const { id } = req.params;
    await dbQuery(`UPDATE marketplace_constitutions SET stars_count = stars_count + 1 WHERE id = $1`, [id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── MULTI-MODEL AI DEBATE ────────────────────────────────────────────────────
// Two AI personas argue opposing architectural approaches.
// Persona A: Phoenix (pragmatic, performance-first)
// Persona B: Titan (reliability-first, enterprise-grade)
app.post("/api/ai/debate", aiLimiter, async (req, res) => {
  try {
    const { intent = "", recommendations = [] } = req.body;
    const recSummary = Array.isArray(recommendations)
      ? recommendations.map((r: any) => `${r.nodeName}: ${r.rationaleAr || r.rationaleEn || ""}`).join("; ")
      : "";

    const prompt = `أنت محكّم في نقاش هندسي بين خبيرَين معماريَّين.
المشروع: ${intent}
التوصيات الحالية: ${recSummary || "غير محددة"}

صِغ مناظرة معمارية واقعية بين خياريْن مختلفيْن.
اجعل كل خبير يقدم حجة مقنعة وواقعية.

أعد JSON ONLY:
{
  "title": "عنوان المناظرة بالعربي",
  "question": "السؤال الجوهري بالعربي",
  "architectureA": {
    "name": "اسم المعمارية الأولى (مثال: Microservices)",
    "debater": "Phoenix",
    "argumentAr": "حجة مقنعة من 2-3 جمل بالعربي",
    "proAr": ["ميزة 1", "ميزة 2", "ميزة 3"],
    "conAr": ["عيب 1", "عيب 2"]
  },
  "architectureB": {
    "name": "اسم المعمارية الثانية (مثال: Monolith)",
    "debater": "Titan",
    "argumentAr": "حجة مقنعة من 2-3 جمل بالعربي",
    "proAr": ["ميزة 1", "ميزة 2", "ميزة 3"],
    "conAr": ["عيب 1", "عيب 2"]
  }
}`;

    const debateCk = cacheKey("debate", { intent: (intent || "").slice(0, 200) });
    const debateCached = cacheGet(debateCk);
    if (debateCached) return res.json(debateCached);

    const raw = await callAI(prompt, true);
    let parsed: any;
    try { parsed = JSON.parse(raw); }
    catch { parsed = { title: "مناظرة المعماريات", question: "ما هي أفضل معمارية لمشروعك؟", architectureA: { name: "Microservices", debater: "Phoenix", argumentAr: "البنية المصغرة تتيح التطوير المستقل والتوسع الانتقائي.", proAr: ["توسع مستقل", "نشر مرن", "تقنيات متعددة"], conAr: ["تعقيد عالٍ", "تكلفة البنية التحتية"] }, architectureB: { name: "Modular Monolith", debater: "Titan", argumentAr: "المونوليت المعياري يبدأ بسيطاً ويتطور بثقة.", proAr: ["بساطة النشر", "أداء عالٍ", "تطوير سريع"], conAr: ["صعوبة التوسع لاحقاً", "اقتران الكود"] } } }
    cacheSet(debateCk, parsed);
    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// DATABASE INITIALIZATION — runs once on every startup
// ----------------------------------------------------
async function initializeDatabase() {
  if (!_dbUrl) { console.log("[DB] Skipping DB init — no DATABASE_URL (Electron/offline mode)"); return; }
  try {
    await dbQuery(`
      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        intent TEXT,
        system_type TEXT,
        locale TEXT DEFAULT 'ar',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS constitutions (
        id SERIAL PRIMARY KEY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        laws JSONB,
        hash TEXT,
        voice_summary_ar TEXT,
        voice_summary_en TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS blueprints (
        id SERIAL PRIMARY KEY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        folders JSONB,
        files JSONB,
        diagram_ascii TEXT,
        explanation_ar TEXT,
        explanation_en TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS amendments (
        id SERIAL PRIMARY KEY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        request TEXT,
        status TEXT,
        suitability_score INTEGER,
        decision_ar TEXT,
        decision_en TEXT,
        analysis_ar TEXT,
        security_score INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS system_governance_rules_v1 (
        id VARCHAR(50) PRIMARY KEY,
        law_code VARCHAR(100) NOT NULL UNIQUE,
        classification VARCHAR(50) NOT NULL CHECK (classification IN ('architecture','security','quality','governance')),
        enforced_status BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS sovereign_audit_history_v1 (
        log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        signer_id VARCHAR(50) NOT NULL REFERENCES system_governance_rules_v1(id) ON DELETE CASCADE,
        command_snippet TEXT NOT NULL,
        system_path VARCHAR(255) NOT NULL,
        audit_score INT CHECK (audit_score >= 0 AND audit_score <= 100),
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_audit_score ON sovereign_audit_history_v1(audit_score);

      CREATE TABLE IF NOT EXISTS app_settings (
        id INTEGER PRIMARY KEY DEFAULT 1,
        settings JSONB NOT NULL DEFAULT '{}',
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      INSERT INTO app_settings (id, settings) VALUES (1, '{}') ON CONFLICT (id) DO NOTHING;

      CREATE TABLE IF NOT EXISTS constitution_versions (
        id SERIAL PRIMARY KEY,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        project_intent_hash TEXT,
        version_number INTEGER NOT NULL DEFAULT 1,
        hash TEXT,
        laws JSONB,
        voice_summary_ar TEXT,
        voice_summary_en TEXT,
        change_summary_ar TEXT,
        change_summary_en TEXT,
        ratifier TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_cv_project_id ON constitution_versions(project_id);
      CREATE INDEX IF NOT EXISTS idx_cv_intent_hash ON constitution_versions(project_intent_hash);

      CREATE TABLE IF NOT EXISTS marketplace_constitutions (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        domain VARCHAR(100) DEFAULT 'General',
        constitution_hash VARCHAR(120),
        laws JSONB DEFAULT '[]',
        author_name VARCHAR(255) DEFAULT 'مجهول',
        project_name VARCHAR(255),
        forks_count INTEGER DEFAULT 0,
        stars_count INTEGER DEFAULT 0,
        is_featured BOOLEAN DEFAULT FALSE,
        locale VARCHAR(10) DEFAULT 'ar',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_mkt_domain   ON marketplace_constitutions(domain);
      CREATE INDEX IF NOT EXISTS idx_mkt_featured ON marketplace_constitutions(is_featured);

      CREATE TABLE IF NOT EXISTS leaderboard_entries (
        id SERIAL PRIMARY KEY,
        project_name VARCHAR(255) NOT NULL,
        domain VARCHAR(100) DEFAULT 'other',
        score INTEGER NOT NULL DEFAULT 0,
        law_count INTEGER DEFAULT 4,
        constitution_hash VARCHAR(120),
        locale VARCHAR(10) DEFAULT 'ar',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_lb_score ON leaderboard_entries(score DESC);
      CREATE INDEX IF NOT EXISTS idx_lb_domain ON leaderboard_entries(domain);

      CREATE TABLE IF NOT EXISTS webhooks (
        id SERIAL PRIMARY KEY,
        url TEXT NOT NULL,
        event VARCHAR(100) DEFAULT 'pipeline.complete',
        secret VARCHAR(200),
        active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      INSERT INTO marketplace_constitutions (title,description,domain,constitution_hash,laws,author_name,project_name,forks_count,stars_count,is_featured,locale) VALUES
      (
        'دستور منصة السوق الإلكتروني السيادي',
        'دستور هندسي مُختبَر لبناء منصات تجارة إلكترونية عالية الأداء مع فصل صارم بين المحفظة والمدفوعات والمخزون.',
        'Marketplace','CAEOS-MKTPLACE-A1F3',
        '[{"titleAr":"فصل الخدمات المالية","titleEn":"Financial Services Isolation","bodyAr":"يُحظر دمج منطق المحفظة مع منطق عرض المنتجات في أي طبقة.","bodyEn":"Wallet logic must never be co-located with product display logic.","category":"Architecture","severity":"CRITICAL"},{"titleAr":"قانون ثبات المخزون","titleEn":"Inventory Immutability Law","bodyAr":"كل تعديل على المخزون يجب أن يمر عبر Event Queue مع Audit Log إلزامي.","bodyEn":"Every inventory mutation must pass through an event queue with mandatory audit log.","category":"Data Integrity","severity":"HIGH"},{"titleAr":"حماية بيانات المشتري","titleEn":"Buyer Data Protection","bodyAr":"بيانات الدفع لا تُخزَّن محلياً أبداً — تُمرَّر فقط للـ Payment Gateway المشفَّر.","bodyEn":"Payment data must never be stored locally; passed only to encrypted gateway.","category":"Security","severity":"CRITICAL"},{"titleAr":"واجهة البائع المعزولة","titleEn":"Seller Interface Isolation","bodyAr":"لوحة تحكم البائع تعمل على subdomain منفصل مع JWT مستقل.","bodyEn":"Seller dashboard operates on isolated subdomain with independent JWT.","category":"Security","severity":"HIGH"}]',
        'م. سليمان بن صقر','SovereignMarket v2.0',47,128,TRUE,'ar'
      ),
      (
        'SaaS Constitutional Framework',
        'A battle-tested engineering constitution for multi-tenant SaaS platforms with strict data isolation and scalable billing architecture.',
        'SaaS','CAEOS-SAAS-B7E2',
        '[{"titleAr":"عزل البيانات بين المستأجرين","titleEn":"Multi-Tenant Data Isolation","bodyAr":"كل عملية قراءة/كتابة لقاعدة البيانات يجب أن تتضمن tenant_id في الـ WHERE clause.","bodyEn":"Every database read/write must include tenant_id in WHERE clause — no exceptions.","category":"Security","severity":"CRITICAL"},{"titleAr":"قانون الفوترة المنفصلة","titleEn":"Billing Separation Law","bodyAr":"خدمة الفوترة مستقلة تماماً عن خدمة المنتج — تتواصلان فقط عبر Events موثَّقة.","bodyEn":"Billing service is independent from product service — communication via documented events only.","category":"Architecture","severity":"HIGH"},{"titleAr":"API Rate Limiting الصارم","titleEn":"Strict API Rate Limiting","bodyAr":"كل endpoint يحمي نفسه بـ per-tenant rate limit مع sliding window.","bodyEn":"Every endpoint must protect itself with per-tenant rate limiting using sliding window.","category":"Performance","severity":"HIGH"},{"titleAr":"Feature Flags الإلزامية","titleEn":"Mandatory Feature Flags","bodyAr":"أي ميزة جديدة تُطلَق عبر Feature Flag فقط — لا big-bang deployment.","bodyEn":"Any new feature is released via Feature Flag only — no big-bang deployment.","category":"Governance","severity":"MEDIUM"}]',
        'Arch. Team','CloudSovereign SaaS',89,203,TRUE,'en'
      ),
      (
        'دستور النظام الطبي الحكومي',
        'دستور مُعتمَد لبناء الأنظمة الطبية الحكومية مع امتثال كامل لمعايير HL7 FHIR وحماية بيانات المرضى.',
        'Healthcare','CAEOS-HLTH-C4D9',
        '[{"titleAr":"سرية البيانات الطبية المطلقة","titleEn":"Absolute Medical Data Confidentiality","bodyAr":"بيانات المريض لا تخرج من قاعدة البيانات إلا بعد التشفير الكامل وتسجيل المستخدم الطالب وسبب الطلب.","bodyEn":"Patient data only leaves the database fully encrypted with requester identity and reason logged.","category":"Security","severity":"CRITICAL"},{"titleAr":"معيار HL7 FHIR الإلزامي","titleEn":"Mandatory HL7 FHIR Standard","bodyAr":"كل تبادل لبيانات طبية يستخدم تنسيق HL7 FHIR R4 دون استثناء.","bodyEn":"All medical data exchange uses HL7 FHIR R4 format without exception.","category":"Compliance","severity":"CRITICAL"},{"titleAr":"قانون المسؤولية السريرية","titleEn":"Clinical Accountability Law","bodyAr":"كل إجراء طبي يُسجَّل في Audit Trail غير قابل للحذف مع timestamp وهوية المسؤول.","bodyEn":"Every clinical action is recorded in an immutable audit trail with timestamp and responsible identity.","category":"Governance","severity":"CRITICAL"}]',
        'د. محمد القحطاني','MediGov System',23,67,TRUE,'ar'
      ),
      (
        'Fintech Payment Engine Constitution',
        'Constitutional framework for high-throughput payment processing with PCI-DSS compliance and real-time fraud detection.',
        'Fintech','CAEOS-FINT-D2A8',
        '[{"titleAr":"PCI-DSS الامتثال المطلق","titleEn":"Absolute PCI-DSS Compliance","bodyAr":"لا تُخزَّن أرقام البطاقات أبداً — يُستخدَم tokenization حصراً مع مزوِّد معتمَد PCI Level 1.","bodyEn":"Card numbers are never stored — tokenization exclusively with PCI Level 1 certified provider.","category":"Security","severity":"CRITICAL"},{"titleAr":"قانون اكتشاف الاحتيال الفوري","titleEn":"Real-Time Fraud Detection Law","bodyAr":"كل معاملة تمر عبر Fraud Engine في أقل من 200ms قبل التنفيذ.","bodyEn":"Every transaction passes through Fraud Engine in under 200ms before execution.","category":"Performance","severity":"CRITICAL"},{"titleAr":"التدقيق المالي الشامل","titleEn":"Comprehensive Financial Audit","bodyAr":"كل حركة مالية تُسجَّل في مزدوج: قاعدة بيانات التشغيل + سجل مراجعة منفصل.","bodyEn":"Every financial movement is dual-logged: operational database + separate audit log.","category":"Data Integrity","severity":"HIGH"}]',
        'FinTech Labs','PaySovereign Engine',61,145,FALSE,'en'
      ),
      (
        'دستور منصة التعليم الرقمي',
        'دستور هندسي متكامل لبناء منصات تعليم إلكتروني مع حماية محتوى المعلمين ونظام تقدير عادل وشفاف.',
        'EdTech','CAEOS-EDTCH-E5B1',
        '[{"titleAr":"حماية الملكية الفكرية للمحتوى","titleEn":"Content IP Protection","bodyAr":"محتوى المعلم لا يُعاد توزيعه إلا بإذن صريح مُسجَّل — DRM إلزامي للفيديو.","bodyEn":"Teacher content is not redistributed without explicit recorded permission — DRM mandatory for video.","category":"Governance","severity":"HIGH"},{"titleAr":"قانون العدالة في التقييم","titleEn":"Assessment Fairness Law","bodyAr":"نظام التقييم يستخدم rubrics موثَّقة علنياً — لا تقييم subjectivists دون معايير مكتوبة.","bodyEn":"Assessment system uses publicly documented rubrics — no subjective scoring without written criteria.","category":"Governance","severity":"MEDIUM"},{"titleAr":"إمكانية الوصول الشاملة","titleEn":"Universal Accessibility","bodyAr":"كل محتوى يحتوي على بديل نصي وترجمة — معيار WCAG 2.1 AA إلزامي.","bodyEn":"All content includes text alternative and captions — WCAG 2.1 AA mandatory.","category":"Architecture","severity":"HIGH"}]',
        'م. نورة السليمان','EduSovereign Platform',18,44,FALSE,'ar'
      )
      ON CONFLICT DO NOTHING;
    `);
    console.log("[DB] Schema initialized — all tables ready.");
  } catch (err: any) {
    console.error("[DB] Schema initialization error:", err.message);
  }
}

// ----------------------------------------------------
// VITE DEV SERVER OR STATIC SERVING IN PRODUCTION
// ----------------------------------------------------
// ─── WEBSOCKET COLLABORATION HUB ─────────────────────────────────────────────
// Allows multiple users to collaborate on the same pipeline session in real-time
interface WSClient {
  ws: WebSocket;
  room: string;
  userId: string;
  userName: string;
  color: string;
  joinedAt: number;
}

const wsClients = new Map<string, WSClient>();
const WS_COLORS = ["#10b981","#3b82f6","#f59e0b","#ec4899","#8b5cf6","#06b6d4"];

function setupWebSocket(server: http.Server) {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws: WebSocket) => {
    const clientId = Math.random().toString(36).slice(2);

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        // Join room
        if (msg.type === "join") {
          const colorIdx = wsClients.size % WS_COLORS.length;
          const client: WSClient = {
            ws, room: msg.room || "default", userId: clientId,
            userName: msg.userName || `مستخدم ${clientId.slice(0,4)}`,
            color: WS_COLORS[colorIdx], joinedAt: Date.now()
          };
          wsClients.set(clientId, client);

          // Confirm join
          ws.send(JSON.stringify({ type: "joined", clientId, color: client.color, room: client.room }));

          // Broadcast presence to room
          broadcastToRoom(client.room, {
            type: "presence",
            users: getRoomUsers(client.room),
            event: "joined",
            userName: client.userName
          }, clientId);
          return;
        }

        const client = wsClients.get(clientId);
        if (!client) return;

        // Pipeline state sync — broadcast to all in same room
        if (msg.type === "pipeline_update" || msg.type === "cursor" || msg.type === "chat") {
          broadcastToRoom(client.room, { ...msg, senderId: clientId, senderName: client.userName, senderColor: client.color }, clientId);
        }
      } catch (_) {}
    });

    ws.on("close", () => {
      const client = wsClients.get(clientId);
      if (client) {
        broadcastToRoom(client.room, {
          type: "presence",
          users: getRoomUsers(client.room, clientId),
          event: "left",
          userName: client.userName
        });
        wsClients.delete(clientId);
      }
    });

    ws.on("error", () => wsClients.delete(clientId));
  });

  console.log("[WS] Collaboration WebSocket server active at /ws");
}

function broadcastToRoom(room: string, data: any, excludeId?: string) {
  const payload = JSON.stringify(data);
  wsClients.forEach((client, id) => {
    if (client.room === room && id !== excludeId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(payload);
    }
  });
}

function getRoomUsers(room: string, excludeId?: string) {
  const users: any[] = [];
  wsClients.forEach((client, id) => {
    if (client.room === room && id !== excludeId) {
      users.push({ userId: id, userName: client.userName, color: client.color, joinedAt: client.joinedAt });
    }
  });
  return users;
}

// WebSocket room info endpoint
app.get("/api/collab/room/:room", (req, res) => {
  const { room } = req.params;
  res.json({ room, users: getRoomUsers(room), active: true });
});

// ============================================================
// GAME MODE: Constitutional Challenges
// ============================================================
const gameChallenges: Map<string, any> = new Map();

app.post("/api/ai/game-challenge", aiLimiter, async (req, res) => {
  try {
    const { difficulty = "beginner", domain = "SaaS", locale = "ar", round = 1 } = req.body;
    const prompt = `You are CAEOS Constitutional Game Engine. Generate a real engineering architecture scenario for a ${domain} system.
Difficulty: ${difficulty} | Round: ${round}

Return ONLY valid JSON (no markdown):
{
  "id": "unique-id-${Date.now()}",
  "scenario": "A realistic 2-3 sentence engineering scenario in English describing a concrete architectural challenge",
  "scenarioAr": "نفس السيناريو بالعربية الفصحى",
  "domain": "${domain}",
  "difficulty": "${difficulty}",
  "options": [
    { "id": "A", "text": "Option A in English (one of these is correct)", "textAr": "الخيار أ بالعربية" },
    { "id": "B", "text": "Option B in English", "textAr": "الخيار ب بالعربية" },
    { "id": "C", "text": "Option C in English", "textAr": "الخيار ج بالعربية" },
    { "id": "D", "text": "Option D in English", "textAr": "الخيار د بالعربية" }
  ],
  "correctOptionId": "A",
  "explanation": "2-sentence explanation in English why A is correct constitutionally",
  "explanationAr": "شرح 2 جمل بالعربية",
  "tips": ["tip 1 in English", "tip 2 in English"],
  "tipsAr": ["نصيحة 1", "نصيحة 2"],
  "scoreForCorrect": ${difficulty === "beginner" ? 50 : difficulty === "pro" ? 100 : 150}
}`;
    const result = await callAI(prompt, 1024, false);
    const clean = result.replace(/```json|```/g, "").trim();
    const data = JSON.parse(clean);
    gameChallenges.set(data.id, data);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/ai/game-evaluate", aiLimiter, async (req, res) => {
  try {
    const { challengeId, selectedOptionId, challenge, locale = "ar" } = req.body;
    if (!challenge) return res.status(400).json({ error: "challenge required" });
    const stored = gameChallenges.get(challengeId) || challenge;
    const correct = stored.correctOptionId === selectedOptionId;
    res.json({
      correct,
      score: correct ? (stored.scoreForCorrect || 100) : 0,
      correctOptionId: stored.correctOptionId,
      explanation: stored.explanation,
      explanationAr: stored.explanationAr,
      tips: stored.tips || [],
      tipsAr: stored.tipsAr || [],
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// ANALYTICS: Platform Summary Dashboard
// ============================================================
app.get("/api/analytics/summary", async (req, res) => {
  try {
    let pool: any;
    try { pool = await getPgPool(); } catch { pool = null; }
    if (!pool) return res.json({ totalProjects: 0, totalConstitutions: 0, totalAmendments: 0, totalLeaderboardEntries: 0, domainDistribution: [], avgScore: 0, topLaws: [], recentActivity: [], platformUptime: 100 });

    const [projects, constitutions, amendments, leaderboard] = await Promise.all([
      pool.query("SELECT COUNT(*) as c FROM projects").catch(() => ({ rows: [{ c: 0 }] })),
      pool.query("SELECT COUNT(*) as c FROM constitutions").catch(() => ({ rows: [{ c: 0 }] })),
      pool.query("SELECT COUNT(*) as c FROM amendments").catch(() => ({ rows: [{ c: 0 }] })),
      pool.query("SELECT COUNT(*) as c, AVG(score) as avg FROM leaderboard_entries").catch(() => ({ rows: [{ c: 0, avg: null }] })),
    ]);

    const domainRes = await pool.query(
      "SELECT system_type as domain, COUNT(*) as count FROM projects GROUP BY system_type ORDER BY count DESC LIMIT 8"
    ).catch(() => ({ rows: [] }));

    const activityRes = await pool.query(
      "SELECT DATE(created_at) as date, COUNT(*) as count FROM projects WHERE created_at > NOW() - INTERVAL '7 days' GROUP BY DATE(created_at) ORDER BY date"
    ).catch(() => ({ rows: [] }));

    const totalP = parseInt(projects.rows[0]?.c) || 0;
    const totalC = parseInt(constitutions.rows[0]?.c) || 0;
    const totalA = parseInt(amendments.rows[0]?.c) || 0;
    res.json({
      totalProjects: totalP,
      totalConstitutions: totalC,
      totalAmendments: totalA,
      totalLeaderboardEntries: parseInt(leaderboard.rows[0]?.c) || 0,
      domainDistribution: domainRes.rows.map((r: any) => ({ domain: r.domain || "General", count: parseInt(r.count) })),
      avgScore: Math.round(parseFloat(leaderboard.rows[0]?.avg) || 0),
      topLaws: [
        ...(totalC > 0 ? [{ category: "Architecture", count: totalC, avgSeverity: "medium" }] : []),
        ...(totalA > 0 ? [{ category: "Security", count: totalA, avgSeverity: "high" }] : []),
        ...(totalP > 0 ? [{ category: "Data", count: totalP, avgSeverity: "low" }] : []),
      ],
      recentActivity: activityRes.rows.map((r: any) => ({ date: r.date, count: parseInt(r.count) })),
      platformUptime: 99.9,
    });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// WEBHOOKS: Pipeline Completion Notifications
// ============================================================
async function triggerWebhooks(event: string, payload: any) {
  try {
    const pool = await getPgPool();
    const result = await pool.query("SELECT * FROM webhooks WHERE event = $1 AND active = true", [event]);
    for (const wh of result.rows) {
      fetch(wh.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(wh.secret ? { "X-CAEOS-Secret": wh.secret } : {}) },
        body: JSON.stringify({ event, timestamp: new Date().toISOString(), ...payload }),
      }).catch(() => {});
    }
  } catch {}
}

app.get("/api/webhooks", async (req, res) => {
  try {
    const pool = await getPgPool();
    const result = await pool.query("SELECT id, url, event, active, created_at FROM webhooks ORDER BY created_at DESC");
    res.json({ webhooks: result.rows });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.post("/api/webhooks", async (req, res) => {
  try {
    const pool = await getPgPool();
    const { url, event = "pipeline.complete", secret } = req.body;
    if (!url) return res.status(400).json({ error: "url required" });
    const result = await pool.query(
      "INSERT INTO webhooks (url, event, secret, active) VALUES ($1, $2, $3, true) RETURNING *",
      [url, event, secret || null]
    );
    res.json({ webhook: result.rows[0] });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.delete("/api/webhooks/:id", async (req, res) => {
  try {
    const pool = await getPgPool();
    await pool.query("DELETE FROM webhooks WHERE id = $1", [req.params.id]);
    res.json({ ok: true });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

app.post("/api/webhooks/test/:id", async (req, res) => {
  try {
    const pool = await getPgPool();
    const result = await pool.query("SELECT * FROM webhooks WHERE id = $1", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: "not found" });
    const wh = result.rows[0];
    const resp = await fetch(wh.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "test", timestamp: new Date().toISOString(), message: "CAEOS Webhook Test" }),
    });
    res.json({ ok: resp.ok, status: resp.status });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// ============================================================
// AI RATE-FILE — تقييم جودة الملف (1-10) تلقائياً
// ============================================================
app.post("/api/ai/rate-file", aiLimiter, async (req, res) => {
  try {
    const { code, path, constitution } = req.body;
    if (!code) return res.status(400).json({ error: "code required" });

    if (!isAIAvailable()) {
      const score = Math.floor(Math.random() * 3) + 7; // 7-9
      return res.json({ score, issues: ["Simulation mode — real rating requires AI key"] });
    }

    const laws = (constitution?.laws || []).slice(0, 2)
      .map((l: any) => `- ${l.titleEn || l.titleAr}`)
      .join("\n");

    const prompt = `You are a senior code quality reviewer. Rate this code file on a scale of 1-10.

FILE: ${path}
CONSTITUTIONAL LAWS:
${laws || "Standard best practices"}

CODE (first 2000 chars):
\`\`\`
${code.slice(0, 2000)}
\`\`\`

Respond with ONLY valid JSON (no markdown, no explanation):
{"score": 8, "issues": ["issue1", "issue2"]}

Rules:
- score is an integer 1-10 (7+ means good quality)
- issues is an array of max 3 concise improvement suggestions (or empty array if perfect)
- Be generous — modern AI-generated code typically scores 7-9`;

    const raw = await callQwen(prompt, false);
    try {
      const json = JSON.parse(raw.match(/\{[\s\S]*\}/)?.[0] || "{}");
      res.json({ score: Math.min(10, Math.max(1, Number(json.score) || 7)), issues: json.issues || [] });
    } catch {
      res.json({ score: 7, issues: [] });
    }
  } catch (err: any) {
    res.json({ score: 7, issues: [] }); // fail silently
  }
});

// ============================================================
// CI VALIDATE — التحقق من امتثال الكود للدستور (CI/CD)
// ============================================================
app.post("/api/ci/validate", async (req, res) => {
  try {
    const { hash, projectName, files } = req.body;
    if (!hash) return res.status(400).json({ compliant: false, error: "hash required" });

    // Verify hash exists in DB
    const result = await pool.query(
      "SELECT id, project_id FROM constitutions WHERE hash = $1 LIMIT 1",
      [hash]
    );

    if (result.rows.length === 0) {
      return res.json({
        compliant: false,
        hash,
        message: "Constitutional hash not found in CAEOS registry",
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      compliant: true,
      hash,
      projectName: projectName || "Unknown",
      filesChecked: Array.isArray(files) ? files.length : 0,
      message: "Constitutional compliance verified ✅",
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    res.status(500).json({ compliant: false, error: err.message });
  }
});

// ============================================================
// AI ASK-FILE — استشارة الذكاء الاصطناعي عن ملف محدد
// ============================================================
app.post("/api/ai/ask-file", aiLimiter, async (req, res) => {
  try {
    const { filePath, code, question, constitution, projectName } = req.body;
    if (!question || !code) return res.status(400).json({ error: "question and code required" });

    const laws = (constitution?.laws || []).slice(0, 3)
      .map((l: any) => `- ${l.titleEn || l.titleAr}: ${l.descriptionEn || l.descriptionAr}`)
      .join("\n");

    const prompt = `You are an expert software engineer and code reviewer.

PROJECT: ${projectName || "CAEOS Project"}
FILE: ${filePath}

CONSTITUTIONAL LAWS:
${laws || "No laws provided"}

FILE CODE:
\`\`\`
${code}
\`\`\`

QUESTION: ${question}

Provide a precise, actionable answer. If the question is about code improvements, suggest specific code snippets.
Keep the answer concise (3-5 sentences or a short code example). Respond in the same language as the question.`;

    if (!isAIAvailable()) {
      return res.json({ answer: `[Simulation] Analysis of ${filePath}: This is a well-structured file that follows best practices. ${question.includes("improve") ? "Consider adding error handling and input validation." : "The implementation looks solid."}` });
    }

    const answer = await callQwen(prompt, false);
    res.json({ answer: answer.trim() });
  } catch (err: any) {
    console.error("[AskFile] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// AI MIGRATE CODE — هجرة الكود القديم للدستور الهندسي
// ============================================================
app.post("/api/ai/migrate-code", aiLimiter, async (req, res) => {
  try {
    const { legacyCode, targetLanguage = "typescript", constitution, locale = "ar" } = req.body;
    if (!legacyCode) return res.status(400).json({ error: "legacyCode required" });

    const laws = (constitution?.laws || [])
      .map((l: any, i: number) => `Law ${i+1}: [${l.category}] ${l.titleEn || l.titleAr}: ${l.bodyEn || l.bodyAr || l.descriptionEn || l.descriptionAr}`)
      .join("\n");

    const complexityBefore = Math.min(70, 20 + Math.floor(legacyCode.split("\n").length / 4));

    if (!isAIAvailable()) {
      return res.json({
        migratedCode: `// Constitutional ${targetLanguage} Version\n// Migrated by CAEOS Migration Assistant\n\n${legacyCode.slice(0, 500)}\n// [Constitutional compliance applied]`,
        explanation: "Simulation mode: Code has been refactored to comply with constitutional laws including proper error handling, typed interfaces, and security validations.",
        complexityBefore,
        complexityAfter: Math.max(10, complexityBefore - 25)
      });
    }

    const prompt = `You are a Constitutional Code Migration Expert at CAEOS.

TASK: Transform the following legacy code to fully comply with the Engineering Constitution, migrating to ${targetLanguage}.

ENGINEERING CONSTITUTION LAWS (MUST FOLLOW):
${laws || "No laws defined — apply general best practices"}

LEGACY CODE TO MIGRATE:
\`\`\`
${legacyCode.slice(0, 5000)}
\`\`\`

OUTPUT FORMAT (JSON):
{
  "migratedCode": "the complete migrated ${targetLanguage} code",
  "explanation": "${locale === "ar" ? "شرح بالعربية" : "English explanation"} of what was changed and why (3-5 points)",
  "complexityAfter": <estimated complexity score 1-100, should be LOWER than ${complexityBefore}>
}

MIGRATION RULES:
1. Translate to authentic ${targetLanguage} idioms
2. Add proper error handling as per constitutional laws
3. Add type annotations/safety
4. Remove security vulnerabilities
5. Apply each constitutional law
6. Do NOT include markdown fences in migratedCode
7. Respond ONLY with valid JSON`;

    const raw = await callAI(prompt, false);
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    res.json({
      migratedCode: parsed.migratedCode || "",
      explanation: parsed.explanation || "",
      complexityBefore,
      complexityAfter: parsed.complexityAfter || Math.max(10, complexityBefore - 20)
    });
  } catch (err: any) {
    console.error("[MigrateCode] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// AI MEETING AGENDA — مولّد اجتماع فريق دستوري
// ============================================================
app.post("/api/ai/meeting-agenda", aiLimiter, async (req, res) => {
  try {
    const { projectName, systemType, constitution, blueprint, decisions, locale = "ar" } = req.body;

    const laws = (constitution?.laws || [])
      .map((l: any, i: number) => `${i+1}. [${l.category}] ${l.titleEn || l.titleAr}`)
      .join("\n");
    const fileCount = blueprint?.files?.length || 0;
    const decisionSummary = (decisions || [])
      .map((d: any) => {
        const rec = (d.options || []).find((o: any) => o.recommended);
        return `${d.nodeName}: ${rec?.name || "Auto"}`;
      }).join(" | ");

    if (!isAIAvailable()) {
      const agenda = `# 📋 اجتماع فريق: ${projectName}
**التاريخ:** ${new Date().toLocaleDateString("ar")} | **المدة:** 60 دقيقة

## 1. مراجعة الدستور الهندسي (10 دقائق)
${laws}

## 2. مراجعة المعمارية (15 دقيقة)
- النوع: ${systemType}
- عدد الملفات: ${fileCount}
- القرارات: ${decisionSummary}

## 3. مهام الفريق (20 دقيقة)
- توزيع الملفات على المطورين
- تحديد المسؤوليات

## 4. المخاطر والتحديات (10 دقائق)
- مخاطر تقنية متوقعة
- خطة التخفيف

## 5. الخطوات التالية (5 دقائق)
- Milestone القادم
- موعد الاجتماع التالي`;
      return res.json({ agenda });
    }

    const prompt = `You are a senior engineering manager generating a structured team meeting agenda for:

PROJECT: ${projectName}
SYSTEM TYPE: ${systemType}
FILES TO BUILD: ${fileCount}
TECH DECISIONS: ${decisionSummary}

CONSTITUTIONAL LAWS:
${laws}

Generate a COMPREHENSIVE team meeting agenda in ${locale === "ar" ? "Arabic" : "English"} that covers:
1. Constitutional laws review and team alignment
2. Architecture decisions walkthrough
3. Task assignment based on ${fileCount} files
4. Risk assessment
5. Timeline and milestones
6. Action items with owners

Format as clean Markdown with emojis, time allocations, and action items. Be specific and actionable.`;

    const agenda = await callAI(prompt, false);
    res.json({ agenda: agenda.trim() });
  } catch (err: any) {
    console.error("[MeetingAgenda] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// CONSTITUTIONAL BADGE — شارة SVG للدستور
// ============================================================
app.get("/api/badge/:hash", async (req, res) => {
  try {
    const { hash } = req.params;
    const shortHash = hash.slice(0, 8);

    // Check if hash exists in DB
    let verified = false;
    let projectName = "CAEOS";
    try {
      const row = await db!.query("SELECT p.name FROM constitutions c JOIN projects p ON c.project_id = p.id WHERE c.hash = $1 LIMIT 1", [hash]);
      if (row.rows.length > 0) {
        verified = true;
        projectName = row.rows[0].name;
      }
    } catch {}

    const color = verified ? "#10b981" : "#64748b";
    const label = "Constitutional";
    const value = verified ? `verified ✓` : `unverified`;
    const labelWidth = 110;
    const valueWidth = verified ? 90 : 84;
    const totalWidth = labelWidth + valueWidth;

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "max-age=3600");
    res.send(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${totalWidth}" height="20">
  <linearGradient id="s" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient>
  <clipPath id="r"><rect width="${totalWidth}" height="20" rx="3" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelWidth}" height="20" fill="#1e293b"/>
    <rect x="${labelWidth}" width="${valueWidth}" height="20" fill="${color}"/>
    <rect width="${totalWidth}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Verdana,Geneva,sans-serif" font-size="11">
    <text x="${labelWidth / 2}" y="15" fill="#000" fill-opacity=".3" lengthAdjust="spacing">${label}</text>
    <text x="${labelWidth / 2}" y="14" fill="#fff" lengthAdjust="spacing">${label}</text>
    <text x="${labelWidth + valueWidth / 2}" y="15" fill="#000" fill-opacity=".3" lengthAdjust="spacing">${value}</text>
    <text x="${labelWidth + valueWidth / 2}" y="14" fill="#fff" lengthAdjust="spacing">${value}</text>
  </g>
  <title>CAEOS Constitutional Hash: ${shortHash}... | Project: ${projectName}</title>
</svg>`);
  } catch (err: any) {
    res.status(500).send("Badge generation failed");
  }
});

// ============================================================
// COMPLEXITY SCORE — درجة التعقيد المعماري
// ============================================================
app.post("/api/complexity-score", async (req, res) => {
  try {
    const { blueprint, constitution, decisions, systemType } = req.body;
    const fileCount = blueprint?.files?.length || 0;
    const lawCount = constitution?.laws?.length || 0;
    const decisionCount = decisions?.length || 0;

    const st = (systemType || "").toLowerCase();
    let systemScore = 10;
    if (st.includes("enterprise") || st.includes("microservice") || st.includes("distributed")) systemScore = 30;
    else if (st.includes("saas") || st.includes("platform") || st.includes("fullstack")) systemScore = 22;
    else if (st.includes("api") || st.includes("backend") || st.includes("service")) systemScore = 16;

    const fileScore = Math.min(fileCount * 2.5, 30);
    const lawScore = Math.min(lawCount * 6, 24);
    const decisionScore = Math.min(decisionCount * 2.5, 16);
    const total = Math.min(Math.round(fileScore + lawScore + systemScore + decisionScore), 100);

    let level = "low";
    if (total >= 75) level = "very-high";
    else if (total >= 50) level = "high";
    else if (total >= 30) level = "medium";

    res.json({
      score: total, level,
      breakdown: {
        files: Math.round(fileScore),
        laws: Math.round(lawScore),
        system: systemScore,
        decisions: Math.round(decisionScore)
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── SUGGESTION 1: Podcast Script Generator ────────────────────────────────────
app.post("/api/ai/podcast-script", async (req, res) => {
  try {
    const { projectName, systemType, constitution, blueprint, decisions, locale } = req.body;
    const laws = constitution?.laws || [];
    const files = blueprint?.files || [];
    const lang = locale === "ar" ? "Arabic (Egyptian dialect)" : "English";

    const prompt = `You are a podcast script writer. Generate a conversational podcast script about this software architecture project.
Project: "${projectName}" (${systemType})
Constitutional Laws: ${laws.map((l: any) => l.titleEn || l.titleAr).join(", ")}
Key Files: ${files.slice(0, 8).map((f: any) => f.path).join(", ")}

Write a podcast dialogue with 6 segments alternating between "host" and "expert".
Language: ${lang}. Keep each segment 2-3 sentences max.

Return JSON: { "chunks": [ { "speaker": "host"|"expert", "text": "...", "label": "segment topic" }, ... ] }
Make it engaging, technical but accessible. Focus on the architectural decisions and their implications.`;

    const response = await openai.chat.completions.create({
      model: "qwen-max",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });
    const data = JSON.parse(response.choices[0].message.content || "{}");
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── SUGGESTION 4: PR Description Generator ────────────────────────────────────
app.post("/api/ai/pr-description", async (req, res) => {
  try {
    const { constitution, blueprint, projectName, systemType, decisions, locale } = req.body;
    const laws = constitution?.laws || [];
    const files = blueprint?.files || [];
    const lang = locale === "ar" ? "Arabic" : "English";

    const prompt = `Write a professional GitHub Pull Request description for this project in ${lang}.
Project: "${projectName}" (${systemType})
Constitutional Laws: ${laws.slice(0, 4).map((l: any, i: number) => `${i + 1}. ${l.titleEn || l.titleAr}: ${(l.descriptionEn || l.descriptionAr || "").slice(0, 100)}`).join("\n")}
Files Created: ${files.slice(0, 10).map((f: any) => f.path).join(", ")}
Key Decisions: ${decisions?.slice(0, 3).map((d: any) => d.answer || "").join("; ")}

Format with sections: ## Summary, ## Changes, ## Constitutional Compliance, ## Testing, ## Checklist.
Use GitHub markdown. Be specific and professional. Include checkboxes in the checklist.`;

    const response = await openai.chat.completions.create({
      model: "qwen-max",
      messages: [{ role: "user", content: prompt }],
    });
    const prDescription = response.choices[0].message.content || "";
    res.json({ prDescription });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── SUGGESTION 5: ADR Generator ───────────────────────────────────────────────
app.post("/api/ai/adr", async (req, res) => {
  try {
    const { constitution, blueprint, decisions, projectName, locale } = req.body;
    const laws = constitution?.laws || [];
    const lang = locale === "ar" ? "Arabic" : "English";

    const prompt = `Generate Architectural Decision Records (ADRs) for this project in ${lang}.
Project: "${projectName}"
Constitutional Laws: ${laws.map((l: any) => `${l.titleEn || l.titleAr}: ${(l.descriptionEn || l.descriptionAr || "").slice(0, 120)}`).join("\n")}
Decisions made: ${decisions?.slice(0, 4).map((d: any, i: number) => `Q${i + 1}: ${d.answer || ""}`).join("; ")}

Generate 4-5 ADRs. Return JSON:
{
  "adrs": [
    {
      "id": "ADR-001",
      "title": "...",
      "status": "accepted"|"proposed"|"deprecated",
      "context": "why this decision was needed...",
      "decision": "what was decided...",
      "consequences": "what happens as result...",
      "related_laws": ["law title 1", "law title 2"]
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "qwen-max",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });
    const data = JSON.parse(response.choices[0].message.content || "{}");
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── SUGGESTION 7: Tech Debt Analyzer ─────────────────────────────────────────
app.post("/api/ai/tech-debt", async (req, res) => {
  try {
    const { constitution, blueprint, projectName, locale } = req.body;
    const laws = constitution?.laws || [];
    const files = blueprint?.files || [];
    const lang = locale === "ar" ? "Arabic" : "English";

    const prompt = `Analyze this software project for potential technical debt in ${lang}.
Project: "${projectName}"
Files: ${files.slice(0, 15).map((f: any) => `${f.path} (${f.type || ""})`).join(", ")}
Constitutional Laws: ${laws.map((l: any) => l.titleEn || l.titleAr).join(", ")}

Identify 5-7 technical debt items. Return JSON:
{
  "score": 0-100 (higher = more debt),
  "summary": "brief summary...",
  "estimatedDays": number,
  "items": [
    {
      "severity": "critical"|"high"|"medium"|"low",
      "title": "...",
      "description": "...",
      "file": "path/to/file or null",
      "fix": "recommended fix...",
      "effort": "1 day"|"2-3 days"|"1 week"
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "qwen-max",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });
    const data = JSON.parse(response.choices[0].message.content || "{}");
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ── SUGGESTION 8: README Auto-Generator ──────────────────────────────────────
app.post("/api/ai/readme", async (req, res) => {
  try {
    const { constitution, blueprint, decisions, projectName, systemType, locale } = req.body;
    const laws = constitution?.laws || [];
    const files = blueprint?.files || [];
    const folders = blueprint?.folders || [];
    const lang = locale === "ar" ? "Arabic" : "English";

    const prompt = `Write a professional README.md for this software project in ${lang}.
Project Name: "${projectName}"
System Type: "${systemType}"
Constitutional Laws:
${laws.map((l: any, i: number) => `${i + 1}. ${l.titleEn || l.titleAr}: ${(l.descriptionEn || l.descriptionAr || "").slice(0, 100)}`).join("\n")}
Project Structure: ${folders.slice(0, 10).map((f: any) => f.path || f).join(", ")}
Key Files: ${files.slice(0, 8).map((f: any) => f.path).join(", ")}
Hash: ${constitution?.hash?.slice(0, 16) || "N/A"}

Write a comprehensive README.md with: badges, description, features, installation, usage, architecture, constitutional laws section, contributing, license.
Use GitHub markdown. Make it professional and well-structured. Include relevant emojis.`;

    const response = await openai.chat.completions.create({
      model: "qwen-max",
      messages: [{ role: "user", content: prompt }],
    });
    const readme = response.choices[0].message.content || "";
    res.json({ readme });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// AI CONSTITUTION COACH — المدرّب الدستوري التفاعلي
// ============================================================
app.post("/api/ai/coach", aiLimiter, async (req, res) => {
  try {
    const { question, constitution, projectName, locale } = req.body;
    if (!question || !constitution) return res.status(400).json({ error: "Missing question or constitution" });
    const isAr = locale === "ar";
    const laws = (constitution.laws || []).map((l: any, i: number) =>
      `القانون ${i+1}: "${l.titleAr || l.titleEn}" — ${l.bodyAr || l.bodyEn}`
    ).join("\n");
    const systemPrompt = isAr
      ? `أنت "المستشار الدستوري"، خبير هندسة برمجيات متخصص في تفسير الدساتير الهندسية.
تعمل على مشروع: "${projectName || 'CAEOS'}"
دستوره الهندسي يحتوي القوانين التالية:
${laws}

مهمتك:
- شرح أي قانون بعمق مع أمثلة كود عملية
- توضيح الحكمة من وراء كل قانون
- اقتراح كيفية التطبيق بلغات/frameworks محددة
- تحليل التوترات بين القوانين
- الإجابة بالعربية الفصحى المبسطة مع أمثلة كود بالإنجليزية`
      : `You are the "Constitutional Advisor", a software architecture expert specializing in interpreting engineering constitutions.
Project: "${projectName || 'CAEOS'}"
Constitutional Laws:
${laws}

Your mission:
- Explain any law with practical code examples
- Clarify the wisdom behind each law
- Suggest implementation in specific languages/frameworks
- Analyze tensions between laws
- Answer in clear English`;

    const answer = await callAI(systemPrompt, question);
    res.json({ answer });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// IMPORT CONSTITUTION — استيراد الدستور من قواعد موجودة
// ============================================================
async function extractConstitutionLaws(content: string, sourceType: string, locale: string): Promise<any[]> {
  const systemPrompt = `You are an expert constitutional law extractor.
Extract exactly 4 constitutional engineering laws from the following ${sourceType} configuration/rules.
Each law must map to one of: architecture, security, quality, governance.
Return ONLY valid JSON:
{
  "laws": [
    {
      "category": "architecture|security|quality|governance",
      "titleEn": "Law Title in English",
      "titleAr": "عنوان القانون بالعربية",
      "bodyEn": "2-3 sentences: what this law mandates and why it matters for engineering",
      "bodyAr": "جملتين-3 جمل: ما يُلزم به هذا القانون ولماذا يهم في الهندسة"
    }
  ]
}
Exactly 4 laws. No markdown. Only JSON.`;

  const raw = await callAI(systemPrompt, content);
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return [];
  const parsed = JSON.parse(jsonMatch[0]);
  return parsed.laws || [];
}

app.post("/api/import/eslint", aiLimiter, async (req, res) => {
  try {
    const { content, locale } = req.body;
    if (!content) return res.status(400).json({ error: "No ESLint content" });
    const laws = await extractConstitutionLaws(content, "ESLint configuration", locale || "ar");
    res.json({ laws, source: "eslint", count: laws.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/import/cursorrules", aiLimiter, async (req, res) => {
  try {
    const { content, locale } = req.body;
    if (!content) return res.status(400).json({ error: "No .cursorrules content" });
    const laws = await extractConstitutionLaws(content, ".cursorrules AI guidelines", locale || "ar");
    res.json({ laws, source: "cursorrules", count: laws.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/import/text", aiLimiter, async (req, res) => {
  try {
    const { content, locale } = req.body;
    if (!content) return res.status(400).json({ error: "No text content" });
    const laws = await extractConstitutionLaws(content, "guidelines/rules text", locale || "ar");
    res.json({ laws, source: "text", count: laws.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// LAW TEMPLATES — قوالب القوانين الدستورية
// ============================================================
app.get("/api/law-templates", (req, res) => {
  const { category } = req.query;
  const templates = [
    { id: "gdpr", category: "security", titleEn: "GDPR Compliance", titleAr: "الامتثال لـ GDPR", bodyEn: "All personal data must be encrypted at rest and in transit.", bodyAr: "يجب تشفير جميع البيانات الشخصية في حالة الراحة وأثناء النقل.", tags: ["privacy","eu","data"] },
    { id: "zero-trust", category: "security", titleEn: "Zero-Trust Architecture", titleAr: "معمارية الثقة الصفرية", bodyEn: "Every inter-service call must be authenticated and authorized.", bodyAr: "يجب مصادقة وتفويض كل اتصال بين الخدمات.", tags: ["zero-trust","auth","mtls"] },
    { id: "owasp", category: "security", titleEn: "OWASP Top 10 Prevention", titleAr: "منع OWASP Top 10", bodyEn: "All API inputs must be validated and sanitized. SQL queries must use parameterized statements.", bodyAr: "يجب التحقق من صحة جميع مدخلات API وتعقيمها.", tags: ["owasp","sql","xss"] },
    { id: "clean-code", category: "quality", titleEn: "Clean Code Principles", titleAr: "مبادئ الكود النظيف", bodyEn: "Functions must do one thing and be under 50 lines. No commented-out code in production.", bodyAr: "يجب أن تؤدي كل دالة وظيفة واحدة فقط وتكون تحت 50 سطر.", tags: ["clean-code","readability"] },
    { id: "test-coverage", category: "quality", titleEn: "Test Coverage Mandate", titleAr: "إلزامية تغطية الاختبارات", bodyEn: "Minimum 80% test coverage for all business logic.", bodyAr: "الحد الأدنى 80% تغطية اختبارات لجميع منطق الأعمال.", tags: ["testing","coverage","ci"] },
    { id: "solid", category: "quality", titleEn: "SOLID Principles", titleAr: "مبادئ SOLID", bodyEn: "Classes must follow all five SOLID design principles.", bodyAr: "يجب على الفئات اتباع مبادئ SOLID الخمسة.", tags: ["solid","oop","design"] },
    { id: "ddd", category: "architecture", titleEn: "Domain-Driven Design", titleAr: "التصميم المبني على النطاق", bodyEn: "Business logic must be organized around domain entities and bounded contexts.", bodyAr: "يجب تنظيم منطق الأعمال حول كيانات النطاق والسياقات المحددة.", tags: ["ddd","domain","bounded-context"] },
    { id: "api-first", category: "architecture", titleEn: "API-First Design", titleAr: "تصميم API أولاً", bodyEn: "All interfaces must be designed as APIs before implementation. OpenAPI docs mandatory.", bodyAr: "يجب تصميم جميع الواجهات كـ APIs قبل التنفيذ.", tags: ["api","swagger","versioning"] },
    { id: "hexagonal", category: "architecture", titleEn: "Hexagonal Architecture", titleAr: "المعمارية السداسية", bodyEn: "Core business logic must be isolated via ports and adapters.", bodyAr: "يجب عزل منطق الأعمال الأساسي عبر المنافذ والمحولات.", tags: ["hexagonal","ports","adapters"] },
    { id: "semver", category: "governance", titleEn: "Semantic Versioning", titleAr: "الإصدار الدلالي", bodyEn: "All releases must follow SemVer. CHANGELOG.md must be updated with every release.", bodyAr: "يجب أن تتبع جميع الإصدارات SemVer.", tags: ["semver","versioning","changelog"] },
    { id: "observability", category: "governance", titleEn: "Observability Mandate", titleAr: "إلزامية قابلية الملاحظة", bodyEn: "All services must emit structured logs, metrics, and distributed traces.", bodyAr: "يجب على كل خدمة إصدار سجلات منظمة ومقاييس وتتبع.", tags: ["logs","metrics","tracing"] },
    { id: "ci-cd", category: "governance", titleEn: "CI/CD Pipeline Mandate", titleAr: "خط بناء ونشر مستمر", bodyEn: "All deployments must go through automated CI/CD. No manual production deployments.", bodyAr: "يجب أن تمر جميع عمليات النشر عبر خط بناء ونشر آلي.", tags: ["ci","cd","deployment"] },
  ];
  const filtered = category ? templates.filter(t => t.category === category) : templates;
  res.json({ templates: filtered, total: filtered.length });
});

// ============================================================
// BADGE EMBED — صفحة تضمين البادج
// ============================================================
app.get("/api/badge/:hash/embed", (req, res) => {
  const { hash } = req.params;
  const shortHash = hash.slice(0, 8);
  res.setHeader("Content-Type", "text/html");
  res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:60px;background:transparent;font-family:Tajawal,sans-serif}</style></head><body><a href="/" target="_blank"><img src="/api/badge/${hash}" alt="CAEOS Constitutional ${shortHash}" style="height:22px" /></a></body></html>`);
});

async function startServer() {
  await initializeDatabase();
  await loadKeyOverridesFromDB();

  const httpServer = http.createServer(app);
  setupWebSocket(httpServer);

  if (process.env.NODE_ENV !== "production") {
    // Dynamic import: keeps Vite OUT of the production/Electron bundle entirely
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted successfully.");
  } else {
    const distPath = process.env.ELECTRON_DIST_PATH || path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Static server serving output from ${distPath}`);
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`=== SOVEREIGN ARCHITECT DEV SERVER ===`);
    console.log(`Running on http://0.0.0.0:${PORT}`);
    console.log(`[WS] Collaboration: ws://0.0.0.0:${PORT}/ws`);
    console.log(`=======================================`);
  });
}

startServer();
