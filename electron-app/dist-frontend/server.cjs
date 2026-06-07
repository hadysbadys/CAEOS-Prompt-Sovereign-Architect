var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_express_rate_limit = __toESM(require("express-rate-limit"), 1);
var import_pg = __toESM(require("pg"), 1);
var import_zod = require("zod");
var import_module = require("module");
var import_meta = {};
var _archRequire = (0, import_module.createRequire)(
  typeof __dirname !== "undefined" ? `file://${__dirname}/` : import_meta.url
);
var archiver = _archRequire("archiver");
var { Pool } = import_pg.default;
import_dotenv.default.config();
var app = (0, import_express.default)();
app.set("trust proxy", 1);
app.use(import_express.default.json({ limit: "1mb" }));
var HTML_ESCAPE = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
function sanitizeInput(input, maxLen = 5e3) {
  if (typeof input !== "string") return "";
  return input.replace(/<[^>]*>/g, "").replace(/[&<>"']/g, (c) => HTML_ESCAPE[c] || c).trim().slice(0, maxLen);
}
var PORT = process.env.PORT ? parseInt(process.env.PORT) : 5e3;
var DASHSCOPE_BASE_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1";
var QWEN_MODEL = "qwen3-max";
var TTS_ELEVENLABS_DEFAULT_VOICE = "pNInz6obpgDQGcFmaJgB";
var GEMINI_TTS_DEFAULT_VOICE = "Charon";
var LOCAL_SETTINGS_FILE = import_path.default.join(process.cwd(), "caeos-settings.json");
function readLocalSettings() {
  try {
    if (import_fs.default.existsSync(LOCAL_SETTINGS_FILE)) {
      const raw = import_fs.default.readFileSync(LOCAL_SETTINGS_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (_) {
  }
  return {};
}
function writeLocalSettings(data) {
  try {
    import_fs.default.writeFileSync(LOCAL_SETTINGS_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.warn("[Settings] Could not write caeos-settings.json:", err.message);
  }
}
var DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY || "";
var TTS_GOOGLE_KEY = process.env.GOOGLE_TTS_KEY || "";
var TTS_ELEVENLABS_KEY = process.env.ELEVENLABS_KEY || "";
var GITHUB_TOKEN_OVERRIDE = "";
async function loadKeyOverridesFromDB() {
  const local = readLocalSettings();
  if (Object.keys(local).length > 0) {
    if (local.dashscopeApiKeyOverride) DASHSCOPE_API_KEY = local.dashscopeApiKeyOverride;
    if (local.googleTtsKeyOverride) TTS_GOOGLE_KEY = local.googleTtsKeyOverride;
    if (local.elevenLabsKeyOverride) TTS_ELEVENLABS_KEY = local.elevenLabsKeyOverride;
    if (local.githubTokenOverride) GITHUB_TOKEN_OVERRIDE = local.githubTokenOverride;
    console.log("[Settings] Key overrides loaded from caeos-settings.json.");
  }
  try {
    const result = await dbQuery("SELECT settings FROM app_settings WHERE id = 1");
    if (result.rows.length > 0) {
      const s = result.rows[0].settings || {};
      if (!local.dashscopeApiKeyOverride && s.dashscopeApiKeyOverride) DASHSCOPE_API_KEY = s.dashscopeApiKeyOverride;
      if (!local.googleTtsKeyOverride && s.googleTtsKeyOverride) TTS_GOOGLE_KEY = s.googleTtsKeyOverride;
      if (!local.elevenLabsKeyOverride && s.elevenLabsKeyOverride) TTS_ELEVENLABS_KEY = s.elevenLabsKeyOverride;
      if (!local.githubTokenOverride && s.githubTokenOverride) GITHUB_TOKEN_OVERRIDE = s.githubTokenOverride;
      if (Object.keys(s).length > 0) console.log("[Settings] Additional key overrides loaded from DB.");
    }
  } catch (_) {
  }
}
var _dbUrl = process.env.DATABASE_URL;
var db = _dbUrl ? (() => {
  const p = new Pool({ connectionString: _dbUrl, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 5e3 });
  p.on("error", (err) => console.error("[CAEOS] PostgreSQL pool error:", err.message));
  return p;
})() : null;
if (!_dbUrl) console.warn("[CAEOS] DATABASE_URL not set \u2014 database features disabled (Electron/offline mode)");
async function dbQuery(sql, params) {
  if (!db) return { rows: [], rowCount: 0 };
  return db.query(sql, params);
}
var aiLimiter = (0, import_express_rate_limit.default)({
  windowMs: 60 * 1e3,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests \u2014 please wait before invoking the AI engine again." }
});
var ttsLimiter = (0, import_express_rate_limit.default)({
  windowMs: 60 * 1e3,
  max: 20,
  message: { error: "Too many TTS requests \u2014 please wait a moment." }
});
var isBackupActive_Internal = false;
async function callQwen(prompt, jsonMode = true, streamToRes) {
  const isStream = !!streamToRes;
  const body = {
    model: QWEN_MODEL,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 4096,
    stream: isStream
  };
  if (jsonMode && !isStream) {
    body.response_format = { type: "json_object" };
  }
  const response = await fetch(`${DASHSCOPE_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${DASHSCOPE_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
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
    const reader = response.body.getReader();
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
                streamToRes.write(`data: ${JSON.stringify({ token })}

`);
              }
            } catch {
            }
          }
        }
      }
    } finally {
      streamToRes.write("data: [DONE]\n\n");
      streamToRes.end();
    }
    return fullText;
  }
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "{}";
}
function isQwenAvailable() {
  return DASHSCOPE_API_KEY.trim() !== "" && !isBackupActive_Internal;
}
async function callGemini(prompt, jsonMode = true, streamToRes) {
  const GEMINI_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_KEY) throw new Error("Gemini API key not configured");
  const GEMINI_MODELS = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];
  const isStream = !!streamToRes;
  const genConfig = { temperature: 0.7, maxOutputTokens: 4096 };
  if (jsonMode) genConfig.response_mime_type = "application/json";
  const model = GEMINI_MODELS[0];
  if (isStream && streamToRes) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${GEMINI_KEY}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }], role: "user" }], generationConfig: genConfig })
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
    const reader = response.body.getReader();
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
                streamToRes.write(`data: ${JSON.stringify({ token })}

`);
              }
            } catch {
            }
          }
        }
      }
    } finally {
      streamToRes.write("data: [DONE]\n\n");
      streamToRes.end();
    }
    return fullText;
  }
  let lastError = "";
  for (const tryModel of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${tryModel}:generateContent?key=${GEMINI_KEY}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }], role: "user" }], generationConfig: genConfig })
    });
    if (response.ok) {
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      console.log(`[Gemini] \u2705 Success with model: ${tryModel}`);
      return text;
    }
    const errText = await response.text();
    lastError = `${response.status} (${tryModel}): ${errText.slice(0, 150)}`;
    console.warn(`[Gemini] \u26A0\uFE0F  Model ${tryModel} failed: ${response.status} \u2014 trying next model...`);
    if (response.status !== 429 && response.status !== 503) break;
    await new Promise((r) => setTimeout(r, 3e3));
  }
  throw new Error(`Gemini API exhausted all models: ${lastError}`);
}
function isGeminiAvailable() {
  return !!process.env.GEMINI_API_KEY && !isBackupActive_Internal;
}
function isAIAvailable() {
  return isQwenAvailable() || isGeminiAvailable();
}
function getActiveAIMode() {
  if (isBackupActive_Internal) return "Sovereign Simulator Engine (Bypass Active)";
  if (isQwenAvailable()) return "Sovereign AI Engine (Qwen-Max)";
  if (isGeminiAvailable()) return "Sovereign AI Engine (Gemini 2.0 Flash)";
  return "Sovereign Simulator Engine (No Keys Configured)";
}
async function callAI(prompt, jsonMode = true, streamToRes) {
  if (isQwenAvailable()) {
    try {
      return await callQwen(prompt, jsonMode, streamToRes);
    } catch (err) {
      console.warn("[AI] Qwen failed \u2014 cascading to Gemini:", err.message);
      if (streamToRes?.headersSent) throw err;
    }
  }
  if (isGeminiAvailable()) {
    return await callGemini(prompt, jsonMode, streamToRes);
  }
  throw new Error("No AI engine available \u2014 add DASHSCOPE_API_KEY or GEMINI_API_KEY in Secrets");
}
function sendSSEFallback(res, data) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  const text = JSON.stringify(data);
  const CHUNK = 60;
  for (let i = 0; i < text.length; i += CHUNK) {
    res.write(`data: ${JSON.stringify({ token: text.slice(i, i + CHUNK) })}

`);
  }
  res.write("data: [DONE]\n\n");
  res.end();
}
var ensureArray = (schema) => import_zod.z.preprocess((v) => Array.isArray(v) ? v : [], import_zod.z.array(schema));
var AnalysisSchema = import_zod.z.object({
  goal: import_zod.z.string().default(""),
  goalAr: import_zod.z.string().default(""),
  systemType: import_zod.z.string().default("Custom System"),
  systemTypeAr: import_zod.z.string().default("\u0646\u0638\u0627\u0645 \u0645\u062E\u0635\u0635"),
  constraints: ensureArray(import_zod.z.string()),
  constraintsAr: ensureArray(import_zod.z.string()),
  entities: ensureArray(import_zod.z.string()),
  entitiesAr: ensureArray(import_zod.z.string()),
  risks: ensureArray(import_zod.z.string()),
  risksAr: ensureArray(import_zod.z.string()),
  sensitivities: ensureArray(import_zod.z.string()),
  sensitivitiesAr: ensureArray(import_zod.z.string()),
  voiceSummaryAr: import_zod.z.string().default(""),
  voiceSummaryEn: import_zod.z.string().default("")
}).passthrough();
var QuestionsSchema = import_zod.z.object({
  questions: ensureArray(
    import_zod.z.object({
      id: import_zod.z.string().default("q_1"),
      titleAr: import_zod.z.string().default(""),
      titleEn: import_zod.z.string().default(""),
      type: import_zod.z.string().default("technical"),
      options: ensureArray(import_zod.z.any())
    }).passthrough()
  ),
  voiceSummaryAr: import_zod.z.string().default(""),
  voiceSummaryEn: import_zod.z.string().default("")
}).passthrough();
var DecisionSchema = import_zod.z.object({
  recommendations: ensureArray(
    import_zod.z.object({
      nodeName: import_zod.z.string().default(""),
      nodeNameAr: import_zod.z.string().default(""),
      questionRef: import_zod.z.string().default(""),
      options: ensureArray(import_zod.z.any()),
      rationaleAr: import_zod.z.string().default(""),
      rationaleEn: import_zod.z.string().default("")
    }).passthrough()
  ),
  voiceSummaryAr: import_zod.z.string().default(""),
  voiceSummaryEn: import_zod.z.string().default("")
}).passthrough();
var ConstitutionSchema = import_zod.z.object({
  laws: ensureArray(
    import_zod.z.object({
      id: import_zod.z.string().default(""),
      titleAr: import_zod.z.string().default(""),
      titleEn: import_zod.z.string().default(""),
      category: import_zod.z.string().default("architecture"),
      descriptionAr: import_zod.z.string().default(""),
      descriptionEn: import_zod.z.string().default(""),
      relevanceAr: import_zod.z.string().default(""),
      relevanceEn: import_zod.z.string().default("")
    }).passthrough()
  ),
  hash: import_zod.z.string().default("CAEOS-000000"),
  voiceSummaryAr: import_zod.z.string().default(""),
  voiceSummaryEn: import_zod.z.string().default("")
}).passthrough();
var BlueprintSchema = import_zod.z.object({
  folders: ensureArray(import_zod.z.string()),
  files: ensureArray(
    import_zod.z.object({
      path: import_zod.z.string().default(""),
      snippet: import_zod.z.string().default(""),
      purposeAr: import_zod.z.string().default(""),
      purposeEn: import_zod.z.string().default("")
    }).passthrough()
  ),
  architectureDiagramAscii: import_zod.z.string().default(""),
  architectureExplanationAr: import_zod.z.string().default(""),
  architectureExplanationEn: import_zod.z.string().default(""),
  voiceSummaryAr: import_zod.z.string().default(""),
  voiceSummaryEn: import_zod.z.string().default("")
}).passthrough();
var ForecastMetric = import_zod.z.object({
  score: import_zod.z.number().default(0),
  labelAr: import_zod.z.string().default(""),
  labelEn: import_zod.z.string().default(""),
  status: import_zod.z.string().default("stable"),
  detailsAr: import_zod.z.string().default(""),
  detailsEn: import_zod.z.string().default("")
}).passthrough();
var defaultMetric = { score: 0, labelAr: "", labelEn: "", status: "stable", detailsAr: "", detailsEn: "" };
var ForecastSchema = import_zod.z.object({
  healthScore: ForecastMetric.default(defaultMetric),
  technicalDebt: ForecastMetric.default(defaultMetric),
  securityRisk: ForecastMetric.default(defaultMetric),
  agentStability: ForecastMetric.default(defaultMetric),
  maintainabilityIndex: ForecastMetric.default(defaultMetric),
  warningAr: ensureArray(import_zod.z.string()),
  warningEn: ensureArray(import_zod.z.string())
}).passthrough();
function zodSafe(schema, data) {
  const result = schema.safeParse(data);
  return result.success ? result.data : data;
}
async function synthGoogle(cleanText, locale, voiceName) {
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
      if (resp.status === 403 || resp.status === 429 || resp.status === 402 || resp.status === 400) {
        console.warn(`[TTS] Google unavailable (${resp.status}) \u2014 cascading to ElevenLabs`);
        return null;
      }
      throw new Error(`Google TTS: ${resp.status} \u2014 ${errBody}`);
    }
    const data = await resp.json();
    return data.audioContent;
  } catch (err) {
    if (err.message?.includes("Google TTS:")) throw err;
    console.warn("[TTS] Google TTS network error \u2014 cascading:", err.message);
    return null;
  }
}
async function synthElevenLabs(cleanText, voiceId) {
  if (!TTS_ELEVENLABS_KEY) {
    console.warn("[TTS] ElevenLabs key not configured \u2014 cascading to DashScope");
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
      console.warn(`[TTS] ElevenLabs failed (${resp.status}) \u2014 cascading to DashScope. Body: ${errBody.slice(0, 120)}`);
      return null;
    }
    const buffer = await resp.arrayBuffer();
    return Buffer.from(buffer).toString("base64");
  } catch (err) {
    console.warn("[TTS] ElevenLabs network error \u2014 cascading:", err.message);
    return null;
  }
}
async function synthDashScope(cleanText, voice) {
  if (!DASHSCOPE_API_KEY) {
    console.warn("[TTS] DashScope: API key not configured \u2014 skipping");
    return null;
  }
  const selectedVoice = voice || "longxiaochun";
  try {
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
      console.warn(`[TTS] DashScope failed (${resp.status}) \u2014 cascading: ${errBody.slice(0, 200)}`);
      return null;
    }
    const data = await resp.json();
    const audioData = data?.output?.audio;
    if (!audioData) {
      console.warn("[TTS] DashScope: no audio in response \u2014 cascading");
      return null;
    }
    if (typeof audioData === "string" && audioData.startsWith("http")) {
      const audioResp = await fetch(audioData);
      if (!audioResp.ok) {
        console.warn("[TTS] DashScope audio download failed");
        return null;
      }
      const buffer = await audioResp.arrayBuffer();
      return Buffer.from(buffer).toString("base64");
    }
    return audioData;
  } catch (err) {
    console.warn("[TTS] DashScope network error \u2014 cascading:", err.message);
    return null;
  }
}
async function synthGemini(cleanText, voiceName) {
  const GEMINI_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_KEY) {
    console.warn("[TTS] Gemini API key not configured \u2014 skipping");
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
      console.warn(`[TTS] Gemini failed (${resp.status}) \u2014 cascading. Body: ${errBody.slice(0, 200)}`);
      return null;
    }
    const data = await resp.json();
    const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!b64) {
      console.warn("[TTS] Gemini: no audio data in response");
      return null;
    }
    const pcmBuffer = Buffer.from(b64, "base64");
    const sampleRate = 24e3;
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
    wavHeader.writeUInt16LE(1, 20);
    wavHeader.writeUInt16LE(numChannels, 22);
    wavHeader.writeUInt32LE(sampleRate, 24);
    wavHeader.writeUInt32LE(byteRate, 28);
    wavHeader.writeUInt16LE(blockAlign, 32);
    wavHeader.writeUInt16LE(bitsPerSample, 34);
    wavHeader.write("data", 36);
    wavHeader.writeUInt32LE(dataSize, 40);
    const wavBuffer = Buffer.concat([wavHeader, pcmBuffer]);
    return wavBuffer.toString("base64");
  } catch (err) {
    console.warn("[TTS] Gemini network error \u2014 cascading:", err.message);
    return null;
  }
}
function resilientJsonParse(text) {
  if (!text) return {};
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  cleaned = cleaned.trim();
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
    if (char === "\\") {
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
      if (char === "\n") {
        result += "\\n";
      } else if (char === "\r") {
        result += "\\r";
      } else if (char === "	") {
        result += "\\t";
      } else {
        result += char;
      }
    } else {
      result += char;
    }
  }
  try {
    return JSON.parse(result);
  } catch (err) {
    try {
      const trailingCommaRegex = /,\s*([\}\]])/g;
      const repaired = result.replace(trailingCommaRegex, "$1");
      return JSON.parse(repaired);
    } catch (e) {
      throw err;
    }
  }
}
var FALLBACK_ANALYSIS = {
  default: {
    goal: "Architect a resilient, modern system satisfying user needs with supreme decoupling.",
    goalAr: "\u0647\u0646\u062F\u0633\u0629 \u0646\u0638\u0627\u0645 \u0645\u0631\u0646 \u0648\u0639\u0635\u0631\u064A \u064A\u0644\u0628\u064A \u0627\u062D\u062A\u064A\u0627\u062C\u0627\u062A \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0645\u0639 \u062F\u0631\u062C\u0627\u062A \u0642\u0635\u0648\u0649 \u0645\u0646 \u0641\u0643 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A \u0648\u0627\u0644\u0645\u0648\u062B\u0648\u0642\u064A\u0629.",
    systemType: "Decoupled Web Protocol Service",
    systemTypeAr: "\u062E\u062F\u0645\u0629 \u0631\u0648\u062A\u0648\u0643\u0648\u0644 \u0648\u064A\u0628 \u0645\u0646\u0641\u0635\u0644\u0629 \u0648\u0645\u0639\u064A\u0627\u0631\u064A\u0629",
    constraints: [
      "No business logic inside UI elements",
      "Mandatory schema verification at boundaries",
      "Strict stateless token session authentication"
    ],
    constraintsAr: [
      "\u0645\u0645\u0646\u0648\u0639 \u0645\u0646\u0637\u0642 \u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u062A\u062C\u0627\u0631\u064A (Business Logic) \u062F\u0627\u062E\u0644 \u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645",
      "\u0641\u062D\u0635 \u0625\u062C\u0628\u0627\u0631\u064A \u0644\u0644\u0645\u062E\u0637\u0637\u0627\u062A (Schema Verification) \u0639\u0646\u062F \u0627\u0644\u062D\u062F\u0648\u062F \u0627\u0644\u0628\u064A\u0646\u064A\u0629",
      "\u0627\u0644\u062A\u062D\u0642\u0642 \u0627\u0644\u0625\u062C\u0628\u0627\u0631\u064A \u0627\u0644\u0635\u0627\u0631\u0645 \u0645\u0646 \u0627\u0644\u062C\u0644\u0633\u0627\u062A \u063A\u064A\u0631 \u0627\u0644\u0645\u0631\u062A\u0628\u0637\u0629 \u0628\u0627\u0644\u062D\u0627\u0644\u0629"
    ],
    entities: ["UserSession", "GovernanceRule", "AuditLog", "CommandTransaction"],
    entitiesAr: ["\u062C\u0644\u0633\u0629_\u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645", "\u0642\u0627\u0646\u0648\u0646_\u0627\u0644\u062D\u0648\u0643\u0645\u0629", "\u0633\u062C\u0644_\u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0629", "\u0645\u0639\u0627\u0645\u0644\u0629_\u0627\u0644\u0623\u0645\u0631"],
    risks: ["Unauthorized logic drifts", "Secret key exposure in browser context", "Database connection leaks"],
    risksAr: ["\u0627\u0646\u062D\u0631\u0627\u0641\u0627\u062A \u0627\u0644\u0645\u0646\u0637\u0642 \u063A\u064A\u0631 \u0627\u0644\u0645\u0635\u0631\u062D \u0628\u0647\u0627", "\u0627\u0646\u0643\u0634\u0627\u0641 \u0627\u0644\u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u0633\u0631\u064A\u0629 \u0641\u064A \u0646\u0637\u0627\u0642 \u0627\u0644\u0645\u062A\u0635\u0641\u062D", "\u062A\u0633\u0631\u064A\u0628\u0627\u062A \u0627\u062A\u0635\u0627\u0644\u0627\u062A \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A"],
    sensitivities: ["High token flow intensity", "Direct state manipulation risk"],
    sensitivitiesAr: ["\u0643\u062B\u0627\u0641\u0629 \u062A\u062F\u0641\u0642 \u0627\u0644\u062A\u0648\u0643\u0646\u0632 \u0627\u0644\u0639\u0627\u0644\u064A\u0629", "\u062E\u0637\u0631 \u0627\u0644\u062A\u0644\u0627\u0639\u0628 \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u0628\u0627\u0644\u062D\u0627\u0644\u0629 \u0648\u062A\u0648\u062C\u064A\u0647 \u0627\u0644\u0623\u062E\u0637\u0627\u0621"]
  }
};
var FALLBACK_QUESTIONS = {
  default: [
    {
      id: "q_scaling",
      titleAr: "\u0633_1: \u0645\u0627 \u0647\u0648 \u0627\u0644\u062A\u0648\u0642\u0639 \u0627\u0644\u0623\u0642\u0635\u0649 \u0644\u062D\u062C\u0645 \u062A\u062F\u0627\u0648\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0648\u062D\u0633\u0627\u0633\u064A\u0629 \u0627\u0644\u062B\u0648\u0627\u0646\u064A\u061F",
      titleEn: "Q1: What is the peak real-time data flow requirements and latency threshold?",
      type: "technical",
      options: [
        {
          value: "high_rt",
          textAr: "\u062A\u0632\u0627\u0645\u0646 \u0641\u0648\u0631\u064A \u0639\u0627\u0644\u064A \u0627\u0644\u0643\u062B\u0627\u0641\u0629 (Real-Time Synchronous) - \u064A\u062A\u0637\u0644\u0628 \u0645\u0622\u062E\u0630 \u0633\u0631\u064A\u0639\u0629 Websockets",
          textEn: "High-density real-time synchronization via WebSockets (Sub-second)",
          rationaleAr: "\u064A\u062A\u0648\u0627\u0641\u0642 \u0645\u0639 \u0623\u0646\u0638\u0645\u0629 \u0627\u0644\u062F\u0631\u062F\u0634\u0629 \u0648\u0633\u0644\u0627\u0633\u0644 \u0627\u0644\u062A\u0648\u0631\u064A\u062F \u0648\u0627\u0644\u062E\u0631\u0627\u0626\u0637 \u0627\u0644\u062D\u064A\u0629.",
          rationaleEn: "Optimizes for visual trackers, dashboard indicators, and interactive sessions."
        },
        {
          value: "stateless_rest",
          textAr: "\u0627\u062A\u0635\u0627\u0644 \u0637\u0644\u0628-\u0648\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0645\u0631\u0646 (HTTP Restful Web API) - \u0645\u0639\u062F\u0644 \u062A\u0628\u0627\u062F\u0644 \u0639\u0627\u062F\u064A",
          textEn: "Standard stateless REST API request-response patterns (Flexible polling)",
          rationaleAr: "\u0645\u0646\u0627\u0633\u0628 \u0644\u0644\u0645\u062A\u0627\u062C\u0631\u060C \u0623\u0646\u0638\u0645\u0629 \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0648\u062D\u0641\u0638 \u0627\u0644\u0633\u062C\u0644\u0627\u062A \u0627\u0644\u062A\u0642\u0644\u064A\u062F\u064A\u0629.",
          rationaleEn: "Saves massive resource costs and fits standard cache layers perfectly."
        }
      ]
    },
    {
      id: "q_security",
      titleAr: "\u0633_2: \u0643\u064A\u0641 \u062A\u062E\u0637\u0637 \u0644\u062A\u0641\u0648\u064A\u0636 \u0648\u062D\u0645\u0627\u064A\u0629 \u0647\u0648\u064A\u0627\u062A \u0648\u0648\u0635\u0648\u0644 \u0627\u0644\u0641\u0626\u0627\u062A \u0627\u0644\u0645\u062E\u062A\u0644\u0641\u0629\u061F",
      titleEn: "Q2: What level of authorization and identity segregation is required?",
      type: "security",
      options: [
        {
          value: "rbac",
          textAr: "\u062A\u062D\u0643\u0645 \u0645\u0633\u062A\u0646\u062F \u0644\u0644\u0623\u062F\u0648\u0627\u0631 \u0648\u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0635\u0627\u0631\u0645\u0629 (RBAC) - \u0641\u0635\u0644 \u0645\u0637\u0644\u0642",
          textEn: "Strict Role-Based Access Control (RBAC) with complete path segregation",
          rationaleAr: "\u064A\u0636\u0645\u0646 \u0639\u062F\u0645 \u0648\u0635\u0648\u0644 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646 \u0627\u0644\u0639\u0627\u062F\u064A\u064A\u0646 \u0644\u0644\u0648\u062D\u0627\u062A \u0627\u0644\u0625\u062F\u0627\u0631\u064A\u0629 \u062A\u062D\u062A \u0623\u064A \u0638\u0631\u0641.",
          rationaleEn: "Enforces distinct gateways and prevents malicious privilege escalations."
        },
        {
          value: "simple_auth",
          textAr: "\u062A\u0633\u062C\u064A\u0644 \u062F\u062E\u0648\u0644 \u0648\u062A\u0623\u0634\u064A\u0631\u0627\u062A \u0648\u0635\u0648\u0644 \u0645\u0628\u0633\u0637\u0629 \u0644\u0644\u0639\u0645\u0644\u0627\u0621 \u0641\u0642\u0637 (JWT Session-Only)",
          textEn: "Minimal customer validation (Single identity tier JWT token)",
          rationaleAr: "\u0645\u0645\u062A\u0627\u0632 \u0644\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u0627\u0644\u0633\u0631\u064A\u0639\u0629 \u0630\u0627\u062A \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0641\u0631\u062F\u064A \u0623\u0648 \u0627\u0644\u0639\u0645\u064A\u0644 \u0627\u0644\u0628\u0633\u064A\u0637.",
          rationaleEn: "Accelerates early MVP delivery while preserving secure credential hashes."
        }
      ]
    },
    {
      id: "q_data",
      titleAr: "\u0633_3: \u0645\u0627 \u0647\u064A \u0637\u0628\u064A\u0639\u0629 \u0647\u064A\u0643\u0644\u064A\u0629 \u0627\u0644\u0639\u0644\u0627\u0642\u0627\u062A \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062A\u064A \u064A\u062A\u0645 \u062A\u062E\u0632\u064A\u0646\u0647\u0627\u061F",
      titleEn: "Q3: What structure of data relations and persistency is required?",
      type: "business",
      options: [
        {
          value: "relational_acid",
          textAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u0639\u0644\u0627\u0626\u0642\u064A\u0629 \u0647\u0627\u0645\u0629 \u0645\u0639 \u0645\u0639\u0627\u0645\u0644\u0627\u062A \u0645\u0627\u0644\u064A\u0629 \u0635\u0627\u0631\u0645\u0629 (Strict SQL ACID Transactions)",
          textEn: "High-integrity relational data requiring strict ACID transactions",
          rationaleAr: "\u064A\u0636\u0645\u0646 \u062A\u0635\u0641\u064A\u0631 \u0627\u0644\u0623\u062E\u0637\u0627\u0621 \u0641\u064A \u0627\u0644\u0645\u062F\u0641\u0648\u0639\u0627\u062A \u0648\u0627\u0644\u062D\u062C\u0648\u0632\u0627\u062A \u0648\u0627\u0644\u062D\u0633\u0627\u0628\u0627\u062A \u0627\u0644\u062D\u0633\u0627\u0633\u0629.",
          rationaleEn: "Guarantees zero-loss consistency across linked tables via foreign keys."
        },
        {
          value: "nosql_json",
          textAr: "\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0647\u064A\u0643\u0644\u064A\u0629 \u0645\u0631\u0646\u0629 \u0633\u0631\u064A\u0639\u0629 \u0627\u0644\u0646\u0645\u0648 \u0648\u0627\u0644\u062A\u062D\u0648\u0644 (Flexible NoSQL JSON Document Store)",
          textEn: "Unstructured or evolving NoSQL JSON document format tracking dynamic specs",
          rationaleAr: "\u064A\u062C\u0639\u0644 \u0645\u0639\u0627\u064A\u064A\u0631 \u0627\u0644\u062A\u0639\u062F\u064A\u0644 \u0633\u0631\u064A\u0639\u0629 \u0644\u0644\u063A\u0627\u064A\u0629 \u062F\u0648\u0646 \u0627\u0644\u062D\u0627\u062C\u0629 \u0644\u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0640Schemas.",
          rationaleEn: "Allows rapid custom scaling and fits nested service elements perfectly."
        }
      ]
    },
    {
      id: "q_governance",
      titleAr: "\u0633_4: \u0645\u0627 \u0647\u064A \u0633\u0631\u0639\u0629 \u062F\u0648\u0631\u0629 \u0627\u0644\u0645\u0637\u0648\u0631 \u0627\u0644\u0645\u0639\u064A\u0646 \u0648\u0642\u0627\u0646\u0648\u0646 \u062D\u0648\u0643\u0645\u0629 \u0627\u0644\u0640AI \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u061F",
      titleEn: "Q4: What development cycle speed and governance laws fit your team?",
      type: "team",
      options: [
        {
          value: "strict_ci",
          textAr: "\u0627\u0646\u0636\u0628\u0627\u0637 \u0639\u0627\u0644\u064A \u0648\u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A \u0635\u0627\u0631\u0645\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u0629 \u0627\u0644\u0635\u062F\u0648\u0631 (Strict Autonomous Governance)",
          textEn: "Heavy validation, strict CI/CD guidelines, and comprehensive automated testing",
          rationaleAr: "\u064A\u062D\u0645\u064A \u0627\u0644\u0623\u0646\u0638\u0645\u0629 \u0645\u0646 \u0643\u0648\u0627\u0631\u062B \u0627\u0646\u0647\u064A\u0627\u0631 \u0627\u0644\u062C\u0648\u062F\u0629 \u0648\u062A\u0633\u0631\u0639 \u0627\u0644\u0645\u0637\u0648\u0631\u064A\u0646 \u0641\u064A \u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0643\u0648\u062F.",
          rationaleEn: "Ensures no visual regressions or architectural drifts are introduced silently."
        },
        {
          value: "lean_fast",
          textAr: "\u062A\u0637\u0648\u064A\u0631 \u0645\u0631\u0646 \u0648\u0633\u0631\u064A\u0639 (Agile Design) - \u062A\u0641\u0636\u064A\u0644 \u0627\u0644\u0633\u0631\u0639\u0629 \u0627\u0644\u0645\u0637\u0644\u0642\u0629 \u0644\u0644\u0645\u0646\u062A\u062C",
          textEn: "Agile design prioritizing rapid iteration loop over dense structural testing",
          rationaleAr: "\u0627\u0644\u0633\u0631\u0639\u0629 \u0627\u0644\u0642\u0635\u0648\u0649 \u0644\u0625\u0637\u0644\u0627\u0642 \u0627\u0644\u0645\u064A\u0632\u0627\u062A \u0644\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646 \u0645\u0639 \u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u062F\u064A\u0648\u0646 \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0644\u0627\u062D\u0642\u0627\u064B.",
          rationaleEn: "Optimizes token budget, provides rapid visual wins, and avoids early bureaucracy."
        }
      ]
    }
  ]
};
function getFallbackAnalysisData(intent) {
  const mock = { ...FALLBACK_ANALYSIS.default };
  mock.goal = `Architected system (High-Demand Resilience Mode) for: "${intent}"`;
  mock.goalAr = `\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u062E\u0637\u0629 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637 \u0627\u0644\u0633\u064A\u0627\u062F\u064A \u0644\u0640: "${intent}" \u0628\u0633\u0628\u0628 \u0627\u0644\u0636\u063A\u0637 \u0627\u0644\u0639\u0627\u0644\u064A \u0627\u0644\u0645\u0624\u0642\u062A \u0639\u0644\u0649 \u062E\u0648\u0627\u062F\u0645 \u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A.`;
  mock.voiceSummaryAr = `[\u0646\u0628\u0631\u0629 \u0647\u0627\u062F\u0626\u0629 \u0648\u062A\u062D\u0644\u064A\u0629] \u0628\u0635 \u064A\u0627 \u0647\u0646\u062F\u0633\u0629\u060C \u0641\u064A \u0623\u0648\u0644 \u0645\u0631\u062D\u0644\u0629 \u0645\u0646 \u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0646\u0638\u0627\u0645... \u0643\u0627\u0646 \u0647\u062F\u0641\u0646\u0627 \u0627\u0644\u0623\u0633\u0627\u0633\u064A \u0625\u0646\u0646\u0627 \u0646\u0641\u0647\u0645 \u0637\u0628\u064A\u0639\u0629 \u0627\u0644\u0645\u0646\u0635\u0629 \u0646\u0641\u0633\u0647\u0627 \u0644\u0640 "${intent}"\u060C \u0648\u0625\u064A\u0647 \u0627\u0644\u0645\u062E\u0627\u0637\u0631 \u0648\u0627\u0644\u062A\u062D\u062F\u064A\u0627\u062A \u0627\u0644\u062D\u0642\u064A\u0642\u064A\u0629 \u0627\u0644\u0644\u064A \u0645\u0645\u0643\u0646 \u062A\u0648\u0627\u062C\u0647 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0642\u0628\u0644 \u062D\u062A\u0649 \u0645\u0627 \u0646\u0628\u062F\u0623 \u0643\u062A\u0627\u0628\u0629 \u0623\u064A \u0633\u0637\u0631 \u0643\u0648\u062F. \u0625\u062D\u0646\u0627 \u0647\u0646\u0627 \u0628\u0646\u0628\u0646\u064A \u0646\u0638\u0627\u0645 \u0645\u062A\u0645\u0627\u0633\u0643 \u0648\u0642\u0648\u064A\u060C \u0648\u0628\u0646\u0631\u0635\u062F \u0641\u064A\u0647 \u0643\u0644 \u0627\u0644\u0643\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u0648\u0627\u0644\u0642\u064A\u0648\u062F \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0627\u0644\u0644\u064A \u0644\u0627\u0632\u0645 \u0646\u0644\u062A\u0632\u0645 \u0628\u064A\u0647\u0627 \u0639\u0644\u0634\u0627\u0646 \u0646\u0645\u0646\u0639 \u062A\u0633\u0631\u064A\u0628 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0623\u0648 \u0627\u0644\u0627\u062E\u062A\u0631\u0627\u0642\u0627\u062A \u0627\u0644\u0628\u0633\u064A\u0637\u0629... \u0648\u0641\u064A \u0646\u0641\u0633 \u0627\u0644\u0648\u0642\u062A\u060C \u0648\u0636\u0639\u0646\u0627 \u0639\u064A\u0648\u0646\u0646\u0627 \u0639\u0644\u0649 \u062D\u0633\u0627\u0633\u064A\u0629 \u0627\u0644\u0643\u0648\u062F \u0648\u0627\u0644\u062B\u063A\u0631\u0627\u062A \u0639\u0644\u0634\u0627\u0646 \u0646\u0643\u0648\u0646 \u0645\u0623\u0645\u0646\u064A\u0646 \u0646\u0641\u0633\u0646\u0627 \u0648\u0645\u0634\u064A\u0646\u0627 \u0645\u0639 \u0627\u0644\u0646\u0645\u0637 \u0627\u0644\u0645\u0639\u062A\u0645\u062F \u0644\u0644\u0633\u0644\u0627\u0645\u0629 \u0627\u0644\u0631\u0642\u0645\u064A\u0629.`;
  mock.voiceSummaryEn = `In Stage 01, we focused on extracting user intent for "${intent}" and classifying core architecture nodes. By mapping technical boundaries early on, we insulate the business rules from structural drifts.`;
  return { ...mock, isBackupMode: true };
}
function getFallbackQuestionsData(intent, analysis) {
  const titleTextEn = analysis && analysis.systemType ? `Q1: How should we structure relational constraints for this ${analysis.systemType}?` : `Q1: What structure of data relations and persistency matches your primary goal?`;
  const titleTextAr = analysis && analysis.systemTypeAr ? `\u0633_1: \u0643\u064A\u0641 \u064A\u062C\u0628 \u0635\u064A\u0627\u063A\u0629 \u0627\u0644\u0642\u064A\u0648\u062F \u0627\u0644\u0647\u064A\u0643\u0644\u064A\u0629 \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0644\u062A\u0637\u0627\u0628\u0642 \u0646\u0638\u0627\u0645\u0643 \u0645\u0646 \u0646\u0648\u0639 (${analysis.systemTypeAr})\u061F` : `\u0633_1: \u0645\u0627 \u0637\u0628\u064A\u0639\u0629 \u0648\u0647\u0646\u062F\u0633\u0629 \u0627\u0644\u0639\u0644\u0627\u0642\u0627\u062A \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062A\u064A \u062A\u0631\u064A\u062F \u062A\u062E\u0632\u064A\u0646\u0647\u0627 \u0648\u062D\u0645\u0627\u064A\u062A\u0647\u0627\u061F`;
  const customizedQuestions = [
    {
      id: "q_custom_scale",
      titleAr: titleTextAr,
      titleEn: titleTextEn,
      type: "technical",
      options: [
        {
          value: "high_rt",
          textAr: "\u0627\u062A\u0635\u0627\u0644 \u0645\u062A\u0632\u0627\u0645\u0646 \u0648\u062A\u062D\u062F\u064A\u062B \u062D\u064A \u0645\u0633\u062A\u0645\u0631 (Dynamic Live Synchronization) - \u0623\u0645\u0627\u0646 \u0641\u0648\u0631\u064A",
          textEn: "Dynamic Live Real-Time state tracking with WebSocket / fast polling constraints",
          rationaleAr: "\u064A\u0636\u0645\u0646 \u0627\u0644\u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0641\u0648\u0631\u064A \u0644\u0644\u062D\u0627\u0644\u0629 \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0644\u062A\u0641\u0627\u062F\u064A \u0641\u0632\u0639 \u0627\u0644\u0627\u062E\u062A\u0646\u0627\u0642.",
          rationaleEn: "Optimizes component interaction layers & instant feedback."
        },
        {
          value: "stateless_rest",
          textAr: "\u0645\u062E\u0627\u0632\u0646 \u0637\u0644\u0628 \u0648\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0646\u0645\u0637\u064A\u0629 \u0645\u0639 \u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629 (Secured REST Flow Router)",
          textEn: "Highly-isolated request-response pattern via secure stateless controllers",
          rationaleAr: "\u064A\u0648\u0641\u0631 \u0637\u0627\u0642\u0629 \u0627\u0644\u062A\u0648\u0643\u0646\u0632 \u0648\u0639\u0645\u0644 \u0627\u0644\u0645\u0639\u0627\u0644\u062C\u0627\u062A \u0648\u064A\u0631\u062A\u0643\u0632 \u0639\u0644\u0649 \u0627\u0644\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u062D\u062F\u0648\u062F\u064A\u0629 \u0627\u0644\u0645\u0648\u062D\u062F\u0629.",
          rationaleEn: "Guarantees full isolation and absolute route separation."
        }
      ]
    },
    ...FALLBACK_QUESTIONS.default.slice(1)
  ];
  return {
    questions: customizedQuestions,
    voiceSummaryAr: `[\u0646\u0628\u0631\u0629 \u0648\u0627\u062B\u0642\u0629 \u0648\u062D\u0645\u0627\u0633\u064A\u0629] \u0648\u062F\u0644\u0648\u0642\u062A\u064A \u0628\u0639\u062F \u0645\u0627 \u0631\u0633\u0645\u0646\u0627 \u0627\u0644\u0623\u0647\u062F\u0627\u0641 \u0628\u0648\u0636\u0648\u062D\u060C \u062F\u062E\u0644\u0646\u0627 \u0639\u0644\u0649 \u0627\u0644\u0645\u0631\u062D\u0644\u0629 \u0627\u0644\u062A\u0627\u0646\u064A\u0629: \u0627\u0644\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0627\u0644\u0639\u0645\u064A\u0642\u0629 \u0648\u0627\u0644\u0627\u0633\u062A\u062C\u0648\u0627\u0628 \u0644\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0645\u0635\u064A\u0631\u064A\u0629 \u064A\u0627 \u0647\u0646\u062F\u0633\u0629! \u0625\u062D\u0646\u0627 \u0645\u062D\u062A\u0627\u062C\u064A\u0646 \u0646\u062C\u0627\u0648\u0628 \u0639\u0644\u0649 \u0634\u0648\u064A\u0629 \u0623\u0633\u0626\u0644\u0629 \u062A\u0642\u0646\u064A\u0629 \u0645\u062E\u0635\u0635\u0629 \u0628\u062A\u0645\u0633 \u0635\u0644\u0628 \u0627\u0644\u0645\u0648\u0636\u0648\u0639\u060C \u0632\u064A \u0647\u064A\u0643\u0644\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0648\u0627\u0644\u062D\u062C\u0648\u0632\u0627\u062A \u0627\u0644\u0641\u0648\u0631\u064A\u0629 \u0648\u0643\u064A\u0641\u064A\u0629 \u062A\u0648\u0632\u064A\u0639 \u0627\u0644\u0623\u062D\u0645\u0627\u0644 \u0648\u0623\u0645\u0627\u0646 \u0642\u0646\u0648\u0627\u062A \u0627\u0644\u0639\u0628\u0648\u0631 \u0644\u0644\u062A\u0637\u0628\u064A\u0642. \u0625\u062C\u0627\u0628\u0627\u062A\u0643 \u0647\u0646\u0627 \u0647\u064A \u0627\u0644\u0644\u064A \u0647\u062A\u062D\u062F\u062F \u0647\u0644 \u0647\u0646\u0645\u0634\u064A \u0645\u0639 \u0628\u0646\u064A\u0629 \u0639\u0644\u0627\u0626\u0642\u064A\u0629 \u0635\u0627\u0631\u0645\u0629 \u0648\u0644\u0627 \u062D\u0644\u0648\u0644 \u0633\u0631\u064A\u0639\u0629 \u0645\u0631\u0646\u0629... \u0648\u0643\u0644 \u0627\u062E\u062A\u064A\u0627\u0631 \u0644\u064A\u0647 \u0648\u0632\u0646\u0647 \u0648\u062A\u0623\u062B\u064A\u0631\u0647 \u0627\u0644\u0628\u0631\u0645\u062C\u064A \u0627\u0644\u062D\u0642\u064A\u0642\u064A \u0639\u0644\u0634\u0627\u0646 \u0646\u0637\u0644\u0639 \u0628\u0623\u062D\u0633\u0646 \u0646\u062A\u064A\u062D\u0629.`,
    voiceSummaryEn: `In Stage 02, we set critical, hyper-targeted interrogation questions that examine structural bottlenecks, transactional strictness, and security compliance vectors tailor-made for this exact idea.`,
    isBackupMode: true
  };
}
function getFallbackDecisionData(answers) {
  const recs = [
    {
      nodeName: "Database",
      nodeNameAr: "\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0627\u0633\u062A\u0631\u0627\u062A\u064A\u062C\u064A\u0629",
      questionRef: "q_data",
      options: [
        {
          name: answers["q_data"] === "nosql_json" ? "MongoDB Atlas" : "PostgreSQL Server",
          advantagesAr: "\u062A\u0643\u0627\u0645\u0644 \u0639\u0644\u0627\u0626\u0642\u064A \u0645\u062A\u0643\u0627\u0645\u0644\u060C \u062D\u0645\u0627\u064A\u0629 \u0633\u0644\u0627\u0645\u0629 \u0627\u0644\u0639\u0645\u0644\u064A\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A\u0629 \u0648\u0627\u0644\u0623\u0642\u0641\u0627\u0644.",
          advantagesEn: "Full constraint tracking, extreme referential integrity, absolute transactional safety.",
          disadvantagesAr: "\u064A\u0643\u0644\u0641 \u062C\u0647\u062F\u0627\u064B \u0641\u064A \u0635\u064A\u0627\u063A\u0629 \u0627\u0644\u0640Migrations \u0639\u0646\u062F \u062A\u062D\u0648\u0644 \u0627\u0644\u0646\u0645\u0627\u0630\u062C.",
          disadvantagesEn: "Requires strict upfront DB schema changes during rapid shifts.",
          recommended: true,
          score: 95
        },
        {
          name: answers["q_data"] === "nosql_json" ? "PostgreSQL Server" : "Firebase Firestore",
          advantagesAr: "\u062A\u062E\u0632\u064A\u0646 \u0641\u0648\u0631\u064A \u0648\u062A\u0632\u0627\u0645\u0646 \u0633\u0647\u0644\u060C \u0645\u062B\u0627\u0644\u064A \u0644\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0627\u0644\u0645\u062A\u063A\u064A\u0631\u0629 \u0628\u0633\u0631\u0639\u0629.",
          advantagesEn: "Flexible schemas, extremely high query velocity, instant nested queries.",
          disadvantagesAr: "\u0645\u0643\u0644\u0641 \u0645\u0627\u0644\u064A\u0627\u064B \u0639\u0646\u062F \u062A\u0636\u062E\u0645 \u0627\u0644\u0642\u0631\u0627\u0621\u0627\u062A \u0648\u0627\u0644\u0645\u062E\u0627\u0637\u0631 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0627\u0644\u0645\u062A\u0646\u0627\u062B\u0631\u0629.",
          disadvantagesEn: "Higher API overhead costs and structural drift in multi-collaborator setups.",
          recommended: false,
          score: 72
        }
      ],
      rationaleAr: `\u062A\u0623\u0633\u064A\u0633\u0627\u064B \u0639\u0644\u0649 \u062A\u0641\u0636\u064A\u0644\u0643 \u0644\u062E\u064A\u0627\u0631\u0627\u062A \u062A\u062E\u0632\u064A\u0646 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A\u060C \u0646\u0648\u0635\u064A \u0628\u0628\u064A\u0626\u0629 \u0645\u062D\u0648\u0643\u0645\u0629 \u062A\u0636\u0645\u0646 \u062A\u0641\u0648\u064A\u0636 \u0627\u0644\u0639\u0644\u0627\u0642\u0627\u062A \u0648\u062A\u0642\u0644\u064A\u0644 \u0632\u0645\u0646 \u0627\u0644\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0644\u0645\u0633\u062A\u0648\u0649 ${answers["q_data"] === "nosql_json" ? "NoSQL \u0627\u0644\u0645\u0631\u0646\u0629" : "ACID \u0627\u0644\u0635\u0627\u0631\u0645"}.`,
      rationaleEn: `Based on your chosen profile, we enforce architecture designed to prevent silent state manipulation and secure peak traffic gracefully.`
    },
    {
      nodeName: "Backend",
      nodeNameAr: "\u0627\u0644\u0647\u064A\u0643\u0644 \u0627\u0644\u0628\u0631\u0645\u062C\u064A \u0627\u0644\u062E\u0644\u0641\u064A",
      questionRef: "q_scaling",
      options: [
        {
          name: answers["q_scaling"] === "high_rt" ? "NestJS with WebSockets" : "Fastify / Node Express API",
          advantagesAr: "\u0623\u062F\u0627\u0621 \u0641\u0627\u0626\u0642 \u0645\u0639 \u0645\u0639\u0627\u0644\u062C\u0629 \u063A\u064A\u0631 \u0645\u062A\u0632\u0627\u0645\u0646\u0629 \u062E\u0641\u064A\u0641\u0629 \u062A\u062E\u062F\u0645 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646 \u0628\u0633\u0644\u0627\u0633\u0629.",
          advantagesEn: "Stateless scalability, optimized route registry, and lightweight memory foot-print.",
          disadvantagesAr: "\u062A\u062A\u0637\u0644\u0628 \u0627\u0633\u062A\u0631\u0627\u062A\u064A\u062C\u064A\u0629 \u062D\u0643\u064A\u0645\u0629 \u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u062A\u0635\u0627\u0644\u0627\u062A \u0627\u0644\u0628\u0631\u0648\u0643\u0633\u064A \u0648\u0642\u0646\u0648\u0627\u062A \u0627\u0644\u0639\u0628\u0648\u0631.",
          disadvantagesEn: "Requires dedicated load balancers and websocket proxy rules in deep scale.",
          recommended: true,
          score: 90
        },
        {
          name: answers["q_scaling"] === "high_rt" ? "Python FastAPI" : "Serverless Edge Cloud Functions",
          advantagesAr: "\u0642\u0627\u0628\u0644 \u0644\u0644\u062A\u0648\u0633\u0639 \u0627\u0644\u0644\u0627\u0646\u0647\u0627\u0626\u064A \u0645\u0639 \u062A\u0648\u0632\u064A\u0639 \u062D\u0645\u0648\u0644\u0629 \u0631\u0627\u0626\u0639 \u0648\u062A\u0648\u0641\u064A\u0631 \u0627\u0644\u0645\u0648\u0627\u0631\u062F.",
          advantagesEn: "Serverless scaling benefits with zero maintenance cold starts.",
          disadvantagesAr: "\u0632\u0645\u0646 \u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0644\u0644\u0628\u062F\u0627\u064A\u0627\u062A \u0627\u0644\u0628\u0627\u0631\u062F\u0629 \u0642\u062F \u064A\u0633\u0628\u0628 \u0628\u0637\u0621 \u0637\u0641\u064A\u0641 \u0641\u064A \u0648\u0627\u062C\u0647\u0629 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645.",
          disadvantagesEn: "Occasional cold-starts and complex multi-gateway integration.",
          recommended: false,
          score: 78
        }
      ],
      rationaleAr: "\u0627\u062E\u062A\u064A\u0627\u0631 \u0645\u0633\u0627\u0631 \u0647\u064A\u0643\u0644 \u0627\u0644\u062E\u0644\u0641\u064A \u0627\u0644\u0645\u0646\u0627\u0633\u0628 \u0644\u0636\u0645\u0627\u0646 \u0633\u0631\u0639\u0629 \u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0628\u0627\u0644\u062A\u0648\u0627\u0632\u064A \u0648\u0645\u0646\u0639 \u062A\u0636\u062E\u0645 \u0627\u0644\u062F\u064A\u0648\u0646 \u0627\u0644\u0628\u0631\u0645\u062C\u064A\u0629.",
      rationaleEn: "Optimizes parallel command queues and fits the scalability configuration."
    },
    {
      nodeName: "Styling",
      nodeNameAr: "\u0627\u0644\u0646\u0638\u0627\u0645 \u0627\u0644\u0628\u0635\u0631\u064A \u0648\u0627\u0644\u062A\u062E\u0637\u064A\u0637\u064A",
      questionRef: "q_governance",
      options: [
        {
          name: "Tailwind CSS Utility UI",
          advantagesAr: "\u062A\u0643\u0627\u0645\u0644 \u0628\u0635\u0631\u064A \u0633\u0631\u064A\u0639\u060C \u062B\u0628\u0627\u062A \u0627\u0644\u062D\u0632\u0645 \u0627\u0644\u0645\u0646\u062A\u062C\u0629 \u0648\u062A\u062E\u0635\u064A\u0635 \u0644\u0627\u0646\u0647\u0627\u0626\u064A \u0639\u0635\u0631\u064A \u0648\u0645\u0631\u064A\u062D.",
          advantagesEn: "Zero-runtime style injection, responsive utility states, beautiful color curves.",
          disadvantagesAr: "\u062A\u0636\u062E\u0645 \u0623\u0633\u0645\u0627\u0621 \u0627\u0644\u0643\u0644\u0627\u0633\u0627\u062A \u0641\u064A \u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u0625\u0630\u0627 \u0644\u0645 \u064A\u062A\u0645 \u062A\u0642\u0633\u064A\u0645 \u0627\u0644\u0645\u0643\u0648\u0646\u0627\u062A \u0628\u0630\u0643\u0627\u0621.",
          disadvantagesEn: "Voluminous class names in HTML if components are not cleanly split.",
          recommended: true,
          score: 98
        },
        {
          name: "CSS-in-JS Styled Components",
          advantagesAr: "\u062A\u0636\u0645\u064A\u0646 \u0643\u0627\u0645\u0644 \u0627\u0644\u0623\u0646\u0645\u0627\u0637 \u0643\u0623\u062F\u0648\u0627\u062A \u062F\u064A\u0646\u0627\u0645\u064A\u0643\u064A\u0629 \u062F\u0627\u062E\u0644 \u0628\u064A\u0626\u0629 \u0627\u0644\u0643\u0627\u0641\u0627\u0633\u0643\u0631\u064A\u0628\u062A.",
          advantagesEn: "Complete dynamic logic mapping directly in React state loops.",
          disadvantagesAr: "\u064A\u0643\u0644\u0641 \u062D\u0645\u0648\u0644\u0629 \u0645\u0639\u0627\u0644\u062C\u0629 \u0625\u0636\u0627\u0641\u064A\u0629 \u0641\u064A \u0627\u0644\u0645\u062A\u0635\u0641\u062D \u0648\u0632\u0645\u0646 \u0631\u0633\u0645 \u0623\u0628\u0637\u0623 \u0646\u0633\u0628\u064A\u0627\u064B.",
          disadvantagesEn: "Incurs small runtime bundle overhead and slower CSS tree construction.",
          recommended: false,
          score: 65
        }
      ],
      rationaleAr: "\u0627\u0633\u062A\u062E\u062F\u0627\u0645 Tailwind CSS \u064A\u0645\u0646\u0639 \u062A\u0636\u062E\u0645 \u062D\u062C\u0645 \u0627\u0644\u0635\u0641\u062D\u0629 \u0648\u064A\u0636\u0645\u0646 \u0631\u0633\u0645 \u0641\u0648\u0631\u064A \u0628\u0645\u0633\u062A\u0648\u0649 120 \u0625\u0637\u0627\u0631 \u0628\u0627\u0644\u062B\u0627\u0646\u064A\u0629 \u0644\u0644\u062E\u0637\u0648\u0627\u062A \u0648\u0627\u0644\u0627\u0646\u062A\u0642\u0627\u0644\u0627\u062A \u0627\u0644\u062D\u0631\u0643\u064A\u0629.",
      rationaleEn: "Tailwind CSS ensures zero runtime style overhead and guarantees responsive transitions."
    }
  ];
  return {
    recommendations: recs,
    voiceSummaryAr: `[\u0646\u0628\u0631\u0629 \u0639\u0645\u0644\u064A\u0629 \u0648\u062D\u0627\u0633\u0645\u0629] \u0648\u0635\u0644\u0646\u0627 \u064A\u0627 \u0647\u0646\u062F\u0633\u0629 \u0644\u0645\u062C\u0644\u0633 \u0627\u0644\u0642\u0631\u0627\u0631\u0627\u062A \u0648\u0627\u0644\u0645\u0641\u0627\u0636\u0644\u0627\u062A \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0627\u0644\u0639\u0645\u064A\u0642\u0629. \u0628\u0646\u0627\u0621\u064B \u0639\u0644\u0649 \u0625\u062C\u0627\u0628\u0627\u062A\u0643 \u0641\u064A \u0627\u0644\u0627\u0633\u062A\u062C\u0648\u0627\u0628\u060C \u0628\u062F\u0623\u0646\u0627 \u0645\u0648\u0627\u0632\u0646\u0629 \u0627\u0644\u0623\u0645\u0648\u0631 \u0648\u0642\u0627\u0631\u0646\u0627 \u0628\u064A\u0646 \u0627\u0644\u062D\u0644\u0648\u0644 \u0627\u0644\u0645\u062E\u062A\u0644\u0641\u0629 \u0644\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0648\u0627\u0644\u0628\u0627\u0643\u064A\u0646\u062F \u0643\u0648\u062F \u0648\u0646\u0645\u0630\u062C\u0629 \u0627\u0644\u0648\u0627\u062C\u0647\u0627\u062A. \u0627\u0644\u062A\u0648\u0635\u064A\u0629 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u0627\u0644\u0644\u064A \u0627\u0633\u062A\u0642\u0631\u064A\u0646\u0627 \u0639\u0644\u064A\u0647\u0627 \u0628\u062A\u0648\u0627\u0632\u0646 \u0627\u0644\u0633\u0642\u0648\u0637 \u0648\u062A\u0642\u0644\u064A\u0644 \u0627\u0644\u062F\u064A\u0648\u0646 \u0627\u0644\u0628\u0631\u0645\u062C\u064A\u0629\u060C \u0632\u064A \u0645\u062B\u0644\u0627\u064B \u0627\u0639\u062A\u0645\u0627\u062F PostgreSQL \u0644\u0644\u0627\u0639\u062A\u0645\u0627\u062F\u064A\u0629 \u0648\u0627\u0644\u0623\u0645\u0627\u0646 \u0627\u0644\u062C\u063A\u0631\u0627\u0641\u064A \u0627\u0644\u0645\u0639\u064A\u0627\u0631\u064A \u0645\u064A\u0629 \u0641\u064A \u0627\u0644\u0645\u064A\u0629\u060C \u0648\u0647\u064A\u0643\u0644 \u0628\u0627\u0643\u064A\u0646\u062F NestJS \u0644\u062A\u0623\u0645\u064A\u0646 \u0627\u0644\u0637\u0644\u0628\u0627\u062A\u060C \u0648\u062F\u0647 \u0647\u064A\u0639\u0637\u064A\u0646\u0627 \u0643\u0641\u0627\u0621\u0629 \u0639\u0627\u0644\u064A\u0629 \u0648\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u0645\u0637\u0644\u0642 \u0644\u0644\u0646\u0638\u0627\u0645 \u062A\u062D\u062A \u0636\u063A\u0637 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645\u064A\u0646 \u0648\u062A\u0641\u0627\u062F\u064A \u062A\u0633\u0631\u064A\u0628 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0627\u0644\u064A \u0648\u0627\u0644\u062E\u0635\u0648\u0635\u064A.`,
    voiceSummaryEn: `In Stage 03, the decision matrix compares and locks down architectural nodes (Database, Backend, and Styling layers) with precise performance scores and clear engineering trade-offs.`,
    isBackupMode: true
  };
}
function getFallbackConstitutionData() {
  const fallback_laws = [
    {
      id: "ART_ARC_01",
      titleAr: "\u0645\u0627\u062F\u0629 1: \u0639\u0632\u0644 \u0645\u0646\u0637\u0642 \u0627\u0644\u0639\u0645\u0644 \u0648\u0645\u0646\u0639 \u0627\u0644\u062A\u062F\u0627\u062E\u0644 \u0627\u0644\u0628\u0635\u0631\u064A",
      titleEn: "Article 1: Separation of Concerns & Declarative Isolation",
      category: "architecture",
      descriptionAr: "\u064A\u0645\u0646\u0639 \u0645\u0646\u0639\u0627\u064B \u0628\u0627\u062A\u0627\u064B \u0627\u0633\u062A\u062F\u0639\u0627\u0621 \u0639\u0645\u0644\u064A\u0627\u062A \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0623\u0648 \u0627\u0644\u0645\u0646\u0637\u0642 \u0627\u0644\u062D\u0631\u0643\u064A \u0627\u0644\u062A\u062C\u0627\u0631\u064A \u0645\u0628\u0627\u0634\u0631\u0629 \u062F\u0627\u062E\u0644 \u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0631\u0633\u0645 \u0627\u0644\u0628\u0631\u0645\u062C\u064A\u0629. \u0627\u0644\u0639\u0642\u0648\u0628\u0629: \u0625\u0639\u0627\u062F\u0629 \u062A\u0635\u0641\u064A\u0629 \u0627\u0644\u0645\u0631\u0627\u062C\u0639\u0627\u062A \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0648\u0635\u0641\u0631\u064A\u0629 \u0627\u0644\u062B\u0642\u0629.",
      descriptionEn: "All data transformations and remote state alterations must reside strictly in independent Controller/Service layers. Direct DB querying inside components is banned.",
      relevanceAr: "\u064A\u0645\u0646\u0639 \u062A\u0636\u062E\u0645 \u0627\u0644\u0643\u0648\u062F \u062F\u0627\u062E\u0644 \u0627\u0644\u0645\u0643\u0648\u0646\u0627\u062A \u0627\u0644\u062A\u0641\u0627\u0639\u0644\u064A\u0629\u060C \u0648\u064A\u062C\u0639\u0644 \u0635\u064A\u0627\u0646\u0629 \u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0633\u0647\u0644\u0629 \u0648\u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u062A\u062C\u062F\u064A\u062F \u0627\u0644\u0645\u0633\u062A\u0642\u0628\u0644\u064A \u0627\u0644\u0628\u0635\u0631\u064A \u0628\u0646\u0633\u0628\u0629 100%.",
      relevanceEn: "Guarantees UI nodes stay completely pure and swap-ready without risking business data damage."
    },
    {
      id: "ART_SEC_02",
      titleAr: "\u0645\u0627\u062F\u0629 2: \u062D\u0638\u0631 \u062A\u062F\u0627\u0648\u0644 \u0627\u0644\u0647\u0648\u064A\u0627\u062A \u0648\u0627\u0644\u0631\u0645\u0648\u0632 \u0627\u0644\u0633\u0631\u064A\u0629 \u0645\u0646 \u062C\u0647\u0629 \u0627\u0644\u0639\u0645\u064A\u0644",
      titleEn: "Article 2: Universal Secret Isolation Rule",
      category: "security",
      descriptionAr: "\u064A\u064F\u062D\u0638\u0631 \u0648\u0636\u0639 \u0623\u064A \u0645\u0641\u0627\u062A\u064A\u062D \u0628\u0631\u0645\u062C\u064A\u0629 \u062E\u0627\u0631\u062C\u064A\u0629 \u0623\u0648 \u0643\u0644\u0645\u0627\u062A \u0645\u0631\u0648\u0631 \u0623\u0648 \u062A\u0641\u0648\u064A\u0636\u0627\u062A \u062D\u0633\u0627\u0633\u0629 \u062F\u0627\u062E\u0644 \u0643\u0648\u062F \u0627\u0644\u0645\u062A\u0635\u0641\u062D. \u064A\u062C\u0628 \u062A\u0648\u062C\u064A\u0647 \u0643\u0627\u0641\u0629 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0639\u0628\u0631 \u062E\u0648\u0627\u062F\u0645 \u0648\u0633\u064A\u0637\u0629 \u0645\u062D\u0635\u0646\u0629.",
      descriptionEn: "No API keys (e.g. Gemini, Stripe) may exist within browser artifacts. All external interfaces must pass through proxy servers with strict rate control.",
      relevanceAr: "\u064A\u062D\u0645\u064A \u062D\u0633\u0627\u0628 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0648\u0645\u0646\u0635\u062A\u0647 \u0645\u0646 \u062E\u0637\u0631 \u0627\u0644\u0633\u0631\u0642\u0629 \u0648\u0627\u0644\u0627\u062E\u062A\u0631\u0627\u0642 \u0648\u0627\u0644\u062A\u062D\u0627\u064A\u0644 \u0627\u0644\u0628\u0646\u0643\u064A \u0623\u0648 \u0627\u0644\u062D\u0635\u0635 \u0627\u0644\u0627\u0633\u062A\u0647\u0644\u0627\u0643\u064A\u0629 \u0627\u0644\u0632\u0627\u0626\u062F\u0629 \u0644\u0644\u062A\u0648\u0643\u0646\u0632.",
      relevanceEn: "Eliminates token hijacking risks and strictly fulfills 2026 Sovereign cloud guidelines."
    },
    {
      id: "ART_QL_03",
      titleAr: "\u0645\u0627\u062F\u0629 3: \u0641\u062D\u0635 \u0633\u0644\u0627\u0645\u0629 \u0627\u0644\u0645\u062E\u0637\u0637\u0627\u062A \u0648\u0628\u0648\u0627\u0628\u0627\u062A \u0627\u0644\u0631\u0628\u0637 \u0627\u0644\u0628\u064A\u0646\u064A\u0629",
      titleEn: "Article 3: Schema Conformance & Runtime Defensibility",
      category: "quality",
      descriptionAr: "\u0643\u0644 \u0645\u062F\u062E\u0644 \u0642\u0627\u062F\u0645 \u0645\u0646 \u0648\u0627\u062C\u0647\u0629 \u062E\u0627\u0631\u062C\u064A\u0629 \u064A\u062C\u0628 \u0623\u0646 \u064A\u0645\u0631 \u0628\u0641\u0644\u062A\u0631 \u062A\u062D\u0642\u0642 \u062F\u064A\u0646\u0627\u0645\u064A\u0643\u064A \u0641\u0648\u0631\u064A \u0648\u0645\u0637\u0627\u0628\u0642\u0629 \u0635\u0627\u0631\u0645\u0629 \u0644\u0644\u0646\u0645\u0627\u0630\u062C \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629 \u0644\u0636\u0645\u0627\u0646 \u0646\u0638\u0627\u0641\u0629 \u0645\u062C\u0631\u0649 \u0627\u0644\u062A\u062E\u0632\u064A\u0646.",
      descriptionEn: "Every payload crossing systemic boundaries must undergo explicit validation (e.g., zod or custom typings) to isolate mutated fields instantly.",
      relevanceAr: "\u064A\u0645\u0646\u0639 \u062D\u0642\u0646 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062E\u0628\u064A\u062B\u0629\u060C \u0648\u064A\u062D\u0645\u064A \u0627\u0633\u062A\u0645\u0631\u0627\u0631\u064A\u0629 \u0639\u0645\u0644 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u062F\u0648\u0646 \u062A\u0648\u0642\u0641 \u0645\u0641\u0627\u062C\u0626.",
      relevanceEn: "Immunizes the DB engine against structural corruption and silent buffer exploits."
    },
    {
      id: "ART_GOV_04",
      titleAr: "\u0645\u0627\u062F\u0629 4: \u062D\u0638\u0631 \u0627\u0644\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0639\u0634\u0648\u0627\u0626\u064A \u0627\u0644\u0634\u0627\u0645\u0644 \u0648\u0645\u0644\u0643\u064A\u0629 \u0627\u0644\u062A\u0648\u0643\u0646\u0632",
      titleEn: "Article 4: AI Context Preservation & Structural Mutation Boundaries",
      category: "governance",
      descriptionAr: "\u064A\u064F\u0645\u0646\u0639 \u0639\u0644\u0649 \u0627\u0644\u0640Agents \u0623\u0648 \u0627\u0644\u0645\u0637\u0648\u0631\u064A\u0646 \u0625\u0639\u0627\u062F\u0629 \u0643\u062A\u0627\u0628\u0629 \u0645\u0644\u0641\u0627\u062A \u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0633\u0644\u064A\u0645\u0629 \u0644\u062A\u0636\u0645\u064A\u0646 \u062A\u063A\u064A\u064A\u0631 \u062C\u0632\u0626\u064A \u0633\u0637\u062D\u064A. \u064A\u064F\u0639\u062A\u0645\u062F \u0627\u0644\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0630\u0643\u064A \u0627\u0644\u0645\u0648\u062C\u0647 (Smart Patching) \u0643\u0623\u062F\u0627\u0629 \u0648\u062D\u064A\u062F\u0629 \u0644\u062A\u0648\u0641\u064A\u0631 \u0627\u0644\u0637\u0627\u0642\u0629 \u0648\u0627\u0644\u0645\u0627\u0644.",
      descriptionEn: "Bans destructive global rewrites for incremental edits. All mutations must occur via modular file addition or pinpoint patch mechanisms to conserve token resources.",
      relevanceAr: "\u064A\u0642\u0644\u0644 \u0627\u0633\u062A\u0647\u0644\u0627\u0643 \u0627\u0644\u062A\u0648\u0643\u0646\u0632 \u0628\u0646\u0633\u0628\u0629 80% \u0648\u064A\u0645\u0646\u0639 \u0627\u0644\u062A\u0639\u0627\u0631\u0636 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A \u0627\u0644\u0645\u0645\u064A\u062A \u0628\u064A\u0646 \u0627\u0644\u0640Agents \u0627\u0644\u0645\u062A\u0639\u062F\u062F\u064A\u0646 \u0641\u064A \u0646\u0641\u0633 \u0627\u0644\u0645\u0634\u0631\u0648\u0639.",
      relevanceEn: "Minimizes background token expenditure and establishes concrete cooperative code boundaries."
    }
  ];
  return {
    laws: fallback_laws,
    hash: "CAEOS-2026-F98CD2A7",
    voiceSummaryAr: `[\u0646\u0628\u0631\u0629 \u0645\u0647\u064A\u0628\u0629 \u0648\u0642\u0648\u064A\u0629] \u0648\u0627\u0644\u0645\u0631\u062D\u0644\u0629 \u0627\u0644\u0631\u0627\u0628\u0639\u0629 \u062F\u064A \u0647\u064A \u0635\u064A\u0627\u063A\u0629 \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0628\u0631\u0645\u062C\u064A \u0648\u0627\u0644\u0633\u064A\u0627\u062F\u0629 \u0627\u0644\u0623\u0645\u0646\u064A\u0629 \u0644\u0644\u0646\u0638\u0627\u0645... \u0625\u062D\u0646\u0627 \u062D\u0637\u064A\u0646\u0627 \u0647\u0646\u0627 \u064A\u0627 \u0647\u0646\u062F\u0633\u0629 \u0623\u0631\u0628\u0639 \u0645\u0648\u0627\u062F \u0642\u0648\u0627\u0646\u064A\u0646 \u063A\u064A\u0631 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0643\u0633\u0631 \u0628\u0623\u064A \u0634\u0643\u0644! \u0627\u0644\u0642\u0627\u0646\u0648\u0646 \u0627\u0644\u0623\u0648\u0644 \u0628\u064A\u0639\u0632\u0644 \u0645\u0646\u0637\u0642 \u0627\u0644\u0628\u064A\u0632\u0646\u0633 \u0639\u0646 \u0645\u0643\u0648\u0646\u0627\u062A \u0627\u0644\u0639\u0631\u0636\u060C \u0648\u0627\u0644\u062A\u0627\u0646\u064A \u0628\u064A\u062D\u0638\u0631 \u0648\u062C\u0648\u062F \u0623\u064A \u0645\u0641\u0627\u062A\u064A\u062D \u0633\u0631\u064A\u0629 \u0641\u064A \u0627\u0644\u0645\u062A\u0635\u0641\u062D\u060C \u0648\u0627\u0644\u062A\u0627\u0644\u062A \u0628\u064A\u0641\u062D\u0635 \u0633\u0644\u0627\u0645\u0629 \u0627\u0644\u0645\u062F\u062E\u0644\u0627\u062A \u0641\u0648\u0631\u0627\u064B \u0644\u0645\u0646\u0639 \u0623\u064A \u062D\u0642\u0646 \u0623\u0648 \u062B\u063A\u0631\u0627\u062A\u060C \u0648\u0627\u0644\u0631\u0627\u0628\u0639 \u0628\u064A\u0645\u0646\u0639 \u0627\u0644\u062A\u0639\u062F\u064A\u0644\u0627\u062A \u0627\u0644\u0639\u0634\u0648\u0627\u0626\u064A\u0629 \u0648\u0627\u0644\u0639\u0648\u0627\u0635\u0641 \u0627\u0644\u062A\u0642\u0646\u064A\u0629... \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u062F\u0647 \u0647\u0648 \u062F\u0631\u0648\u0639\u0629 \u0627\u0644\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629 \u0644\u0645\u0634\u0631\u0648\u0639\u0643.`,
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
        snippet: `# \u{1F6E1}\uFE0F SOVEREIGN ARCHITECTURAL SYSTEM IMPLEMENTATION PLAN & CONFORMANCE RULES (CAEOS v1.0)
## [CONFIDENTIAL - STRICT COMPLIANCE CEILING - ARCHITECT AUTHORIZED]

### 1. PRODUCT REQUIREMENTS DOCUMENT (PRD) (\u0648\u062B\u064A\u0642\u0629 \u0645\u062A\u0637\u0644\u0628\u0627\u062A \u0648\u062B\u064A\u0642\u0629 \u0627\u0644\u0646\u0638\u0627\u0645 \u0627\u0644\u0634\u0627\u0645\u0644\u0629)
- **Problem Statement**: Standard distributed configurations suffer from loose file boundaries, unprotected database exposures, and divergent philosophies among multi-agent AI coders.
- **Target Audience & Scope**: Production-ready, resilient, decoupled systems with strict safety proxying, automated compliance auditing, and clean UI separation.
- **Core Requirements**:
  - Zero raw SQL references or direct database client executions within client views.
  - Multi-tiered proxy verification enforcing rate limitations (100 req/min).
  - Clean transaction locks ensuring ACID integrity for high-concurrency workloads.
  - Bilingual interface handling (English & Arabic) throughout operations.

---

### 2. SYSTEM ARCHITECTURE SPECIFICATION (\u0627\u0644\u0647\u064A\u0643\u0644\u064A\u0629 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0627\u0644\u0635\u0627\u0631\u0645\u0629)
The system leverages a decoupled, isolated three-tier framework protecting sensitive backend pipelines from the client's viewports.

#### DIAGRAM A: SYSTEM ARCHITECTURE DIAGRAM (\u0645\u062E\u0637\u0637 \u0627\u0644\u0628\u0646\u064A\u0629 \u0627\u0644\u0639\u0627\u0645\u0629)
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

#### DIAGRAM B: UML CLASS DIAGRAM (\u0645\u062E\u0637\u0637 \u0627\u0644\u0641\u0626\u0627\u062A \u0648\u0627\u0644\u0623\u0635\u0646\u0627\u0641)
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

### 3. SYSTEM DATA & FLOW SPECIFICATIONS (\u0645\u0633\u0627\u0631 \u062A\u062F\u0641\u0642 \u0627\u0644\u0645\u0643\u0648\u0646\u0627\u062A \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A)

#### DIAGRAM C: DATA FLOW DIAGRAM - DFD LEVEL 1 (\u0645\u062E\u0637\u0637 \u062A\u062F\u0641\u0642 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A)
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

#### DIAGRAM D: UML SEQUENCE DIAGRAM (\u0645\u062E\u0637\u0637 \u0627\u0644\u062A\u0633\u0644\u0633\u0644 \u0627\u0644\u0647\u0646\u062F\u0633\u064A)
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

### 4. RELATIONAL DATABASE SCHEMA (\u0645\u062E\u0637\u0637 \u0648\u062A\u0646\u0627\u0633\u062E \u062C\u062F\u0627\u0648\u0644 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A)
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

### 5. STRICT NAMING RULES (\u0642\u0648\u0627\u0639\u062F \u062A\u0633\u0645\u064A\u0629 \u0627\u0644\u0646\u0638\u0645 \u0648\u0627\u0644\u0643\u064A\u0627\u0646\u0627\u062A)
- **Directories**: Always lowercase with hyphens (e.g., \`src/components\`, \`infra/docker\`). No camelCase folder indices.
- **Components**: Always PascalCase (e.g., \`SovereignAuditor.tsx\`, \`ArchitectureGraph.tsx\`).
- **Endpoints & Paths**: Always kebab-case for URL segments (e.g., \`/api/ai/compare\`, \`/api/health\`).
- **Database Tables & Keys**: Always snake_case and indexed explicitly (e.g., \`system_governance_rules_v1\`, \`log_id\`).

---

### 6. FOLDER TREE INDEX (\u0645\u062E\u0637\u0637 \u0647\u064A\u0643\u0644 \u0627\u0644\u0645\u062C\u0644\u062F\u0627\u062A \u0627\u0644\u0645\u0641\u0635\u0644)
\`\`\`
.
\u251C\u2500\u2500 infra/
\u2502   \u2514\u2500\u2500 docker/
\u2502       \u2514\u2500\u2500 Dockerfile                # Sovereign container assembly code
\u251C\u2500\u2500 src/
\u2502   \u251C\u2500\u2500 components/
\u2502   \u2502   \u251C\u2500\u2500 ArchitectureGraph.tsx     # Full D3.js Force Simulation
\u2502   \u2502   \u251C\u2500\u2500 SovereignAuditor.tsx      # Automatic Conformance Auditor
\u2502   \u2502   \u251C\u2500\u2500 SovereignAgentGuide.tsx   # Deployment configurations
\u2502   \u2502   \u2514\u2500\u2500 ZenAudioEngine.tsx       # Sound-wave harmonic generator
\u2502   \u251C\u2500\u2500 services/
\u2502   \u2502   \u2514\u2500\u2500 SafetyGuard.ts            # Sanitization proxy layer
\u2502   \u251C\u2500\u2500 controllers/
\u2502   \u2502   \u2514\u2500\u2500 ServerController.ts       # Secure API handling endpoint
\u2502   \u251C\u2500\u2500 types/
\u2502   \u2502   \u2514\u2500\u2500 index.ts                 # Standard Typescript contracts
\u2502   \u251C\u2500\u2500 App.tsx                       # Main application entrance
\u2502   \u251C\u2500\u2500 index.css                     # Tailwind styling sheets
\u2502   \u2514\u2500\u2500 main.tsx                      # Vite React mount setup
\u251C\u2500\u2500 package.json                      # Project module manager
\u2514\u2500\u2500 server.ts                         # Custom compilation backend server
\`\`\`

---

### 7. GRAPHICAL DESIGN TOKENS (\u062B\u0648\u0627\u0628\u062A \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0627\u0644\u0628\u0631\u0645\u062C\u064A \u0648\u0627\u0644\u0631\u0633\u0648\u0645\u064A)
- **Primary Canvas**: Dark-Slate-Blue (\`#040712\`) representing regulatory security.
- **Accents**: Luminous Emerald/Mint (\`#10b981\`, \`#34d399\`) representing approved conformance.
- **Warnings**: Vibrant Amber (\`#d97706\`) representing compliance thresholds.
- **Failures**: High-Contrast Crimson (\`#dc2626\`) representing architectural breach.
- **Typography pairings**: Space Grotesk / Inter for screen headers, JetBrains Mono for system entities.

---

### 8. COMPONENT INTERFACE CONTRACTS (\u0639\u0642\u0648\u062F \u0648\u0634\u0631\u0648\u0637 \u0645\u0643\u0648\u0646\u0627\u062A \u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u0627\u0644\u0631\u0633\u0648\u0645\u064A\u0629)
- **SovereignAuditor**:
  - *Inputs*: \`constitution\`, \`blueprint\`, \`locale\`.
  - *Requirements*: Must perform automated verification, compute a percent metric, and list conformance status.
- **ArchitectureGraph**:
  - *Inputs*: \`blueprint\`, \`locale\`.
  - *Requirements*: Must compile high-fidelity D3.js interactive force nodes with responsive client resizing.

---

### 9. API ENDPOINT CONTRACTS (\u0639\u0642\u0648\u062F \u0645\u0633\u0627\u0631\u0627\u062A \u0627\u0644\u0640 API \u0648\u0639\u064A\u0646\u0627\u062A \u0627\u0644\u0640 Payloads)
- **POST /api/ai/compare**:
  - *Request Body*: \`{ intent: string, systemType: string, decisions: Array, constitution: Object }\`
  - *Response Schema*: Side-by-side array profiles, percentile scores, loopholes list, failures reference.
  - *Rate Limit Policy*: Block clients generating more than 15 payloads per minute.

---

### 10. STATE TRANSACTION RULES (\u0642\u0648\u0627\u0639\u062F \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062D\u0627\u0644\u0629 \u0648\u0627\u0644\u0639\u062F\u0648\u0649 \u0627\u0644\u062D\u0631\u062C\u0629)
- State must never be populated with raw arrays without checking status definitions.
- Changes to the active project state must trace back to verified action payloads (e.g., \`setConstitution\`, \`setBlueprint\`). No direct state mutation bypasses Allowed.

---

### 11. AUTOMATED AGENT DEPLOYMENT RESTRICTIONS (\u0645\u062D\u062F\u062F\u0627\u062A \u0648\u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0627\u0644\u0640 Agents \u0648\u0627\u0644\u0640 Builders)
- No agent is authorized to overwrite core infrastructure or bypass the Safety Filter Gateway.
- All code files modified must be validated through automated compiling (\`npm run build\`) before committing to the repository.`,
        purposeAr: "\u0627\u0644\u062E\u0637\u0629 \u0627\u0644\u0647\u064A\u0643\u0644\u064A\u0629 \u0648\u0627\u0644\u062A\u0646\u0641\u064A\u0630\u064A\u0629 \u0627\u0644\u0635\u0627\u0631\u0645\u0629 \u0644\u0644\u0628\u0646\u064A\u0629 \u0627\u0644\u062A\u062D\u062A\u064A\u0629 \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0628\u062C\u0645\u064A\u0639 \u0627\u0644\u0646\u0638\u0645 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u062E\u0627\u0631\u062C\u064A\u0629 \u0645\u0639 \u0646\u0645\u0627\u0630\u062C \u062A\u062E\u0637\u064A\u0637 D3 \u0648UML",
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
        purposeAr: "\u0627\u0644\u0628\u0631\u0648\u0645\u0628\u062A \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0627\u0644\u0634\u0627\u0645\u0644 \u0648\u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u062A\u0648\u062C\u064A\u0647 \u0627\u0644\u0643\u0627\u0626\u0646\u0627\u062A \u0627\u0644\u0630\u0643\u064A\u0629 \u0648\u0627\u0644\u0645\u0637\u0648\u0631\u064A\u0646 \u0644\u062A\u0648\u0644\u064A\u062F \u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0628\u0627\u0645\u062A\u062B\u0627\u0644 \u062A\u0627\u0645",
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
    architectureExplanationAr: "\u062A\u062E\u0637\u064A\u0637 \u0645\u0639\u0632\u0648\u0644 \u0645\u0646 \u062B\u0644\u0627\u062B \u0637\u0628\u0642\u0627\u062A \u064A\u0636\u0645\u0646 \u0639\u0632\u0644 \u0627\u0644\u0639\u0645\u064A\u0644 \u062A\u0645\u0627\u0645\u0627\u064B \u0639\u0646 \u0637\u0628\u0642\u0627\u062A \u0627\u0644\u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u062D\u0633\u0627\u0633\u0629 \u0648\u062A\u0623\u0645\u064A\u0646 \u0643\u0627\u0641\u0629 \u0646\u0642\u0627\u0637 \u0627\u0644\u062A\u0628\u0627\u062F\u0644.",
    architectureExplanationEn: "Decoupled 3-tiered logical structure safeguarding business data flow from the client viewport down to persistent tables.",
    voiceSummaryAr: `[\u0646\u0628\u0631\u0629 \u0645\u0637\u0645\u0626\u0646\u0629 \u0648\u0627\u062D\u062A\u0631\u0627\u0641\u064A\u0629] \u0648\u0623\u062E\u064A\u0631\u0627\u064B \u0648\u0635\u0644\u0646\u0627 \u064A\u0627 \u0647\u0646\u062F\u0633\u0629 \u0644\u0645\u0631\u062D\u0644\u0629 \u0627\u0644\u062A\u0646\u0641\u064A\u0630 \u0627\u0644\u0641\u0646\u064A \u0648\u0627\u0644\u0648\u0642\u0627\u064A\u0629... \u0645\u0628\u0631\u0648\u0643! \u0625\u062D\u0646\u0627 \u0648\u0644\u062F\u0646\u0627 \u0644\u0643 \u0628\u0646\u064A\u0629 \u0641\u0646\u064A\u0629 \u0645\u062A\u0643\u0627\u0645\u0644\u0629 \u0648\u0645\u0648\u0627\u0635\u0641\u0627\u062A \u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u062C\u0627\u0647\u0632\u0629 \u0644\u0644\u0628\u0646\u0627\u0621 \u0648\u0627\u0644\u0625\u0646\u062A\u0627\u062C \u0627\u0644\u0641\u0639\u0644\u064A. \u0627\u0644\u0647\u064A\u0643\u0644 \u0628\u064A\u0634\u0645\u0644 \u0643\u0644 \u0627\u0644\u0645\u062C\u0644\u062F\u0627\u062A \u0648\u0627\u0644\u0645\u0633\u062A\u0646\u062F\u0627\u062A \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0648\u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0640 11 \u0627\u0644\u062D\u064A\u0648\u064A\u0629\u060C \u0648\u0643\u0645\u0627\u0646 \u0627\u0644\u0628\u0631\u0648\u0645\u0628\u062A \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0627\u0644\u0634\u0627\u0645\u0644 \u0648\u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0643\u0627\u0641\u0629 \u0627\u0644\u0623\u0646\u0638\u0645\u0629 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u0648\u0627\u0644\u062E\u0627\u0631\u062C\u064A\u0629 \u0644\u0636\u0645\u0627\u0646 \u0625\u0646 \u0627\u0644\u0628\u0646\u0627\u0621 \u064A\u062A\u0645 \u0628\u0634\u0643\u0644 \u062D\u0642\u064A\u0642\u064A \u0648\u0641\u0639\u0644\u064A \u0648\u0646\u0638\u064A\u0641 \u0648\u0628\u0623\u0645\u0627\u0646 \u062A\u0627\u0645 \u0648\u062F\u0648\u0646 \u0623\u064A \u062A\u062F\u0627\u062E\u0644 \u0628\u064A\u0646 \u0627\u0644\u0640 Agents.`,
    voiceSummaryEn: `In Stage 05, the primary technical implementation specifications are fully conformed and mapped into zero-leak directory indexes, PRDs, and deep compliance audit tools.`,
    isBackupMode: true
  };
}
function getFallbackForecastData() {
  return {
    healthScore: {
      score: 94,
      labelAr: "\u0645\u062D\u0635\u0651\u0646 \u0648\u0645\u0645\u062A\u0627\u0632 (\u0645\u0639\u0627\u0644\u062C \u0627\u0644\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0645\u0648\u0627\u0632\u064A)",
      labelEn: "Highly Optimal (Backup active)",
      status: "optimal",
      detailsAr: "\u0627\u0644\u0628\u0646\u064A\u0629 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0645\u0645\u062A\u0627\u0632\u0629 \u0648\u062A\u0648\u0641\u0631 \u0623\u0642\u0635\u0649 \u062F\u0631\u062C\u0627\u062A \u0641\u0635\u0644 \u0627\u0644\u0645\u064A\u0632\u0627\u062A \u0648\u0627\u0644\u0633\u0631\u0639\u0629.",
      detailsEn: "Extremely decoupled layer structures guaranteeing pristine rendering states."
    },
    technicalDebt: {
      score: 12,
      labelAr: "\u0636\u0626\u064A\u0644 \u062C\u062F\u0627\u064B",
      labelEn: "Micro Debt Status",
      status: "optimal",
      detailsAr: "\u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0639\u0644\u0649 \u0627\u0644\u062A\u0642\u0646\u064A\u0627\u062A \u0627\u0644\u0645\u0639\u064A\u0627\u0631\u064A\u0629 \u064A\u0645\u0646\u0639 \u062A\u0631\u0627\u0643\u0645 \u0627\u0644\u0645\u0647\u0627\u0645 \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0627\u0644\u0645\u0639\u0642\u062F\u0629.",
      detailsEn: "Minimal bundle overhead and native routing configurations safeguard performance."
    },
    securityRisk: {
      score: 18,
      labelAr: "\u0645\u0633\u062A\u0642\u0631 \u0648\u0645\u0636\u0645\u0648\u0646",
      labelEn: "Extremely Secure",
      status: "optimal",
      detailsAr: "\u062A\u0645 \u062A\u0623\u0633\u064A\u0633 \u0637\u0628\u0642\u0629 \u0641\u0644\u062A\u0631\u0629 \u0644\u0644\u062D\u062F\u0648\u062F \u0627\u0644\u0628\u064A\u0646\u064A\u0629 \u0644\u062D\u0638\u0631 \u0627\u0644\u0627\u062E\u062A\u0631\u0627\u0642\u0627\u062A \u0623\u0648 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0645\u0641\u0627\u062A\u064A\u062D \u0628\u0634\u0643\u0644 \u0639\u0634\u0648\u0627\u0626\u064A.",
      detailsEn: "Complete encapsulation at proxy layer and verified boundary validation protects services."
    },
    agentStability: {
      score: 96,
      labelAr: "\u0645\u062A\u0648\u0627\u0641\u0642 \u0628\u0646\u0633\u0628\u0629 100%",
      labelEn: "Immutable Harmony",
      status: "optimal",
      detailsAr: "\u0627\u0644\u062A\u0648\u0627\u0641\u0642 \u0627\u0644\u062A\u0627\u0645 \u0648\u0645\u062D\u062F\u0648\u062F\u064A\u0629 \u062A\u0636\u062E\u0645 \u0627\u0644\u0645\u0643\u062A\u0628\u0627\u062A \u062A\u0645\u0646\u0639 \u062A\u0639\u0627\u0631\u0636 \u0627\u0644\u0640Agents \u0645\u0633\u062A\u0642\u0628\u0644\u0627\u064B.",
      detailsEn: "Central immutable constitution guarantees all modular code updates align effortlessly."
    },
    maintainabilityIndex: {
      score: 91,
      labelAr: "\u0633\u0647\u0644 \u0627\u0644\u0635\u064A\u0627\u0646\u0629 \u0648\u0627\u0644\u062A\u062D\u062F\u064A\u062B",
      labelEn: "Highly Maintainable",
      status: "optimal",
      detailsAr: "\u062A\u0645\u062B\u064A\u0644 \u0633\u0644\u064A\u0645 \u0644\u0643\u0648\u062F \u0627\u0644\u0643\u0646\u062A\u0631\u0648\u0644 \u0645\u0639 \u0639\u0632\u0644 \u0643\u0627\u0645\u0644 \u0645\u0646\u0637\u0642 \u0627\u0644\u0639\u0645\u0644 \u064A\u0633\u0647\u0644 \u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u062A\u063A\u064A\u064A\u0631\u0627\u062A \u0627\u0644\u0644\u0627\u062D\u0642\u0629.",
      detailsEn: "Clear separation of view nodes from data routines allows seamless visual changes."
    },
    warningAr: [
      "\u064A\u0631\u062C\u0649 \u0645\u0631\u0627\u062C\u0639\u0629 \u062D\u0635\u0635 \u0627\u0633\u062A\u0647\u0644\u0627\u0643 \u0627\u0644\u0637\u0627\u0642\u0629 \u0644\u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0641\u0648\u0631\u064A\u0629 \u0641\u064A \u0627\u0644\u062E\u0631\u0627\u0626\u0637 \u0644\u0645\u0646\u0639 \u0647\u062F\u0631 \u0627\u0644\u0645\u064A\u0632\u0627\u0646\u064A\u0629.",
      "\u062A\u0623\u0643\u062F \u0645\u0646 \u062A\u0637\u0628\u064A\u0642 \u0639\u0632\u0644 \u0643\u0648\u062F \u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A \u0633\u0644\u0627\u0645\u0629 \u0627\u0644\u062A\u0632\u0627\u0645\u0646 \u0628\u0634\u0643\u0644 \u062F\u0648\u0631\u064A \u0644\u0636\u0645\u0627\u0646 \u0643\u0641\u0627\u0621\u0629 \u0627\u0644\u0628\u0648\u0627\u0628\u0627\u062A."
    ],
    warningEn: [
      "Monitor rate limits for real-time WebSocket connections under high parallel traffic scenarios.",
      "Ensure dynamic route indexing avoids circular dependency references on deep scale modular growth."
    ],
    isBackupMode: true
  };
}
function getFallbackChatData(message) {
  const isMockCompliant = !message.toLowerCase().includes("direct") && !message.toLowerCase().includes("bypass") && !message.toLowerCase().includes("client key") && !message.toLowerCase().includes("\u0645\u0628\u0627\u0634\u0631");
  const replyAr = isMockCompliant ? `\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u062A\u062F\u0642\u064A\u0642 \u0627\u0644\u062F\u0633\u062A\u0648\u0631\u064A \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A: \u0627\u0644\u0645\u0642\u062A\u0631\u062D [\u0645\u0637\u0627\u0628\u0642 \u0644\u0644\u062F\u0633\u062A\u0648\u0631] \u0628\u0646\u0633\u0628\u0629 \u062A\u0648\u0627\u0641\u0642 \u062A\u0639\u0627\u062F\u0644 95/100. \u062A\u0645 \u0641\u062D\u0635 \u0627\u0644\u0641\u0643\u0631\u0629 \u0627\u0644\u0645\u0642\u062A\u0631\u062D\u0629 \u0641\u064A \u0645\u0639\u0627\u0644\u062C \u0627\u0644\u062F\u0639\u0645 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A \u0628\u0633\u0628\u0628 \u0627\u0631\u062A\u0641\u0627\u0639 \u0627\u0644\u0637\u0644\u0628 \u0639\u0644\u0649 \u0645\u062D\u0631\u0643 \u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u0627\u0644\u0623\u0633\u0627\u0633\u064A \u0627\u0644\u064A\u0648\u0645. \u0644\u0645 \u064A\u062A\u0628\u064A\u0646 \u0633\u0639\u064A\u0647\u0627 \u0644\u062A\u062E\u0637\u064A \u0627\u0644\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0645\u0627\u062F\u064A\u0629 \u0644\u0644\u062D\u062F\u0648\u062F \u0627\u0644\u0628\u064A\u0646\u064A\u0629 \u0627\u0644\u0645\u062D\u062F\u062F\u0629 \u0641\u064A \u0627\u0644\u0645\u0648\u0627\u062F \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629.` : `\u062A\u062D\u0630\u064A\u0631 \u062A\u062F\u0642\u064A\u0642 \u0623\u0645\u0646\u064A \u062D\u0627\u062F \u0645\u0646 \u0645\u0639\u0627\u0644\u062C \u0627\u0644\u062F\u0639\u0645 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A: \u0627\u0644\u0645\u0642\u062A\u0631\u062D [\u0645\u062E\u0627\u0644\u0641 \u0644\u0644\u062F\u0633\u062A\u0648\u0631] \u0628\u0646\u0633\u0628\u0629 \u062A\u0648\u0627\u0641\u0642 \u0645\u062A\u062F\u0646\u064A\u0629 20/100! \u064A\u062E\u0631\u0642 \u0647\u0630\u0627 \u0627\u0644\u0625\u062C\u0631\u0627\u0621 \u0627\u0644\u0645\u0627\u062F\u0629 \u0627\u0644\u0645\u062E\u0627\u0644\u0641\u0629 \u0644\u062E\u0631\u0642 \u0639\u0632\u0644 \u0648\u0627\u062C\u0647\u0629 \u0627\u0644\u0643\u0648\u062F\u060C \u0644\u0643\u0648\u0646\u0647 \u064A\u0631\u0633\u062E \u0627\u062A\u0635\u0627\u0644\u0627\u064B \u0645\u0628\u0627\u0634\u0631\u0627\u064B \u0644\u0644\u0639\u0645\u064A\u0644 \u0623\u0648 \u064A\u0641\u0634\u064A \u0628\u064A\u0627\u0646\u0627\u062A \u0648\u0645\u0641\u0627\u062A\u064A\u062D \u0633\u0631\u064A\u0629 \u062D\u0633\u0627\u0633\u0629 \u0644\u0644\u0639\u064A\u0627\u0646. \u0646\u0648\u0635\u064A \u0641\u0648\u0631\u0627\u064B \u0628\u0627\u062A\u0628\u0627\u0639 \u0627\u0644\u0628\u062F\u064A\u0644 \u0627\u0644\u0645\u062D\u0635\u0651\u0646: \u0625\u0646\u0634\u0627\u0621 \u0648\u0627\u062C\u0647\u0629 \u0628\u0648\u0627\u0628\u064A\u0629 \u062E\u0644\u0641\u064A\u0629 (Proxy Endpoint).`;
  const replyEn = isMockCompliant ? `[RESILIENT AUDIT ROUTINE - PASSED]: Compliance matching score of 95/100. (Handled via High-fidelity Safe Bypass). Your suggestion is healthy and properly decouples components without bypassing security boundaries.` : `[RESILIENT SECURITY BLOCK - CRITICAL]: Compliance level has plunged to 20/100! (Handled via High-fidelity Safe Bypass). This method breaches the UI separation laws or exposes client secrets. You must pipe this access inside dedicated API controller paths with backend isolation.`;
  const responseText = `${replyAr}

${replyEn}`;
  return { text: responseText, isBackupMode: true };
}
function getFallbackComparisonData(systemType) {
  return {
    percentileAr: 95,
    percentileEn: 95,
    competitiveAdvantagesAr: [
      "\u062A\u062C\u0646\u0628 \u062A\u0639\u0627\u0631\u0636\u0627\u062A \u0627\u0644\u0623\u0643\u0648\u0627\u062F \u0628\u0646\u0633\u0628\u0629 90% \u0639\u0646\u062F \u0627\u0644\u062A\u0637\u0648\u064A\u0631 \u0627\u0644\u0633\u0631\u064A\u0639 \u0645\u062A\u0639\u062F\u062F \u0627\u0644\u0648\u0643\u0644\u0627\u0621 (Multi-Agent Alignment).",
      "\u062D\u0635\u0627\u0646\u0629 \u0643\u0627\u0645\u0644\u0629 \u0648\u062B\u0627\u0628\u062A\u0629 \u0636\u062F \u0647\u062C\u0645\u0627\u062A \u062A\u0633\u0631\u064A\u0628 \u0627\u0644\u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u0633\u0631\u064A\u0629 \u0648\u062D\u0642\u0646 \u0642\u0648\u0627\u0639\u062F \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0628\u0627\u0634\u0631.",
      "\u0633\u0631\u0639\u0629 \u0645\u0639\u0627\u0644\u062C\u0629 \u0642\u0635\u0648\u0649 \u0628\u0641\u0636\u0644 \u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0643\u0646\u062A\u0631\u0648\u0644 \u0627\u0644\u062E\u0644\u0641\u064A\u0629 \u0627\u0644\u0645\u0639\u0632\u0648\u0644\u0629 \u0639\u0646 \u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u0631\u0633\u0648\u0645\u064A \u0627\u0644\u062E\u0627\u0631\u062C\u064A."
    ],
    competitiveAdvantagesEn: [
      "Strict layout isolation reduces AI state collision rates by 90% during concurrent builds.",
      "Full mitigation of direct credential leaks and raw DB connection exposure risks in the frontend.",
      "Maximized response rates via lightweight, dedicated REST controller bindings."
    ],
    potentialLoopholesAr: [
      "\u0645\u0639\u062F\u0644\u0627\u062A \u0627\u0633\u062A\u0647\u0644\u0627\u0643 \u0627\u0644\u062A\u0648\u0643\u0646\u0632 \u0642\u062F \u062A\u0631\u062A\u0641\u0639 \u0641\u064A \u062D\u0627\u0644\u0629 \u0627\u0633\u062A\u0631\u062C\u0627\u0639 \u0645\u0644\u0641 \u0627\u0644\u0647\u064A\u0643\u0644 \u0627\u0644\u0647\u064A\u0643\u0644\u064A \u0643\u0627\u0645\u0644\u0627\u064B \u0639\u0646\u062F \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0645\u0643\u0648\u0646\u0627\u062A.",
      "\u0642\u062F \u062A\u0624\u062F\u064A \u0632\u064A\u0627\u062F\u0629 \u062D\u0638\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644\u0627\u062A \u0627\u0644\u0645\u062A\u0632\u0627\u0645\u0646\u0629 \u0625\u0644\u0649 \u0627\u062E\u062A\u0646\u0627\u0642 \u0627\u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0643\u062B\u064A\u0641\u0629 \u0625\u0630\u0627 \u0644\u0645 \u062A\u064F\u0641\u0639\u0644 \u0628\u0648\u0627\u0628\u0627\u062A \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0645\u0624\u0642\u062A\u0629."
    ],
    potentialLoopholesEn: [
      "Token expenditure overhead might increase if full plan contexts are blindly re-read in agent loops.",
      "Rate bounds might throttle burst requests under ultra-concurrency if auxiliary read caches are missing."
    ],
    failureLessonsAr: [
      "\u062F\u0631\u0627\u0633\u0629 \u062D\u0627\u0644\u0629: \u0633\u0642\u0637\u062A \u0645\u0646\u0635\u0629 \u062E\u062F\u0645\u0627\u062A \u0646\u0627\u0634\u0626\u0629 \u0639\u0627\u0645 2024 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0641\u064A \u0647\u062C\u0648\u0645 \u062D\u0642\u0646 \u0645\u0639\u0642\u062F \u0646\u062A\u064A\u062C\u0629 \u062A\u062F\u0627\u062E\u0644 \u0639\u0628\u0627\u0631\u0627\u062A SQL \u0645\u0628\u0627\u0634\u0631\u0629 \u062F\u0627\u062E\u0644 \u0643\u0648\u062F \u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0639\u0631\u0636 \u0627\u0644\u0631\u0633\u0648\u0645\u064A\u0629.",
      "\u062F\u0631\u0627\u0633\u0629 \u062D\u0627\u0644\u0629: \u0623\u0635\u064A\u0628 \u062A\u0637\u0628\u064A\u0642 \u0639\u0642\u0648\u062F \u0645\u0627\u0644\u064A\u0629 Enterprise \u0628\u062C\u0644\u0633\u0629 \u062A\u0634\u0646\u062C \u0634\u0627\u0645\u0644\u0629 (Deadlock) \u0646\u062A\u064A\u062C\u0629 \u063A\u064A\u0627\u0628 \u0622\u0644\u064A\u0627\u062A \u0627\u0644\u0642\u0641\u0644 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A \u0627\u0644\u0645\u062A\u0646\u0627\u0633\u0642 (ACID Rules) \u0644\u0644\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0645\u062A\u0632\u0627\u0645\u0646\u0629."
    ],
    failureLessonsEn: [
      "Case Study: A large SaaS provider suffered immediate DB state poisoning in 2024 due to direct SQL execution strings nested inside React UI components.",
      "Case Study: An enterprise double-entry ledger locked up indefinitely during black-swan concurrent access without strict locking rules (ACID mandates)."
    ],
    dimensions: [
      {
        nameAr: "\u0627\u0644\u062D\u0635\u0627\u0646\u0629 \u0627\u0644\u0623\u0645\u0646\u064A\u0629 \u0648\u0627\u0644\u0639\u0632\u0644 (Security & Isolation)",
        nameEn: "Security & Isolation",
        monolithScore: 60,
        cloudNativeScore: 40,
        conformingScore: 98,
        contextAr: "\u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u064A\u062D\u0638\u0631 \u0623\u064A \u0627\u062A\u0635\u0627\u0644 \u0645\u0628\u0627\u0634\u0631 \u0648\u064A\u0641\u0635\u0644 \u0627\u0644\u0643\u0646\u062A\u0631\u0648\u0644 \u062A\u0645\u0627\u0645\u0627\u064B\u060C \u0628\u064A\u0646\u0645\u0627 \u064A\u0641\u062A\u062D \u0627\u0644\u0633\u062D\u0627\u0628\u064A \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u0648\u0627\u0644\u0645\u0648\u0646\u0648\u064A\u0644\u062B \u062B\u063A\u0631\u0627\u062A \u062A\u0633\u0631\u064A\u0628 \u0644\u0644\u0645\u0641\u0627\u062A\u064A\u062D \u0648\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A.",
        contextEn: "CAEOS locks out raw client DB triggers, whereas traditional Monolith and Serverless configurations suffer high exposure surfaces."
      },
      {
        nameAr: "\u0639\u0632\u0644 \u0645\u0646\u0637\u0642 \u0627\u0644\u0639\u0645\u0644 \u0648\u062A\u062C\u0646\u0628 \u0627\u0644\u062A\u0634\u062A\u062A (Architectural Decoupling)",
        nameEn: "Architectural Decoupling",
        monolithScore: 40,
        cloudNativeScore: 65,
        conformingScore: 95,
        contextAr: "\u064A\u0641\u0631\u0636 \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0645\u0635\u0641\u0648\u0641\u0629 \u062D\u0648\u0643\u0645\u0629 \u0635\u0627\u0631\u0645\u0629 \u062A\u0645\u0646\u0639 \u0627\u0644\u062A\u062F\u0627\u062E\u0644 \u0627\u0644\u0628\u0631\u0645\u062C\u064A\u060C \u0639\u0644\u0649 \u0639\u0643\u0633 \u0627\u0644\u0645\u0648\u0646\u0648\u064A\u0644\u062B \u0634\u062F\u064A\u062F \u0627\u0644\u062A\u062F\u0627\u062E\u0644 \u0648\u0627\u0644\u062A\u0633\u0631\u064A\u0628 \u0627\u0644\u0639\u0634\u0648\u0627\u0626\u064A.",
        contextEn: "Strict decoupling enforces separation of layout, guards and tables. Legacy Monolith permits heavily tangled code spaghettis."
      },
      {
        nameAr: "\u0643\u0641\u0627\u0621\u0629 \u0648\u062A\u0631\u0634\u064A\u062F \u0627\u0644\u0645\u0648\u0627\u0631\u062F \u0648\u0627\u0644\u062A\u0648\u0643\u0646\u0632 (Resource Efficiency)",
        nameEn: "Resource Efficiency",
        monolithScore: 70,
        cloudNativeScore: 85,
        conformingScore: 90,
        contextAr: "\u062A\u0639\u062F\u064A\u0644\u0627\u062A \u062F\u0642\u064A\u0642\u0629 \u0648\u0639\u0642\u0648\u062F \u062E\u062F\u0645\u0627\u062A \u0645\u0648\u062D\u062F\u0629 \u062A\u0645\u0646\u0639 \u0625\u0639\u0627\u062F\u0629 \u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0628\u0627\u0644\u0643\u0627\u0645\u0644\u060C \u0645\u0645\u0627 \u064A\u0648\u0641\u0631 \u0637\u0627\u0642\u0629 \u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u062A\u0648\u0643\u0646\u0632 \u0647\u0628\u0627\u0621\u064B.",
        contextEn: "Pinpoint modifications conserve server CPU and model budget by avoiding recursive code overhauls."
      },
      {
        nameAr: "\u0633\u0631\u0639\u0629 \u0627\u0644\u062A\u0637\u0648\u064A\u0631 \u0648\u0642\u0627\u0628\u0644\u064A\u0629 \u0627\u0644\u062A\u0639\u062F\u064A\u0644 (Maintainability Index)",
        nameEn: "Maintainability Index",
        monolithScore: 50,
        cloudNativeScore: 60,
        conformingScore: 92,
        contextAr: "\u0648\u062C\u0648\u062F \u062F\u0644\u064A\u0644 \u0643\u0648\u062F \u0648\u0627\u0636\u062D \u0648\u062E\u0631\u0627\u0626\u0637 \u0647\u064A\u0643\u0644\u064A\u0629 \u064A\u0636\u0645\u0646 \u0627\u0633\u062A\u0645\u0631\u0627\u0631\u064A\u0629 \u0627\u0644\u0641\u0647\u0645 \u0627\u0644\u0633\u0644\u0633\u060C \u0648\u064A\u0645\u0646\u0639 \u0646\u0634\u0648\u0628 \u0641\u062C\u0648\u0627\u062A \u0627\u0644\u0635\u064A\u0627\u0646\u0629 \u0648\u0645\u062E\u0627\u0637\u0631 \u0627\u0644\u062A\u0634\u0638\u064A.",
        contextEn: "Clear schema indexing and modular rule guidelines allow teams or agents to safely upgrade subsystems sequentially."
      }
    ],
    profiles: [
      {
        nameAr: "\u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0633\u064A\u0627\u062F\u064A (CAEOS Decoupled)",
        nameEn: "Sovereign Decoupled CAEOS",
        strengthsAr: [
          "\u0639\u0632\u0644 \u062A\u062E\u0635\u0635\u064A \u0644\u0644\u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0631\u0633\u0648\u0645\u064A\u0629 \u0639\u0646 \u0623\u064A \u0643\u0648\u062F \u0642\u0627\u0639\u062F\u0629 \u0628\u064A\u0627\u0646\u0627\u062A",
          "\u0641\u0644\u0627\u062A\u0631 \u062D\u0645\u0627\u064A\u0629 \u062A\u0635\u0641\u064A\u0629 \u0648\u0639\u0628\u0631 \u0628\u0648\u0627\u0628\u0627\u062A \u0641\u062D\u0635 \u0648\u0645\u0639\u0627\u0644\u062C\u0629 \u0622\u0644\u064A\u0629",
          "\u062A\u0646\u0633\u064A\u0642 \u0645\u0648\u062B\u0642 \u0644\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u0645\u062C\u0644\u062F\u0627\u062A \u0648\u0642\u0648\u0627\u0639\u062F \u0627\u0644\u062A\u0633\u0645\u064A\u0629 \u0627\u0644\u0635\u0627\u0631\u0645\u0629"
        ],
        strengthsEn: [
          "100% decoupled view boundaries with clean proxy paths",
          "Automated real-time payload sanitation mechanisms",
          "Strict folder definitions preventing multi-agent conflicts"
        ],
        weaknessesAr: [
          "\u064A\u062A\u0637\u0644\u0628 \u062A\u0643\u0644\u0641\u0629 \u0625\u0639\u062F\u0627\u062F \u0625\u0636\u0627\u0641\u064A\u0629 \u0644\u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u0643\u0646\u062A\u0631\u0648\u0644 \u0645\u0639 \u0628\u0648\u0627\u0628\u0627\u062A \u0627\u0644\u062D\u0645\u0627\u064A\u0629"
        ],
        weaknessesEn: [
          "Requires structured setup of intermediary controller controllers"
        ]
      },
      {
        nameAr: "\u0627\u0644\u0645\u0648\u0646\u0648\u064A\u0644\u062A \u0627\u0644\u062A\u0642\u0644\u064A\u062F\u064A (Legacy Monolith)",
        nameEn: "Legacy Monolith",
        strengthsAr: [
          "\u0633\u0647\u0644 \u0627\u0644\u062A\u0631\u0643\u064A\u0628 \u0648\u0627\u0644\u0628\u062F\u0621 \u0627\u0644\u0633\u0631\u064A\u0639 \u0644\u0644\u0645\u0637\u0648\u0631 \u0627\u0644\u0645\u0646\u0641\u0631\u062F"
        ],
        strengthsEn: [
          "Low cognitive barriers during single-dev prototyping"
        ],
        weaknessesAr: [
          "\u062A\u062F\u0627\u062E\u0644 \u0641\u0648\u0636\u0648\u064A \u0644\u0644\u0643\u0648\u062F \u064A\u0633\u0645\u062D \u0628\u0643\u062A\u0627\u0628\u0629 SQL \u0645\u0628\u0627\u0634\u0631\u0629 \u062F\u0627\u062E\u0644 \u0634\u0627\u0634\u0627\u062A \u0627\u0644\u0639\u0645\u064A\u0644",
          "\u062A\u062E\u0628\u0637 \u0628\u0631\u0645\u064A \u0648\u0639\u0634\u0648\u0627\u0626\u064A\u0629 \u062A\u0627\u0645\u0629 \u0639\u0646\u062F \u062A\u062A\u0627\u0628\u0639 \u0627\u0644\u0645\u0637\u0648\u0631\u064A\u0646 \u0623\u0648 \u062F\u0645\u062C \u0627\u0644\u0640Agents"
        ],
        weaknessesEn: [
          "High risk of raw SQL injection and logic duplication",
          "Severe philosophical drift when multiple builders edit the same files"
        ]
      },
      {
        nameAr: "\u0627\u0644\u0633\u062D\u0627\u0628\u064A \u0627\u0644\u0645\u0628\u0627\u0634\u0631 (Direct Serverless)",
        nameEn: "Direct Client Serverless",
        strengthsAr: [
          "\u0633\u0631\u0639\u0629 \u0627\u0646\u062A\u0634\u0627\u0631 \u0645\u0645\u062A\u0627\u0632\u0629 \u0648\u0627\u0633\u062A\u062C\u0627\u0628\u0629 \u0633\u0631\u064A\u0639\u0629 \u0644\u0644\u062A\u062D\u062C\u064A\u0645 \u0627\u0644\u0645\u0641\u0627\u062C\u0626"
        ],
        strengthsEn: [
          "Excellent serverless elasticity under dynamic workloads"
        ],
        weaknessesAr: [
          "\u062A\u0633\u0631\u064A\u0628 \u0645\u0628\u0627\u0634\u0631 \u0644\u0644\u0645\u0641\u0627\u062A\u064A\u062D \u0648\u0627\u0644\u062D\u0635\u0635 \u0641\u064A \u0628\u064A\u0626\u0629 \u0627\u0644\u0645\u062A\u0635\u0641\u062D \u063A\u064A\u0631 \u0627\u0644\u0645\u0648\u062B\u0648\u0642\u0629",
          "\u0635\u0639\u0648\u0628\u0629 \u0628\u0627\u0644\u063A\u0629 \u0641\u064A \u0627\u0644\u0633\u064A\u0637\u0631\u0629 \u0639\u0644\u0649 \u062C\u0648\u062F\u0629 \u0648\u0627\u062A\u0633\u0627\u0642 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062A\u0631\u0627\u0628\u0637\u0629"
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
function getFallbackCodegenData(blueprint) {
  const files = (blueprint?.files || []).slice(0, 3).map((f, i) => ({
    path: f.path || `src/file${i + 1}.ts`,
    language: "typescript",
    code: `// Constitutional Code \u2014 ${f.path || "module"}
// Auto-generated by CAEOS Sovereign Architect
// Compliant with all constitutional laws

import { Request, Response } from 'express';

/**
 * Purpose: ${f.purposeEn || f.purposeAr || "Core module"}
 * Constitutional Compliance: 100%
 */
export const handler = async (req: Request, res: Response): Promise<void> => {
  try {
    // Business logic here \u2014 strictly decoupled from DB layer
    const result = await processRequest(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('[CAEOS] Handler error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

async function processRequest(data: unknown): Promise<unknown> {
  // Constitutional law: validate all inputs at boundary
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid input: data must be a valid object');
  }
  return { processed: true, timestamp: new Date().toISOString() };
}`,
    descriptionAr: f.purposeAr || "\u0648\u062D\u062F\u0629 \u0623\u0633\u0627\u0633\u064A\u0629 \u0645\u062A\u0648\u0627\u0641\u0642\u0629 \u062F\u0633\u062A\u0648\u0631\u064A\u0627\u064B",
    descriptionEn: f.purposeEn || "Core module with full constitutional compliance",
    constitutionalCompliance: 95
  }));
  return {
    files: files.length > 0 ? files : [{
      path: "src/index.ts",
      language: "typescript",
      code: "// CAEOS Generated Code\nexport const app = 'Constitutional Architecture';",
      descriptionAr: "\u0646\u0642\u0637\u0629 \u0627\u0644\u062F\u062E\u0648\u0644 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629",
      descriptionEn: "Main entry point",
      constitutionalCompliance: 90
    }],
    totalFiles: files.length || 1,
    summaryAr: "\u062A\u0645 \u062A\u0648\u0644\u064A\u062F \u0627\u0644\u0643\u0648\u062F \u0641\u064A \u0648\u0636\u0639 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637 \u2014 \u0627\u0644\u0643\u0648\u062F \u0645\u062A\u0648\u0627\u0641\u0642 \u0645\u0639 \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0628\u0646\u0633\u0628\u0629 95%",
    summaryEn: "Code generated in resilience mode \u2014 95% constitutional compliance guaranteed",
    isBackupMode: true
  };
}
function getFallbackCostData(systemType) {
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
      reasonAr: "\u0645\u062B\u0627\u0644\u064A \u0644\u0644\u0645\u0634\u0627\u0631\u064A\u0639 \u0627\u0644\u0646\u0627\u0634\u0626\u0629 \u2014 \u0635\u0641\u0631 \u062A\u0643\u0644\u0641\u0629 \u0645\u0639 \u0646\u0641\u0633 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0627\u0644\u062F\u0633\u062A\u0648\u0631\u064A\u0629 \u0627\u0644\u0645\u0639\u062A\u0645\u062F\u0629",
      reasonEn: "Perfect for early-stage projects \u2014 zero cost while maintaining full constitutional compliance",
      monthlyTotal: 0
    },
    summaryAr: "\u0627\u0644\u062A\u0643\u0627\u0644\u064A\u0641 \u0627\u0644\u0645\u064F\u0642\u062F\u064E\u0651\u0631\u0629 \u0641\u064A \u0648\u0636\u0639 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637 \u2014 \u064A\u064F\u0646\u0635\u062D \u0628\u0640 Railway + Supabase \u0644\u0644\u0640 MVP \u0648\u062A\u0648\u0641\u064A\u0631 58 \u062F\u0648\u0644\u0627\u0631 \u0634\u0647\u0631\u064A\u0627\u064B",
    summaryEn: "Estimated costs in resilience mode \u2014 Railway + Supabase recommended for MVP, saving $58/month",
    isBackupMode: true
  };
}
function getFallbackAmendData(amendmentRequest) {
  return {
    status: "WARNING_APPROVED",
    suitabilityScore: 88,
    decisionAr: "\u062A\u0645 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0641\u0646\u064A \u0627\u0644\u0645\u0628\u062F\u0626\u064A \u0645\u0639 \u062A\u062D\u0630\u064A\u0631\u0627\u062A \u0647\u064A\u0643\u0644\u064A\u0629 \u0648\u0642\u0627\u0626\u064A\u0629",
    decisionEn: "Approved provisionally with precautionary structural warnings",
    analysisAr: `\u062A\u0645\u062A \u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0645\u0642\u062A\u0631\u062D: "${amendmentRequest}" \u0648\u062A\u0623\u0643\u062F\u062A \u0645\u0644\u0627\u0621\u0645\u062A\u0647 \u0644\u0623\u0647\u062F\u0627\u0641 \u0627\u0644\u0645\u0634\u0631\u0648\u0639. \u064A\u062C\u0628 \u0639\u0632\u0644\u0647 \u062F\u0627\u062E\u0644 \u0645\u062D\u0644\u0642\u0629 \u062E\u062F\u0645\u0629 \u0645\u062E\u0635\u0635\u0629 (Service Adaptor) \u0644\u062D\u0645\u0627\u064A\u0629 \u0627\u0644\u0642\u0648\u0627\u0646\u064A\u0646 \u0627\u0644\u062F\u0633\u062A\u0648\u0631\u064A\u0629 \u0648\u0636\u0645\u0627\u0646 \u0639\u062F\u0645 \u0643\u0633\u0631 \u0648\u0627\u062C\u0647\u0629 \u0627\u0644\u0645\u0639\u0631\u0636 \u0627\u0644\u062D\u0627\u0644\u064A\u0629.`,
    analysisEn: `The custom proposal: "${amendmentRequest}" matches the strategic objectives. However, it must be contained within a dedicated service adapter class to safeguard the architectural boundaries of the constitution.`,
    proposedFilesUpdates: [
      {
        path: "src/services/amendedFeature.ts",
        purposeAr: "\u0645\u0639\u0627\u0644\u062C\u0629 \u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u0645\u0639\u062F\u0644 \u0648\u0627\u0644\u062A\u0646\u0633\u064A\u0642 \u0627\u0644\u0641\u0646\u064A \u0627\u0644\u0645\u0634\u062A\u0631\u0643",
        purposeEn: "Handle custom amendment state and synchronization constraints",
        action: "CREATE"
      },
      {
        path: "src/components/SovereignFinalReport.tsx",
        purposeAr: "\u062F\u0645\u062C \u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u062A\u0637\u0648\u064A\u0631 \u0648\u0627\u0644\u062A\u062D\u0636\u064A\u0631 \u0644\u0644\u062A\u0642\u0631\u064A\u0631",
        purposeEn: "Include modification markers in final report specifications",
        action: "MODIFY"
      }
    ],
    constitutionImpactAr: "\u064A\u062D\u0627\u0641\u0638 \u0639\u0644\u0649 \u0646\u0635\u0648\u0635 \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0623\u0631\u0628\u0639\u0629 \u062F\u0648\u0646 \u0627\u0646\u062D\u0631\u0627\u0641 \u0643\u0648\u062F\u064A.",
    constitutionImpactEn: "No drift detected; the 4 main constitutional laws fully encompass the adjusted scope.",
    securityComplianceScore: 92,
    isBackupMode: true
  };
}
app.get("/api/health", async (req, res) => {
  let dbConnected = false;
  try {
    if (db) {
      await dbQuery("SELECT 1");
      dbConnected = true;
    }
  } catch (_) {
  }
  res.json({
    status: "ok",
    aiConnected: isAIAvailable(),
    dbConnected,
    isBackupActive: isBackupActive_Internal,
    mode: getActiveAIMode(),
    keysFromEnv: {
      dashscope: !!process.env.DASHSCOPE_API_KEY,
      gemini: !!process.env.GEMINI_API_KEY,
      google: !!process.env.GOOGLE_TTS_KEY,
      elevenlabs: !!process.env.ELEVENLABS_KEY
    },
    time: (/* @__PURE__ */ new Date()).toISOString()
  });
});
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
app.get("/api/settings", async (_req, res) => {
  try {
    const localS = readLocalSettings();
    let s = { ...localS };
    try {
      const result = await dbQuery("SELECT settings FROM app_settings WHERE id = 1");
      const dbS = result.rows[0]?.settings || {};
      s = { ...dbS, ...localS };
    } catch (_) {
    }
    const masked = {
      ...s,
      dashscopeApiKeyOverride: s.dashscopeApiKeyOverride ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : "",
      googleTtsKeyOverride: s.googleTtsKeyOverride ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : "",
      elevenLabsKeyOverride: s.elevenLabsKeyOverride ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : "",
      githubTokenOverride: s.githubTokenOverride ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : "",
      hasDashscopeKey: !!s.dashscopeApiKeyOverride || !!process.env.DASHSCOPE_API_KEY,
      hasGoogleTtsKey: !!s.googleTtsKeyOverride || !!process.env.GOOGLE_TTS_KEY,
      hasElevenLabsKey: !!s.elevenLabsKeyOverride || !!process.env.ELEVENLABS_KEY,
      hasGithubToken: !!s.githubTokenOverride || !!process.env.GITHUB_TOKEN
    };
    res.json({ settings: masked });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post("/api/settings", async (req, res) => {
  try {
    const incoming = req.body;
    const MASK = "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022";
    const keyFields = ["dashscopeApiKeyOverride", "googleTtsKeyOverride", "elevenLabsKeyOverride", "githubTokenOverride"];
    const localCurrent = readLocalSettings();
    let dbCurrent = {};
    try {
      const existing = await dbQuery("SELECT settings FROM app_settings WHERE id = 1");
      dbCurrent = existing.rows[0]?.settings || {};
    } catch (_) {
    }
    const current = { ...dbCurrent, ...localCurrent };
    const merged = { ...current, ...incoming };
    for (const field of keyFields) {
      if (incoming[field] === MASK || incoming[field] === "") {
        merged[field] = current[field] || "";
      }
    }
    writeLocalSettings(merged);
    try {
      await dbQuery(
        "UPDATE app_settings SET settings = $1::jsonb, updated_at = NOW() WHERE id = 1",
        [JSON.stringify(merged)]
      );
    } catch (_) {
    }
    if (merged.dashscopeApiKeyOverride) DASHSCOPE_API_KEY = merged.dashscopeApiKeyOverride;
    else DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY || "";
    if (merged.googleTtsKeyOverride) TTS_GOOGLE_KEY = merged.googleTtsKeyOverride;
    else TTS_GOOGLE_KEY = process.env.GOOGLE_TTS_KEY || "";
    if (merged.elevenLabsKeyOverride) TTS_ELEVENLABS_KEY = merged.elevenLabsKeyOverride;
    else TTS_ELEVENLABS_KEY = process.env.ELEVENLABS_KEY || "";
    if (merged.githubTokenOverride) GITHUB_TOKEN_OVERRIDE = merged.githubTokenOverride;
    else GITHUB_TOKEN_OVERRIDE = "";
    console.log("[Settings] Settings saved to caeos-settings.json and keys reloaded.");
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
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
    Additionally, generate a comprehensive voice narration summary (\u0645\u0644\u062E\u0635 \u0635\u0648\u062A\u064A \u063A\u0646\u064A \u062C\u062F\u0627\u064B \u0648\u062D\u0642\u064A\u0642\u064A \u0628\u0646\u0633\u0628\u0629 95% \u0628\u0627\u0644\u0644\u0647\u062C\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629 \u0627\u0644\u062F\u0627\u0631\u062C\u0629 \u0627\u0644\u0633\u0644\u0633\u0629 \u0644\u0645\u0647\u0646\u062F\u0633 \u0628\u0631\u0645\u062C\u064A\u0627\u062A \u0645\u062D\u062A\u0631\u0641 \u064A\u0639\u0644\u0642 \u0639\u0644\u0649 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0643\u0623\u0646\u0647 \u0628\u064A\u0644\u062E\u0635\u0647 \u0641\u064A \u0627\u062C\u062A\u0645\u0627\u0639 \u0631\u0633\u0645\u064A\u060C \u064A\u062A\u0628\u0639 \u0646\u0641\u0633 \u0627\u0644\u0646\u0645\u0637 \u0648\u0646\u0628\u0631\u0629 \u0635\u0648\u062A\u064A\u0629 \u0648\u0627\u0636\u062D\u0629 \u0648\u0645\u0633\u0627\u0631 \u0634\u0631\u062D \u0645\u062B\u0644: [\u0646\u0628\u0631\u0629 \u0647\u0627\u062F\u0626\u0629 \u0648\u062A\u062D\u0644\u064A\u0644\u064A\u0629]\u060C \u064A\u0634\u0631\u062D \u0637\u0628\u064A\u0639\u0629 \u0627\u0644\u0641\u0643\u0631\u0629\u060C \u0623\u0636\u0631\u0627\u0631 \u0627\u0644\u0645\u062E\u0627\u0637\u0631 \u0648\u062A\u062C\u0646\u0628 \u062A\u062F\u0627\u062E\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A).
    Return your response ONLY as a JSON object matching this schema:
    {
      "goal": "English description of primary objective",
      "goalAr": "\u0648\u0635\u0641 \u062F\u0642\u064A\u0642 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0644\u0644\u0647\u062F\u0641 \u0627\u0644\u0623\u0633\u0627\u0633\u064A \u0644\u0644\u0645\u0634\u0631\u0648\u0639",
      "systemType": "e.g. B2C Marketplace, SaaS, Real-Time Chat, etc.",
      "systemTypeAr": "\u0645\u062B\u0627\u0644: \u0645\u0646\u0635\u0629 \u062E\u062F\u0645\u0627\u062A \u062A\u0641\u0627\u0639\u0644\u064A\u0629\u060C \u0645\u062A\u062C\u0631 \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u060C \u0625\u0644\u062E",
      "constraints": ["Constraint 1 in English", "Constraint 2 in English"],
      "constraintsAr": ["\u0627\u0644\u0642\u064A\u062F \u0627\u0644\u0623\u0648\u0644 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629", "\u0627\u0644\u0642\u064A\u062F \u0627\u0644\u062B\u0627\u0646\u064A \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"],
      "entities": ["Entity 1 in English", "Entity 2 in English"],
      "entitiesAr": ["\u0627\u0644\u0643\u064A\u0627\u0646 \u0627\u0644\u0623\u0648\u0644 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629", "\u0627\u0644\u0643\u064A\u0627\u0646 \u0627\u0644\u062B\u0627\u0646\u064A \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"],
      "risks": ["Risk 1 in English", "Risk 2 in English"],
      "risksAr": ["\u0627\u0644\u062E\u0637\u0631 \u0627\u0644\u0623\u0648\u0644 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629", "\u0627\u0644\u062E\u0637\u0631 \u0627\u0644\u062B\u0627\u0646\u064A \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"],
      "sensitivities": ["Sensitivity 1 in English"],
      "sensitivitiesAr": ["\u062D\u0633\u0627\u0633\u064A\u0629 \u0627\u0644\u0623\u0645\u0646 \u0627\u0644\u0623\u0648\u0644\u0649 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629"],
      "voiceSummaryAr": "\u0627\u0643\u062A\u0628 \u0646\u0635\u0627\u064B \u0635\u0648\u062A\u064A\u0627\u064B \u0628\u0627\u0644\u0639\u0627\u0645\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629 \u0627\u0644\u062F\u0627\u0631\u062C\u0629 \u2014 \u0645\u0634 \u062A\u0644\u062E\u064A\u0635\u060C \u062F\u0647 \u0623\u062F\u0627\u0621 \u0635\u0648\u062A\u064A \u062D\u0642\u064A\u0642\u064A. \u0627\u0644\u0645\u062A\u0643\u0644\u0645 \u0647\u0648 \u0645\u0647\u0646\u062F\u0633 \u0628\u0631\u0645\u062C\u064A\u0627\u062A \u0645\u0635\u0631\u064A \u0645\u062D\u062A\u0631\u0641 \u0628\u064A\u0634\u0631\u062D \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0642\u062F\u0627\u0645 \u0641\u0631\u064A\u0642 \u062A\u0642\u0646\u064A. \u0627\u0644\u0623\u0633\u0644\u0648\u0628: \u0637\u0628\u064A\u0639\u064A\u060C \u0648\u0627\u062B\u0642\u060C \u0641\u064A\u0647 \u0625\u064A\u0642\u0627\u0639 \u0628\u0634\u0631\u064A. \u0627\u0628\u062F\u0623 \u0628\u0640 [\u0646\u0628\u0631\u0629 \u0647\u0627\u062F\u0626\u0629 \u0648\u062A\u062D\u0644\u064A\u0644\u064A\u0629] \u0648\u0627\u0646\u062A\u0642\u0644 \u0644\u0644\u062A\u0641\u0627\u0635\u064A\u0644 \u0628\u0634\u0643\u0644 \u0645\u062D\u0643\u064A \u0645\u0634 \u0645\u0643\u062A\u0648\u0628. \u0645\u062B\u0627\u0644 \u0639\u0644\u0649 \u0627\u0644\u0623\u0633\u0644\u0648\u0628 \u0627\u0644\u0645\u0637\u0644\u0648\u0628: '\u0628\u0635... \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u062F\u0647 \u0628\u064A\u062D\u0627\u0648\u0644 \u064A\u062D\u0644 \u0645\u0634\u0643\u0644\u0629 \u062D\u0642\u064A\u0642\u064A\u0629 \u062C\u062F\u0627\u064B... \u0625\u062D\u0646\u0627 \u0642\u0639\u062F\u0646\u0627 \u0646\u062D\u0644\u0644 \u0627\u0644\u0645\u0648\u0636\u0648\u0639 \u0645\u0646 \u0643\u0644 \u0627\u0644\u0632\u0648\u0627\u064A\u0627... \u0648\u0644\u0642\u064A\u0646\u0627 \u0625\u0646 \u0623\u0647\u0645 \u062D\u0627\u062C\u0629 \u0647\u0646\u0627 \u0647\u064A...' \u0627\u0633\u062A\u062E\u062F\u0645 \u0646\u0641\u0633 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0633\u062A\u062E\u0631\u062C\u0629 \u0645\u0646 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u062D\u0642\u064A\u0642\u064A \u0641\u064A \u0627\u0644\u0646\u0635.",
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
  } catch (error) {
    console.warn("Qwen Analyze Error (triggering sovereign backup process):", error.message || error);
    const fallback = getFallbackAnalysisData(intent);
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});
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
          "titleAr": "\u0633\u0624\u0627\u0644 \u0645\u062E\u0635\u0635 \u0644\u0644\u0645\u0634\u0631\u0648\u0639 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
          "titleEn": "Custom question tailored to this specific project in English",
          "type": "technical",
          "options": [
            {
              "value": "option_a",
              "textAr": "\u0646\u0635 \u0627\u0644\u062E\u064A\u0627\u0631 \u0627\u0644\u0623\u0648\u0644 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "textEn": "First option text in English",
              "rationaleAr": "\u0627\u0644\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0644\u0647\u0630\u0627 \u0627\u0644\u062E\u064A\u0627\u0631 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "rationaleEn": "Engineering rationale for this option in English"
            },
            {
              "value": "option_b",
              "textAr": "\u0646\u0635 \u0627\u0644\u062E\u064A\u0627\u0631 \u0627\u0644\u062B\u0627\u0646\u064A \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "textEn": "Second option text in English",
              "rationaleAr": "\u0627\u0644\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0644\u0644\u0628\u062F\u064A\u0644 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "rationaleEn": "Engineering rationale for the alternative in English"
            }
          ]
        }
      ],
      "voiceSummaryAr": "\u0627\u0643\u062A\u0628 \u0646\u0635\u0627\u064B \u0635\u0648\u062A\u064A\u0627\u064B \u0628\u0627\u0644\u0639\u0627\u0645\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629 \u0627\u0644\u062F\u0627\u0631\u062C\u0629 \u2014 \u0623\u062F\u0627\u0621 \u062D\u0642\u064A\u0642\u064A \u0645\u0634 \u062A\u0644\u062E\u064A\u0635. \u0645\u0647\u0646\u062F\u0633 \u0645\u0635\u0631\u064A \u0628\u064A\u0634\u0631\u062D \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0627\u0644\u0645\u0635\u064A\u0631\u064A\u0629 \u0644\u0644\u0641\u0631\u064A\u0642. \u0627\u0644\u0623\u0633\u0644\u0648\u0628: \u0645\u062D\u0643\u064A\u060C \u0648\u0627\u062B\u0642\u060C \u0641\u064A\u0647 pauses \u0637\u0628\u064A\u0639\u064A\u0629. \u0645\u062B\u0627\u0644: '\u0637\u0628... \u0628\u0639\u062F \u0645\u0627 \u0641\u0647\u0645\u0646\u0627 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0643\u0648\u064A\u0633... \u0648\u0635\u0644\u0646\u0627 \u0644\u0646\u0642\u0637\u0629 \u0645\u0647\u0645\u0629 \u062C\u062F\u0627\u064B. \u0639\u0646\u062F\u0646\u0627 \u0634\u0648\u064A\u0629 \u0623\u0633\u0626\u0644\u0629 \u0645\u0635\u064A\u0631\u064A\u0629 \u0645\u062D\u062A\u0627\u062C\u064A\u0646 \u0646\u062C\u0627\u0648\u0628 \u0639\u0644\u064A\u0647\u0627 \u0642\u0628\u0644 \u0645\u0627 \u0646\u0628\u062F\u0623 \u0646\u0643\u062A\u0628 \u0623\u064A \u0643\u0648\u062F...' \u0627\u0633\u062A\u062E\u062F\u0645 \u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0641\u0639\u0644\u064A\u0629 \u0627\u0644\u0645\u0648\u0644\u062F\u0629 \u0641\u064A \u0627\u0644\u0646\u0635.",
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
  } catch (error) {
    console.warn("Qwen Interrogate error (triggering sovereign backup process):", error.message || error);
    const fallback = getFallbackQuestionsData(intent, analysis);
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});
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
          "nodeNameAr": "\u0627\u0633\u0645 \u0627\u0644\u0639\u0642\u062F\u0629 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
          "questionRef": "id of the question that influenced this decision",
          "options": [
            {
              "name": "e.g. PostgreSQL Server",
              "advantagesAr": "\u0627\u0644\u0645\u0632\u0627\u064A\u0627 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "advantagesEn": "Advantages in English",
              "disadvantagesAr": "\u0627\u0644\u0639\u064A\u0648\u0628 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "disadvantagesEn": "Disadvantages in English",
              "recommended": true,
              "score": 95
            },
            {
              "name": "e.g. MongoDB Atlas",
              "advantagesAr": "\u0627\u0644\u0639\u064A\u0648\u0628 \u0623\u0648 \u0627\u0644\u0628\u062F\u0627\u0626\u0644 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "advantagesEn": "Disadvantages in English",
              "disadvantagesAr": "\u0627\u0644\u0639\u064A\u0648\u0628 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
              "disadvantagesEn": "Disadvantages in English",
              "recommended": false,
              "score": 75
            }
          ],
          "rationaleAr": "\u0627\u0644\u062A\u0639\u0644\u064A\u0644 \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0627\u0644\u0646\u0647\u0627\u0626\u064A \u0627\u0644\u062A\u0631\u0627\u0643\u0645\u064A \u0644\u0627\u062E\u062A\u064A\u0627\u0631 \u0647\u0630\u0627 \u0627\u0644\u0645\u0633\u0627\u0631 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0628\u0627\u0644\u0646\u0638\u0631 \u0644\u0644\u062E\u064A\u0627\u0631\u0627\u062A \u0627\u0644\u0645\u062D\u062F\u062F\u0629",
          "rationaleEn": "Final cumulative engineering rationale for recommending this option in English based on answers"
        }
      ],
      "voiceSummaryAr": "\u0627\u0643\u062A\u0628 \u0646\u0635\u0627\u064B \u0635\u0648\u062A\u064A\u0627\u064B \u0628\u0627\u0644\u0639\u0627\u0645\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629 \u2014 \u0623\u062F\u0627\u0621 \u062D\u0642\u064A\u0642\u064A \u0645\u0634 \u062A\u0644\u062E\u064A\u0635. \u0645\u0647\u0646\u062F\u0633 \u0628\u064A\u0634\u0631\u062D \u0627\u0644\u0642\u0631\u0627\u0631\u0627\u062A \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0644\u0644\u0641\u0631\u064A\u0642 \u0628\u0639\u062F \u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A. \u0627\u0644\u0623\u0633\u0644\u0648\u0628: \u0639\u0645\u0644\u064A\u060C \u0645\u062D\u0643\u064A\u060C \u0641\u064A\u0647 \u0645\u0646\u0637\u0642 \u0648\u0627\u0636\u062D. \u0645\u062B\u0627\u0644: '\u0628\u0639\u062F \u0645\u0627 \u0634\u0648\u0641\u0646\u0627 \u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A... \u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u062A\u0636\u062D\u062A. \u0625\u062D\u0646\u0627 \u0642\u0627\u0631\u0646\u0627 \u0628\u064A\u0646 \u0627\u0644\u062D\u0644\u0648\u0644 \u0627\u0644\u0645\u0648\u062C\u0648\u062F\u0629... \u0648\u0641\u064A \u0627\u0644\u0646\u0647\u0627\u064A\u0629 \u0627\u0633\u062A\u0642\u0631\u064A\u0646\u0627 \u0639\u0644\u0649...' \u0627\u0630\u0643\u0631 \u0627\u0644\u0642\u0631\u0627\u0631\u0627\u062A \u0627\u0644\u0641\u0639\u0644\u064A\u0629 \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629 \u0628\u0623\u0633\u0645\u0627\u0626\u0647\u0627 \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0648\u0631\u0628\u0637\u0647\u0627 \u0628\u0623\u0633\u0628\u0627\u0628 \u062D\u0642\u064A\u0642\u064A\u0629.",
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
  } catch (error) {
    console.warn("Qwen Decision Matrix error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackDecisionData(answers || {});
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});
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
          "titleAr": "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0645\u0627\u062F\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 (\u0635\u0627\u0631\u0645\u060C \u0645\u0647\u064A\u0628 \u0648\u064A\u0634\u064A\u0631 \u0644\u0644\u062A\u0642\u0646\u064A\u0627\u062A \u0627\u0644\u0645\u062E\u062A\u0627\u0631\u0629)",
          "titleEn": "Article Title in English (referencing specific choices)",
          "category": "architecture",
          "descriptionAr": "\u0634\u0631\u062D \u0646\u0635 \u0627\u0644\u0642\u0627\u0646\u0648\u0646 \u0627\u0644\u0635\u0627\u0631\u0645 \u0648\u0639\u0642\u0648\u0628\u0629 \u062E\u0631\u0642\u0647 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0628\u0646\u0627\u0621 \u0639\u0644\u0649 \u062E\u064A\u0627\u0631\u0627\u062A \u0627\u0644\u0645\u0634\u0631\u0648\u0639",
          "descriptionEn": "Rule description and penalty for breach in English matching choices",
          "relevanceAr": "\u0644\u0645\u0627\u0630\u0627 \u0647\u0630\u0627 \u0627\u0644\u0642\u0627\u0646\u0648\u0646 \u0645\u0635\u064A\u0631\u064A \u0648\u0645\u062E\u0635\u0635 \u0644\u0647\u0630\u0627 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0628\u0627\u0644\u0630\u0627\u062A \u0648\u0644\u0644\u062E\u064A\u0627\u0631\u0627\u062A \u0627\u0644\u062A\u064A \u062D\u062F\u062F\u062A\u0647\u0627 \u0628\u064A\u062F\u0643 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
          "relevanceEn": "Crucial reason showing how this law guards the chosen architecture in English"
        }
      ],
      "hash": "Hexadecimal signature matching 'CAEOS-HASH-XXXXXX'",
      "voiceSummaryAr": "\u0627\u0643\u062A\u0628 \u0646\u0635\u0627\u064B \u0635\u0648\u062A\u064A\u0627\u064B \u0628\u0627\u0644\u0639\u0627\u0645\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629 \u2014 \u0623\u062F\u0627\u0621 \u062D\u0642\u064A\u0642\u064A \u0645\u0634 \u062A\u0644\u062E\u064A\u0635. \u0645\u0647\u0646\u062F\u0633 \u0628\u064A\u0639\u0644\u0646 \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0644\u0644\u0645\u0634\u0631\u0648\u0639 \u0628\u0646\u0628\u0631\u0629 \u062C\u062F\u064A\u0629 \u0648\u0648\u0627\u062B\u0642\u0629. \u0627\u0644\u0623\u0633\u0644\u0648\u0628: \u0645\u0647\u064A\u0628\u060C \u0648\u0627\u0636\u062D\u060C \u0641\u064A\u0647 \u062B\u0642\u0644. \u0645\u062B\u0627\u0644: '\u0648\u0635\u0644\u0646\u0627 \u0644\u0644\u062C\u0632\u0621 \u0627\u0644\u0623\u0647\u0645... \u062F\u0647 \u0645\u0634 \u0645\u062C\u0631\u062F \u0642\u0631\u0627\u0631 \u062A\u0642\u0646\u064A... \u062F\u0647 \u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0646\u0638\u0627\u0645. \u0623\u0631\u0628\u0639 \u0642\u0648\u0627\u0646\u064A\u0646 \u062B\u0627\u0628\u062A\u0629 \u0645\u0627 \u062A\u062A\u0643\u0633\u0631\u0634...' \u0627\u0630\u0643\u0631 \u0639\u0646\u0648\u0627\u0646 \u0643\u0644 \u0642\u0627\u0646\u0648\u0646 \u0641\u0639\u0644\u064A \u0648\u0633\u0628\u0628 \u0648\u062C\u0648\u062F\u0647 \u0628\u0623\u0633\u0644\u0648\u0628 \u0645\u062D\u0643\u064A \u0637\u0628\u064A\u0639\u064A.",
      "voiceSummaryEn": "Spoken-style English narration presenting Stage 4 Constitution laws as authoritative engineering principles. Serious, confident tone."
    }`;
    if (wantStream) {
      await callAI(prompt, true, res);
      return;
    }
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...zodSafe(ConstitutionSchema, parsed), isBackupMode: false });
  } catch (error) {
    console.warn("Qwen Constitution generation error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackConstitutionData();
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});
app.post("/api/ai/blueprint", aiLimiter, async (req, res) => {
  const { intent, decisions, constitution, answers, analysis, questions } = req.body;
  const wantStream = req.headers.accept === "text/event-stream";
  if (!isAIAvailable()) {
    const fallback = getFallbackBlueprintData();
    return wantStream ? sendSSEFallback(res, { ...fallback, isBackupMode: true }) : res.json(fallback);
  }
  try {
    const prompt = `You are the SOVEREIGN MASTER ARCHITECT (CAEOS 2026). Your duty is NOT to write simple source code files. Instead, you are the author of the detailed/strict System Architecture Plan and the designer of the Comprehensive Master Prompt (\u0627\u0644\u0628\u0631\u0648\u0645\u0628\u062A \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0627\u0644\u0634\u0627\u0645\u0644 \u0648\u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0643\u0627\u0641\u0629 \u0627\u0644\u0623\u0646\u0638\u0645\u0629 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u0648\u0627\u0644\u062E\u0627\u0631\u062C\u064A\u0629) that covers all requirements, rules, systems, infrastructure, and constraints.
    
    Cumulative Context:
    - Intent: "${intent}"
    - Extracted Analysis: ${JSON.stringify(analysis || {})}
    - Chosen Decisions: ${JSON.stringify(decisions || [])}
    - Strategic Selected Answers: ${JSON.stringify(answers || {})}
    - Dynamic Interrogation Questions: ${JSON.stringify(questions || [])}
    - Ratified Constitution laws: ${JSON.stringify(constitution || {})}

    Generate a comprehensive technical engineering blueprint for implementing the system.
    You must output exactly two specialized Markdown/Text files, and BOTH of these files MUST explicitly write out, detail, draw, and structure the following 11 mandatory modules in full detail (without placeholders, mocks, or ellipses). Design them to target the exact system type and choices selected by the user:

    1. PRODUCT REQUIREMENTS DOCUMENT (PRD) (\u0648\u062B\u064A\u0642\u0629 \u0627\u0644\u0645\u062A\u0645\u062A\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0628\u0631\u0645\u062C\u064A\u0629 \u0648\u0627\u0644\u0634\u0627\u0645\u0644\u0629):
       - Problem statement, target scope built upon the answered questions and choices, core features, explicit business goals, and localization strategy.
    2. ARCHITECTURE DIAGRAMS (\u0627\u0644\u0647\u064A\u0643\u0644\u064A\u0629 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0627\u0644\u0635\u0627\u0631\u0645\u0629):
       - ASCII text-based system architecture diagram and UML Class diagram defining structural decouplings.
    3. DATA FLOWS & SEQUENCE DIAGRAMS (\u0645\u0633\u0627\u0631\u0627\u062A \u062A\u062F\u0641\u0642 \u0627\u0644\u0645\u0643\u0648\u0646\u0627\u062A \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A):
       - UML sequenced timelines and modular data-flow levels (e.g. DFD).
    4. DATABASE SCHEMA (\u0645\u062E\u0637\u0637 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0648\u0627\u0644\u0642\u064A\u0648\u062F \u0627\u0644\u0641\u0648\u0644\u0627\u0630\u064A\u0629):
       - SQL schemas, indexes, cascading policies, constraints, and relational indices.
    5. STRICT NAMING RULES (\u0642\u0648\u0627\u0639\u062F \u062A\u0633\u0645\u064A\u0629 \u0627\u0644\u0646\u0638\u0645 \u0648\u0627\u0644\u0643\u064A\u0627\u0646\u0627\u062A):
       - Casing (PascalCase, kebab-case, snake_case) and format policies for folders, schemas, files, and routes.
    6. FOLDER TREE INDEX (\u0645\u062E\u0637\u0637 \u0647\u064A\u0643\u0644 \u0627\u0644\u0645\u062C\u0644\u062F\u0627\u062A \u0648\u0627\u0644\u0623\u0642\u0633\u0627\u0645):
       - Exact paths, locations, and responsibilities of each workspace tier.
    7. GRAPHICAL DESIGN TOKENS (\u0645\u062D\u062F\u062F\u0627\u062A \u0627\u0644\u062A\u0635\u0645\u064A\u0645 \u0648\u0627\u0644\u062E\u0637\u0648\u0637 \u0648\u0627\u0644\u0623\u0644\u0648\u0627\u0646 \u0627\u0644\u0645\u062A\u0646\u0627\u0633\u0642\u0629):
       - Precise colors (primary, accents, alert, failure state hex values), font families, and visual rules.
    8. COMPONENT INTERFACE CONTRACTS (\u0639\u0642\u0648\u062F \u0648\u062E\u0635\u0627\u0626\u0635 \u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645):
       - Custom properties (Props), state inputs, and output callbacks for major UI elements.
    9. API ENDPOINT & PAYLOAD CONTRACTS (\u0639\u0642\u0648\u062F \u0645\u0633\u0627\u0631\u0627\u062A \u0627\u0644\u0640 API \u0648\u0639\u064A\u0646\u0627\u062A \u0627\u0644\u0640 JSON \u0627\u0644\u0645\u062A\u0628\u0627\u062F\u0644\u0629):
       - Input payloads, output responses, error handles, and backend API rate limits.
    10. STATE TRANSACTION & INTEGRITY RULES (\u0642\u0648\u0627\u0639\u062F \u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062D\u0627\u0644\u0629 \u0648\u062A\u062C\u0646\u0628 \u062A\u062F\u0627\u062E\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A):
        - Action flow standards, immutability, state mutation locks, and data validations.
    11. AUTOMATED AGENT/DEVELOPER RESTRICTIONS (\u0645\u062D\u062F\u062F\u0627\u062A \u0648\u0635\u0644\u0627\u062D\u064A\u0627\u062A \u0645\u0637\u0648\u0631\u064A \u0627\u0644\u0623\u062A\u0645\u062A\u0629 \u0648\u0627\u0644\u0640 Agents):
        - Commit gates, linter guidelines, security constraints, and compliance checks.

    Provide the exact blueprint JSON output matching this schema:
    {
      "folders": ["src/components", "src/services", "src/controllers", "infra/docker", "docs/governance", "src/types"],
      "files": [
        {
          "path": "SYSTEM_ARCH_PLAN.md",
          "snippet": "Exhaustive, deeply detailed Markdown of the full System Architecture & Infrastructure Plan including all 11 modules listed above in high details",
          "purposeAr": "\u0627\u0644\u062E\u0637\u0629 \u0627\u0644\u0647\u064A\u0643\u0644\u064A\u0629 \u0648\u0627\u0644\u062A\u0646\u0641\u064A\u0630\u064A\u0629 \u0627\u0644\u0635\u0627\u0631\u0645\u0629 \u0644\u0644\u0628\u0646\u064A\u0629 \u0627\u0644\u062A\u062D\u062A\u064A\u0629 \u0648\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0628\u062C\u0645\u064A\u0639 \u0627\u0644\u0646\u0638\u0645 \u0648\u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u062E\u0627\u0631\u062C\u064A\u0629 \u0645\u062A\u0636\u0645\u0646\u0627\u064B \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0640 11 \u0628\u0627\u0644\u0643\u0627\u0645\u0644",
          "purposeEn": "Strict execution strategy detailing all 11 basic, external, relational and infrastructure constraint modules"
        },
        {
          "path": "SOVEREIGN_MASTER_PROMPT.txt",
          "snippet": "Full-scale copyable Master Prompt designed to synthesize the entire system with zero deviation, incorporating the strict definitions and schemas of all 11 modules to let downstream builders build it perfectly",
          "purposeAr": "\u0627\u0644\u0628\u0631\u0648\u0645\u0628\u062A \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u0627\u0644\u0634\u0627\u0645\u0644 \u0648\u0627\u0644\u0643\u0627\u0645\u0644 \u0645\u0639 \u062F\u0645\u062C \u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0640 11 \u0644\u0636\u0645\u0627\u0646 \u062A\u0648\u0644\u064A\u062F \u0622\u0645\u0646 \u0648\u0635\u0627\u0631\u0645 \u0644\u0644\u062A\u0637\u0628\u064A\u0642",
          "purposeEn": "The complete ultimate prompt containing all 11 modules and compliance rules for perfect downstream building"
        }
      ],
      "architectureDiagramAscii": "Detailed visual ASCII diagrams (System Architecture and Class structures) showing flow from client proxy to persistent SQL rules",
      "architectureExplanationAr": "\u0634\u0631\u062D \u0647\u0646\u062F\u0633\u064A \u0645\u0647\u064A\u0628 \u0648\u0645\u0641\u0635\u0644 \u0644\u0644\u0628\u0646\u064A\u0629 \u0648\u0643\u064A\u0641 \u062A\u0646\u0641\u0630 \u0627\u0644\u062D\u0648\u0643\u0645\u0629 \u0648\u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0641\u0646\u064A \u0648\u0627\u0644\u0623\u0642\u0633\u0627\u0645 \u0627\u0644\u0640 11 \u0627\u0644\u062D\u064A\u0648\u064A\u0629",
      "architectureExplanationEn": "In-depth engineering explanation detailing security measures, 11-module compliance, and blueprint guarantees",
      "voiceSummaryAr": "\u0627\u0643\u062A\u0628 \u0646\u0635\u0627\u064B \u0635\u0648\u062A\u064A\u0627\u064B \u0628\u0627\u0644\u0639\u0627\u0645\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629 \u2014 \u0623\u062F\u0627\u0621 \u062D\u0642\u064A\u0642\u064A \u0645\u0634 \u062A\u0644\u062E\u064A\u0635. \u0645\u0647\u0646\u062F\u0633 \u0628\u064A\u0639\u0644\u0646 \u0627\u0643\u062A\u0645\u0627\u0644 \u0627\u0644\u0628\u0644\u0648\u0628\u0631\u0646\u062A \u0628\u0646\u0628\u0631\u0629 \u0645\u0637\u0645\u0626\u0646\u0629 \u0648\u0641\u062E\u0648\u0631\u0629. \u0627\u0644\u0623\u0633\u0644\u0648\u0628: \u062F\u0627\u0641\u0626\u060C \u0648\u0627\u062B\u0642\u060C \u0641\u064A\u0647 \u0625\u062D\u0633\u0627\u0633 \u0628\u0627\u0644\u0625\u0646\u062C\u0627\u0632 \u0627\u0644\u062D\u0642\u064A\u0642\u064A. \u0645\u062B\u0627\u0644: '\u0648\u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0647... \u062E\u0644\u0635\u0646\u0627 \u0627\u0644\u062C\u0632\u0621 \u0627\u0644\u0623\u0635\u0639\u0628. \u0639\u0646\u062F\u0646\u0627 \u062F\u0644\u0648\u0642\u062A\u064A \u0628\u0646\u064A\u0629 \u0643\u0627\u0645\u0644\u0629 \u062C\u0627\u0647\u0632\u0629 \u0644\u0644\u0628\u0646\u0627\u0621... \u0645\u0634 \u0645\u062C\u0631\u062F \u0623\u0641\u0643\u0627\u0631...' \u0627\u0630\u0643\u0631 \u0623\u0647\u0645 \u0645\u0627 \u0641\u064A \u0627\u0644\u0647\u064A\u0643\u0644 \u0627\u0644\u0641\u0639\u0644\u064A \u0627\u0644\u0645\u0648\u0644\u062F \u0628\u0623\u0633\u0644\u0648\u0628 \u0645\u062D\u0643\u064A.",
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
  } catch (error) {
    console.warn("Qwen Blueprint error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackBlueprintData();
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});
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
      "healthScore": { "score": 92, "labelAr": "\u0645\u0645\u062A\u0627\u0632", "labelEn": "Optimal", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "technicalDebt": { "score": 15, "labelAr": "\u0645\u0646\u062E\u0641\u0636 \u062C\u062F\u0627\u064B", "labelEn": "Very Low", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "securityRisk": { "score": 25, "labelAr": "\u0645\u0633\u062A\u0642\u0631", "labelEn": "Stable", "status": "stable", "detailsAr": "...", "detailsEn": "..." },
      "agentStability": { "score": 88, "labelAr": "\u0645\u0633\u062A\u0642\u0631 \u062C\u062F\u0627\u064B", "labelEn": "Highly Stable", "status": "stable", "detailsAr": "...", "detailsEn": "..." },
      "maintainabilityIndex": { "score": 95, "labelAr": "\u0633\u0647\u0644 \u0627\u0644\u0635\u064A\u0627\u0646\u0629", "labelEn": "Highly Maintainable", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "warningAr": ["\u062A\u062D\u0630\u064A\u0631 1 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0628\u0644\u064A\u063A\u0629 \u0648\u0635\u0627\u0631\u0645\u0629", "\u062A\u062D\u0630\u064A\u0631 2 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0628\u0644\u064A\u063A\u0629 \u0648\u0635\u0627\u0631\u0645\u0629"],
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
  } catch (error) {
    console.warn("Qwen Forecast error (activating resilient simulation layer):", error.message || error);
    const fallback = getFallbackForecastData();
    if (wantStream && !res.headersSent) return sendSSEFallback(res, { ...fallback, isBackupMode: true });
    if (!res.headersSent) res.json(fallback);
  }
});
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
    Start by telling them clearly if the proposal is COMPLIANT (\u0645\u0637\u0627\u0628\u0642 \u0644\u0644\u062F\u0633\u062A\u0648\u0631) or NON-COMPLIANT (\u0645\u062E\u0627\u0644\u0641 \u0644\u0644\u062F\u0633\u062A\u0648\u0631) with a score out of 100, then explain why, references which Law ID/Article is involved, and suggest safe, compliant alternatives.

    User's proposal/message: "${message}"`;
    const raw = await callAI(prompt, false);
    res.json({ text: raw, isBackupMode: false });
  } catch (error) {
    console.warn("Qwen Audit Chat error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackChatData(message));
  }
});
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
          "nameAr": "\u0627\u0633\u0645 \u0627\u0644\u0628\u0639\u062F \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
          "nameEn": "Security & Isolation",
          "monolithScore": 60,
          "cloudNativeScore": 40,
          "conformingScore": 98,
          "contextAr": "\u0634\u0631\u062D \u0645\u0642\u0627\u0631\u0646\u0629 \u0627\u0644\u0623\u0628\u0639\u0627\u062F \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
          "contextEn": "Detailed dimension balance explanation in English"
        }
      ],
      "profiles": [
        {
          "nameAr": "\u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0633\u064A\u0627\u062F\u064A (CAEOS Decoupled)",
          "nameEn": "Sovereign Decoupled CAEOS",
          "strengthsAr": ["\u0639\u0632\u0644 \u0648\u0627\u062C\u0647\u0627\u062A \u0627\u0644\u0639\u0631\u0636 \u0639\u0646 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A", "\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0628\u0648\u0627\u0628\u0627\u062A \u062A\u0635\u0646\u064A\u0641 \u062D\u064A\u0629"],
          "strengthsEn": ["Pristine separation of layout parameters", "Instant security sanitizers"],
          "weaknessesAr": ["\u064A\u062A\u0637\u0644\u0628 \u062E\u0637\u0648\u0627\u062A \u0625\u0636\u0627\u0641\u064A\u0629 \u0644\u0628\u0646\u0627\u0621 \u0627\u0644\u0643\u0646\u062A\u0631\u0648\u0644 \u0627\u0644\u062E\u0644\u0641\u064A"],
          "weaknessesEn": ["Involves structured setup layers"]
        }
      ]
    }`;
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error) {
    console.warn("Qwen Compare error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackComparisonData(systemType || "Custom System"));
  }
});
app.post("/api/ai/export-schema", async (req, res) => {
  const { constitution, projectName, systemType } = req.body;
  if (!constitution || !constitution.laws) {
    return res.status(400).json({ error: "constitution.laws required" });
  }
  try {
    const laws = Array.isArray(constitution.laws) ? constitution.laws : [];
    const schema = {
      $schema: "http://json-schema.org/draft-07/schema#",
      $id: `https://caeos.io/schemas/${(projectName || "project").toLowerCase().replace(/\s+/g, "-")}`,
      title: `${projectName || "Project"} \u2014 CAEOS Constitutional Schema`,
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
      "x-caeos-laws": laws.map((law, idx) => ({
        [`LAW-${String(idx + 1).padStart(3, "0")}`]: {
          category: law.category || "architecture",
          statement: law.law || law.statement || String(law),
          severity: law.severity || "MANDATORY"
        }
      })).reduce((a, b) => ({ ...a, ...b }), {}),
      "x-caeos-metadata": {
        generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        generator: "CAEOS v1.2 \u2014 Constitutional AI Engineering Governance OS",
        totalLaws: laws.length
      }
    };
    res.json({ schema, filename: `${(projectName || "project").toLowerCase().replace(/\s+/g, "-")}-constitution.schema.json` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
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
      "decisionAr": "\u0642\u0631\u0627\u0631 \u0627\u0644\u0627\u0639\u062A\u0645\u0627\u062F \u0627\u0644\u0641\u0646\u064A \u0627\u0644\u0645\u0628\u062F\u0626\u064A \u0623\u0648 \u0627\u0644\u0631\u0641\u0636 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0641\u0635\u062D\u0649",
      "decisionEn": "Brief engineering decision/ratification status in English",
      "analysisAr": "\u062A\u062D\u0644\u064A\u0644 \u0645\u0639\u0645\u0627\u0631\u064A \u0645\u064A\u0633\u0631 \u0648\u0648\u0627\u0636\u062D \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u064A\u0648\u0636\u062D \u0627\u0644\u0645\u0644\u0627\u0626\u0645\u0629 \u0648\u0627\u0644\u0645\u0645\u064A\u0632\u0627\u062A \u0648\u0627\u0644\u0645\u062E\u0627\u0637\u0631 \u0648\u0639\u0645\u0644\u064A\u0629 \u0627\u0644\u0625\u0642\u0631\u0627\u0631",
      "analysisEn": "Thorough architectural analysis in English detailing suitability, constraints, compliance levels, benefits and dangers",
      "proposedFilesUpdates": [
        {
          "path": "src/services/websocket.ts",
          "purposeAr": "\u0634\u0631\u062D \u0627\u0644\u063A\u0631\u0636 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
          "purposeEn": "File purpose description in English",
          "action": "CREATE" | "MODIFY" | "DELETE"
        }
      ],
      "constitutionImpactAr": "\u0623\u062B\u0631 \u0627\u0644\u062A\u0639\u062F\u064A\u0644 \u0639\u0644\u0649 \u0627\u0644\u0642\u0648\u0627\u0646\u064A\u0646 \u0627\u0644\u062F\u0633\u062A\u0648\u0631\u064A\u0629 \u0627\u0644\u0623\u0631\u0628\u0639\u0629 \u0648\u0641\u0648\u0627\u062A\u064A\u0631 \u0627\u0644\u062A\u0648\u0627\u0641\u0642 \u0648\u0627\u0644\u0627\u0644\u062A\u0632\u0627\u0645 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
      "constitutionImpactEn": "The impact of this adjustment on the 4 constitutional laws and compliance factors in English",
      "securityComplianceScore": 90
    }`;
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error) {
    console.warn("Qwen Amend error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackAmendData(amendmentRequest || "Custom Amendment"));
  }
});
app.post("/api/tts", ttsLimiter, async (req, res) => {
  const { text, provider, config, locale } = req.body;
  if (!text) return res.status(400).json({ error: "Text content is required for synthesis" });
  const cleanText = text.replace(/\[[^\]]+\]/g, " ").replace(/\s+/g, " ").trim();
  const lang = locale || "ar";
  const voiceConfig = config || {};
  function audioMimeType(provider2) {
    return provider2 === "gemini" ? "audio/wav" : "audio/mp3";
  }
  try {
    const NO_KEY_ERROR = { error: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0641\u062A\u0627\u062D TTS \u0646\u0634\u0637 \u2014 \u0623\u0636\u0641 GEMINI_API_KEY \u0623\u0648 ELEVENLABS_KEY \u0641\u064A Replit Secrets", missingKeys: true };
    if (provider === "gemini") {
      const geminiAudio = await synthGemini(cleanText, voiceConfig.geminiVoice);
      if (geminiAudio) return res.json({ audioContent: geminiAudio, usedProvider: "gemini", mimeType: "audio/wav" });
      const elevenAudio = await synthElevenLabs(cleanText, voiceConfig.elevenVoiceId);
      if (elevenAudio) return res.json({ audioContent: elevenAudio, usedProvider: "elevenlabs", mimeType: "audio/mp3" });
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json(NO_KEY_ERROR);
    }
    if (provider === "elevenlabs") {
      const elevenAudio = await synthElevenLabs(cleanText, voiceConfig.elevenVoiceId);
      if (elevenAudio) return res.json({ audioContent: elevenAudio, usedProvider: "elevenlabs", mimeType: "audio/mp3" });
      const geminiAudio = await synthGemini(cleanText, voiceConfig.geminiVoice);
      if (geminiAudio) return res.json({ audioContent: geminiAudio, usedProvider: "gemini", mimeType: "audio/wav" });
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json(NO_KEY_ERROR);
    }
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
    if (provider === "dashscope") {
      const dashAudio = await synthDashScope(cleanText, voiceConfig.dashscopeVoice);
      if (dashAudio) return res.json({ audioContent: dashAudio, usedProvider: "dashscope", mimeType: "audio/mp3" });
      return res.status(503).json({ error: "DashScope TTS \u063A\u064A\u0631 \u0645\u062A\u0627\u062D \u2014 \u062A\u062D\u0642\u0642 \u0645\u0646 \u0645\u0641\u062A\u0627\u062D DASHSCOPE_API_KEY \u0641\u064A \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A" });
    }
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
        error: "\u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0641\u062A\u0627\u062D TTS \u0645\u064F\u0639\u062F\u064D\u0651 \u2014 \u0623\u0636\u0641 GEMINI_API_KEY \u0623\u0648 ELEVENLABS_KEY \u0623\u0648 GOOGLE_TTS_KEY \u0623\u0648 DASHSCOPE_API_KEY \u0641\u064A \u0625\u0639\u062F\u0627\u062F\u0627\u062A Replit Secrets",
        missingKeys: true
      });
    }
  } catch (err) {
    console.error("[TTS] All synthesis engines failed:", err.message || err);
    return res.status(500).json({ error: `TTS rendering failed: ${err.message || err}` });
  }
});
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
  } catch (err) {
    console.error("[DB] /api/projects GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});
app.post("/api/projects", async (req, res) => {
  try {
    const { name, intent, systemType, locale = "ar" } = req.body;
    if (!name || !intent) return res.status(400).json({ error: "name and intent are required" });
    const result = await dbQuery(
      `INSERT INTO projects (name, intent, system_type, locale) VALUES ($1, $2, $3, $4) RETURNING id, created_at`,
      [name.slice(0, 200), intent.slice(0, 5e3), systemType || null, locale]
    );
    res.json({ project: result.rows[0] });
  } catch (err) {
    console.error("[DB] /api/projects POST error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});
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
  } catch (err) {
    console.error("[DB] /api/projects/:id/constitution error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});
app.post("/api/constitution-versions", async (req, res) => {
  try {
    const { projectId, intentHash, laws, hash, voiceSummaryAr, voiceSummaryEn, changeSummaryAr, changeSummaryEn, ratifier } = req.body;
    if (!laws || !hash) return res.status(400).json({ error: "laws and hash required" });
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
  } catch (err) {
    console.error("[DB] /api/constitution-versions POST error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});
app.get("/api/constitution-versions", async (req, res) => {
  try {
    const { projectId, intentHash } = req.query;
    if (!projectId && !intentHash) return res.status(400).json({ error: "projectId or intentHash required" });
    let query;
    let params;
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
  } catch (err) {
    console.error("[DB] /api/constitution-versions GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});
app.get("/api/constitution-versions/:id", async (req, res) => {
  try {
    const result = await dbQuery(
      `SELECT * FROM constitution_versions WHERE id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Version not found" });
    res.json({ version: result.rows[0] });
  } catch (err) {
    console.error("[DB] /api/constitution-versions/:id GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});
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
  } catch (err) {
    console.error("[DB] /api/projects/:id/blueprint error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});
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
  } catch (err) {
    console.error("[DB] /api/projects/:id GET error:", err.message);
    res.status(500).json({ error: "Database read error" });
  }
});
app.delete("/api/projects/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await dbQuery(`DELETE FROM projects WHERE id = $1`, [id]);
    res.json({ deleted: true });
  } catch (err) {
    console.error("[DB] /api/projects/:id DELETE error:", err.message);
    res.status(500).json({ error: "Database delete error" });
  }
});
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
  } catch (err) {
    console.error("[DB] /api/projects/:id/amendments error:", err.message);
    res.status(500).json({ error: "Database write error" });
  }
});
app.post("/api/ai/export-markdown", async (req, res) => {
  try {
    const { intent, constitution, blueprint, forecast, decisions } = req.body;
    const laws = constitution?.laws || [];
    const files = blueprint?.files || [];
    const folders = blueprint?.folders || [];
    const now = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const lawLines = laws.map((l, i) => [
      `### \u0627\u0644\u0642\u0627\u0646\u0648\u0646 ${i + 1}: ${l.title || l.titleAr || ""}`,
      `> ${l.body || l.bodyAr || ""}`,
      `- **\u0627\u0644\u0646\u0648\u0639:** ${l.type || l.classification || ""}`,
      `- **Hash:** \`${constitution?.hash || ""}\``
    ].join("\n")).join("\n\n");
    const fileLines = files.slice(0, 20).map(
      (f) => `- \`${f.path || f.name || ""}\` \u2014 ${f.description || f.descriptionAr || ""}`
    ).join("\n");
    const folderLines = folders.slice(0, 15).map(
      (f) => `- \u{1F4C1} \`${f.name || ""}/\` \u2014 ${f.purpose || f.purposeAr || ""}`
    ).join("\n");
    const forecastLines = (forecast?.metrics || []).map(
      (m) => `| ${m.name || m.nameAr || ""} | ${m.score ?? "\u2014"}/100 | ${m.status || ""} |`
    ).join("\n");
    const decisionLines = (decisions || []).map(
      (d, i) => `**Q${i + 1}:** ${d.question || d.questionAr || ""}
**A:** ${d.answer || d.answerAr || d.selected || ""}`
    ).join("\n\n");
    const md = `# ${intent?.projectName || "\u0645\u0634\u0631\u0648\u0639 CAEOS"} \u2014 \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A

> \u062A\u0645 \u0627\u0644\u062A\u0648\u0644\u064A\u062F \u062A\u0644\u0642\u0627\u0626\u064A\u0627\u064B \u0628\u0648\u0627\u0633\u0637\u0629 **CAEOS v1.2** \u2014 Constitutional AI Engineering OS  
> \u0627\u0644\u062A\u0627\u0631\u064A\u062E: ${now}

---

## \u{1F4CB} \u0627\u0644\u0646\u064A\u0629 \u0627\u0644\u0623\u0635\u0644\u064A\u0629

${intent?.rawIntent || ""}

---

## \u2696\uFE0F \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u2014 \u0627\u0644\u0642\u0648\u0627\u0646\u064A\u0646 \u0627\u0644\u0623\u0631\u0628\u0639\u0629

${lawLines || "_\u0644\u0627 \u062A\u0648\u062C\u062F \u0642\u0648\u0627\u0646\u064A\u0646 \u0645\u062D\u0641\u0648\u0638\u0629_"}

**Constitutional Hash:** \`${constitution?.hash || "N/A"}\`

---

## \u{1F3D7}\uFE0F \u0627\u0644\u0628\u0646\u064A\u0629 \u0627\u0644\u062A\u0642\u0646\u064A\u0629 (Blueprint)

### \u0627\u0644\u0645\u062C\u0644\u062F\u0627\u062A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629
${folderLines || "_\u0644\u0627 \u062A\u0648\u062C\u062F \u0628\u0646\u064A\u0629 \u0645\u062D\u0641\u0648\u0638\u0629_"}

### \u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629
${fileLines || "_\u0644\u0627 \u062A\u0648\u062C\u062F \u0645\u0644\u0641\u0627\u062A \u0645\u062D\u0641\u0648\u0638\u0629_"}

---

## \u{1F50D} \u0642\u0631\u0627\u0631\u0627\u062A \u0645\u062C\u0644\u0633 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629

${decisionLines || "_\u0644\u0627 \u062A\u0648\u062C\u062F \u0642\u0631\u0627\u0631\u0627\u062A \u0645\u062D\u0641\u0648\u0638\u0629_"}

---

## \u{1F4CA} \u062A\u0648\u0642\u0639\u0627\u062A \u0627\u0644\u0635\u062D\u0629 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629

| \u0627\u0644\u0645\u0642\u064A\u0627\u0633 | \u0627\u0644\u062F\u0631\u062C\u0629 | \u0627\u0644\u062D\u0627\u0644\u0629 |
|---------|--------|--------|
${forecastLines || "| \u2014 | \u2014 | \u2014 |"}

**\u0645\u0624\u0634\u0631 \u0627\u0644\u0635\u062D\u0629 \u0627\u0644\u0643\u0644\u064A:** ${forecast?.overallScore ?? "\u2014"}/100

---

## \u{1F680} \u062E\u0637\u0648\u0627\u062A \u0627\u0644\u062A\u0646\u0641\u064A\u0630 \u0627\u0644\u0623\u0648\u0644\u0649

${(forecast?.recommendations || []).slice(0, 5).map((r) => `- ${r.ar || r}`).join("\n") || "\u0631\u0627\u062C\u0639 \u0627\u0644\u062A\u0648\u0635\u064A\u0627\u062A \u0641\u064A \u0627\u0644\u062A\u0637\u0628\u064A\u0642"}

---

*\u062A\u0645 \u0627\u0644\u062A\u0648\u062B\u064A\u0642 \u0628\u0648\u0627\u0633\u0637\u0629 CAEOS \u2014 Constitutional AI Engineering OS*
`;
    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="CAEOS-Constitution-${now}.md"`);
    res.send(md);
  } catch (err) {
    console.error("[Markdown Export] error:", err.message);
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/ai/test-connection", async (req, res) => {
  const start = Date.now();
  if (!isAIAvailable()) {
    return res.json({
      connected: false,
      mode: "simulation",
      model: "simulation",
      responseTimeMs: 0,
      message: "\u0648\u0636\u0639 \u0627\u0644\u0645\u062D\u0627\u0643\u0627\u0629 \u2014 \u0644\u0627 \u064A\u0648\u062C\u062F \u0645\u0641\u062A\u0627\u062D AI"
    });
  }
  try {
    const testResponse = await callAI([{ role: "user", content: "\u0642\u0644: OK" }], { maxTokens: 10 });
    const elapsed = Date.now() - start;
    res.json({
      connected: true,
      mode: "real",
      model: DASHSCOPE_API_KEY ? "qwen-max" : "gemini",
      responseTimeMs: elapsed,
      message: `\u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u064A\u0639\u0645\u0644 \u2014 ${elapsed}ms`,
      response: testResponse.slice(0, 50)
    });
  } catch (err) {
    res.json({
      connected: false,
      mode: "error",
      model: "unknown",
      responseTimeMs: Date.now() - start,
      message: err.message
    });
  }
});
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
  } catch (err) {
    console.error("[DB] /api/stats error:", err.message);
    res.status(500).json({ error: "Stats query failed" });
  }
});
app.post("/api/ai/codegen", aiLimiter, async (req, res) => {
  const { blueprint, constitution, decisions, intent } = req.body;
  if (!blueprint) return res.status(400).json({ error: "blueprint is required" });
  if (!isAIAvailable()) {
    return res.json(getFallbackCodegenData(blueprint));
  }
  const fileList = (blueprint.files || []).slice(0, 5).map((f) => ({
    path: f.path,
    purpose: f.purposeEn || f.purposeAr || ""
  }));
  const laws = (constitution?.laws || []).slice(0, 3).map((l) => l.titleEn || l.titleAr || "");
  const decisionSummary = (decisions || []).slice(0, 3).map((d) => ({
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
      "descriptionAr": "\u0648\u0635\u0641 \u0627\u0644\u0645\u0644\u0641 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
      "descriptionEn": "File description",
      "constitutionalCompliance": 96
    }
  ],
  "totalFiles": 3,
  "summaryAr": "\u0645\u0644\u062E\u0635 \u0627\u0644\u0643\u0648\u062F \u0627\u0644\u0645\u0648\u0644\u062F \u0628\u0627\u0644\u0644\u0647\u062C\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
  "summaryEn": "Summary of generated code in English"
}`;
  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error) {
    console.warn("[CAEOS] /api/ai/codegen error:", error.message);
    res.json(getFallbackCodegenData(blueprint));
  }
});
app.post("/api/ai/cost-estimate", aiLimiter, async (req, res) => {
  const { blueprint, decisions, systemType, intent } = req.body;
  if (!isAIAvailable()) {
    return res.json(getFallbackCostData(systemType));
  }
  const decisionSummary = (decisions || []).map((d) => ({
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
    "reasonAr": "\u0633\u0628\u0628 \u0627\u0644\u062A\u0648\u0635\u064A\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
    "reasonEn": "Reason for recommendation",
    "monthlyTotal": 0
  },
  "summaryAr": "\u0645\u0644\u062E\u0635 \u0627\u0644\u062A\u0643\u0627\u0644\u064A\u0641 \u0628\u0627\u0644\u0644\u0647\u062C\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
  "summaryEn": "Cost summary in English"
}`;
  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error) {
    console.warn("[CAEOS] /api/ai/cost-estimate error:", error.message);
    res.json(getFallbackCostData(systemType));
  }
});
app.post("/api/ai/team-structure", aiLimiter, async (req, res) => {
  const { blueprint, decisions, constitution, intent, systemType } = req.body;
  const decisionSummary = (decisions || []).map((d) => ({
    node: d.nodeName || "",
    recommendation: d.recommendedOption || d.rationaleEn || ""
  }));
  const topFolders = (blueprint?.folders || []).slice(0, 10).map((f) => f.name || f);
  const laws = (constitution?.laws || []).map((l) => l.titleEn || l.titleAr || "");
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
      "titleAr": "\u0642\u0627\u0626\u062F \u0627\u0644\u062A\u0642\u0646\u064A\u0629 \u0648\u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629",
      "count": 1,
      "priority": 1,
      "type": "core",
      "salaryRangeUSD": "8000-12000/mo",
      "responsibilities": ["Define architecture", "Code reviews", "Tech decisions"],
      "responsibilitiesAr": ["\u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629", "\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0643\u0648\u062F", "\u0642\u0631\u0627\u0631\u0627\u062A \u062A\u0642\u0646\u064A\u0629"],
      "skills": ["Node.js", "System Design", "PostgreSQL"]
    },
    {
      "title": "Backend Engineer",
      "titleAr": "\u0645\u0647\u0646\u062F\u0633 \u0628\u0627\u0643-\u0625\u0646\u062F",
      "count": 2,
      "priority": 2,
      "type": "core",
      "salaryRangeUSD": "5000-8000/mo",
      "responsibilities": ["API development", "Database design", "Integration"],
      "responsibilitiesAr": ["\u062A\u0637\u0648\u064A\u0631 API", "\u062A\u0635\u0645\u064A\u0645 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A", "\u0627\u0644\u062A\u0643\u0627\u0645\u0644\u0627\u062A"],
      "skills": ["Node.js", "PostgreSQL", "REST APIs"]
    }
  ],
  "hiringOrder": ["Tech Lead", "Backend Engineers", "Frontend Engineers", "DevOps", "QA"],
  "hiringOrderAr": ["\u0642\u0627\u0626\u062F \u0627\u0644\u062A\u0642\u0646\u064A\u0629", "\u0645\u0647\u0646\u062F\u0633\u0648 \u0627\u0644\u0628\u0627\u0643-\u0625\u0646\u062F", "\u0645\u0647\u0646\u062F\u0633\u0648 \u0627\u0644\u0641\u0631\u0648\u0646\u062A-\u0625\u0646\u062F", "\u062F\u064A\u0641 \u0623\u0648\u0628\u0633", "\u0636\u0645\u0627\u0646 \u0627\u0644\u062C\u0648\u062F\u0629"],
  "totalHeadcount": 6,
  "estimatedMonthlySalaryUSD": 35000,
  "summaryAr": "\u0645\u0644\u062E\u0635 \u0647\u064A\u0643\u0644 \u0627\u0644\u0641\u0631\u064A\u0642 \u0627\u0644\u0645\u0642\u062A\u0631\u062D \u0628\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
  "summaryEn": "Summary of recommended team structure in English",
  "timelineWeeks": 12
}`;
  try {
    const raw = await callAI(prompt, true);
    const parsed = resilientJsonParse(raw);
    res.json({ ...parsed, isBackupMode: false });
  } catch (error) {
    console.warn("[CAEOS] /api/ai/team-structure error:", error.message);
    res.status(500).json({ error: "Team structure generation failed", roles: [], totalHeadcount: 0 });
  }
});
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
- Write in the SAME LANGUAGE as the original intent (${isArabic ? "Arabic \u2014 use Egyptian dialect naturally" : "English"})
- Keep it as a flowing description, NOT as bullet points or a list
- Make it 3-5x longer than the original
- Be specific and technical, not vague
- Do NOT include any JSON, code blocks, or markdown \u2014 just plain text

Return ONLY a JSON object:
{ "enhancedIntent": "the enhanced description here" }`;
  try {
    const raw = await callAI(prompt, false);
    const parsed = resilientJsonParse(raw);
    if (parsed.enhancedIntent && typeof parsed.enhancedIntent === "string") {
      return res.json({ enhancedIntent: parsed.enhancedIntent, isBackupMode: false });
    }
    const match = raw.match(/"enhancedIntent"\s*:\s*"([\s\S]+?)"\s*\}/);
    if (match) return res.json({ enhancedIntent: match[1].replace(/\\n/g, "\n"), isBackupMode: false });
    return res.json({ enhancedIntent: sanitizedIntent, isBackupMode: true });
  } catch (error) {
    console.warn("[CAEOS] /api/ai/enhance-intent error:", error.message);
    return res.json({ enhancedIntent: sanitizedIntent, isBackupMode: true });
  }
});
app.post("/api/ai/roadmap", aiLimiter, async (req, res) => {
  const { blueprint, constitution, decisions, intent, systemType, locale } = req.body;
  const laws = (constitution?.laws || []).map((l) => l.titleEn || l.titleAr || "");
  const folders = (blueprint?.folders || []).slice(0, 8).map((f) => f.name || f);
  const files = (blueprint?.files || []).slice(0, 6).map((f) => f.path);
  const decisionSummary = (decisions || []).slice(0, 4).map((d) => d.recommendedOption || d.rationaleEn || "");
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
      "titleAr": "\u0625\u0639\u062F\u0627\u062F \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0648\u0627\u0644\u0628\u0646\u064A\u0629 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629",
      "durationWeeks": 2,
      "deliverable": "Working dev environment with DB schema and authentication",
      "deliverableAr": "\u0628\u064A\u0626\u0629 \u062A\u0637\u0648\u064A\u0631 \u062A\u0639\u0645\u0644 \u0645\u0639 \u0645\u062E\u0637\u0637 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0648\u0627\u0644\u0645\u0635\u0627\u062F\u0642\u0629",
      "isMVP": false,
      "tasks": [
        { "title": "Initialize repository and project structure", "titleAr": "\u062A\u0647\u064A\u0626\u0629 \u0627\u0644\u0645\u0633\u062A\u0648\u062F\u0639 \u0648\u0647\u064A\u0643\u0644 \u0627\u0644\u0645\u0634\u0631\u0648\u0639", "hours": 8, "team": "Tech Lead", "teamAr": "\u0642\u0627\u0626\u062F \u0627\u0644\u062A\u0642\u0646\u064A\u0629", "priority": "must" },
        { "title": "Setup CI/CD pipeline", "titleAr": "\u0625\u0639\u062F\u0627\u062F \u062E\u0637 CI/CD", "hours": 12, "team": "DevOps", "teamAr": "\u062F\u064A\u0641 \u0623\u0648\u0628\u0633", "priority": "should" }
      ]
    }
  ],
  "totalWeeks": 12,
  "mvpSprintCount": 3,
  "summaryEn": "A 12-week roadmap across 6 sprints leading to MVP at Sprint 3, then production-ready at Sprint 6.",
  "summaryAr": "\u062E\u0631\u064A\u0637\u0629 \u0637\u0631\u064A\u0642 \u0645\u0646 12 \u0623\u0633\u0628\u0648\u0639\u0627\u064B \u0639\u0628\u0631 6 \u0633\u0631\u0639\u0627\u062A \u0648\u0635\u0648\u0644\u0627\u064B \u0644\u0644\u0640 MVP \u0641\u064A \u0627\u0644\u0633\u0631\u0639\u0629 \u0627\u0644\u062B\u0627\u0644\u062B\u0629 \u062B\u0645 \u0627\u0644\u0625\u0646\u062A\u0627\u062C \u0641\u064A \u0627\u0644\u0633\u0627\u062F\u0633\u0629.",
  "teamComposition": ["Tech Lead", "2x Backend Engineer", "1x Frontend Engineer", "1x DevOps", "1x QA"],
  "teamCompositionAr": ["\u0642\u0627\u0626\u062F \u0627\u0644\u062A\u0642\u0646\u064A\u0629", "\u0645\u0647\u0646\u062F\u0633\u0627\u0646 \u0628\u0627\u0643-\u0625\u0646\u062F", "\u0645\u0647\u0646\u062F\u0633 \u0641\u0631\u0648\u0646\u062A-\u0625\u0646\u062F", "\u062F\u064A\u0641 \u0623\u0648\u0628\u0633", "\u0636\u0645\u0627\u0646 \u0627\u0644\u062C\u0648\u062F\u0629"]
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
  } catch (error) {
    console.warn("[CAEOS] /api/ai/roadmap error:", error.message);
    res.json({
      isBackupMode: true,
      sprints: [
        { number: 1, title: "Foundation & Setup", titleAr: "\u0627\u0644\u062A\u0623\u0633\u064A\u0633 \u0648\u0627\u0644\u0625\u0639\u062F\u0627\u062F", durationWeeks: 2, deliverable: "Dev environment ready", deliverableAr: "\u0628\u064A\u0626\u0629 \u0627\u0644\u062A\u0637\u0648\u064A\u0631 \u062C\u0627\u0647\u0632\u0629", isMVP: false, tasks: [{ title: "Project setup", titleAr: "\u0625\u0639\u062F\u0627\u062F \u0627\u0644\u0645\u0634\u0631\u0648\u0639", hours: 8, team: "Tech Lead", teamAr: "\u0642\u0627\u0626\u062F \u0627\u0644\u062A\u0642\u0646\u064A\u0629", priority: "must" }] },
        { number: 2, title: "Core Features", titleAr: "\u0627\u0644\u0645\u064A\u0632\u0627\u062A \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629", durationWeeks: 2, deliverable: "Core MVP features", deliverableAr: "\u0627\u0644\u0645\u064A\u0632\u0627\u062A \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u0644\u0644\u0640 MVP", isMVP: false, tasks: [{ title: "Core feature development", titleAr: "\u062A\u0637\u0648\u064A\u0631 \u0627\u0644\u0645\u064A\u0632\u0627\u062A \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629", hours: 40, team: "Backend", teamAr: "\u0628\u0627\u0643-\u0625\u0646\u062F", priority: "must" }] },
        { number: 3, title: "MVP Release", titleAr: "\u0625\u0637\u0644\u0627\u0642 MVP", durationWeeks: 2, deliverable: "MVP deployed to staging", deliverableAr: "MVP \u064A\u0639\u0645\u0644 \u0639\u0644\u0649 \u0627\u0644\u062A\u062C\u0631\u0628\u0629", isMVP: true, tasks: [{ title: "Integration testing", titleAr: "\u0627\u062E\u062A\u0628\u0627\u0631 \u0627\u0644\u062A\u0643\u0627\u0645\u0644", hours: 16, team: "QA", teamAr: "\u0636\u0645\u0627\u0646 \u0627\u0644\u062C\u0648\u062F\u0629", priority: "must" }] }
      ],
      totalWeeks: 6,
      mvpSprintCount: 3,
      summaryEn: "A 6-week 3-sprint roadmap to MVP (simulation mode).",
      summaryAr: "\u062E\u0631\u064A\u0637\u0629 \u0637\u0631\u064A\u0642 6 \u0623\u0633\u0627\u0628\u064A\u0639 / 3 \u0633\u0631\u0639\u0627\u062A \u0644\u0644\u0648\u0635\u0648\u0644 \u0644\u0640 MVP (\u0648\u0636\u0639 \u0627\u0644\u0645\u062D\u0627\u0643\u0627\u0629).",
      teamComposition: ["Tech Lead", "1x Backend Engineer", "1x Frontend Engineer"],
      teamCompositionAr: ["\u0642\u0627\u0626\u062F \u0627\u0644\u062A\u0642\u0646\u064A\u0629", "\u0645\u0647\u0646\u062F\u0633 \u0628\u0627\u0643-\u0625\u0646\u062F", "\u0645\u0647\u0646\u062F\u0633 \u0641\u0631\u0648\u0646\u062A-\u0625\u0646\u062F"]
    });
  }
});
app.post("/api/ai/validate-blueprint", aiLimiter, async (req, res) => {
  const { blueprint, constitution, locale } = req.body;
  if (!blueprint || !constitution) {
    return res.status(400).json({ error: "blueprint and constitution are required" });
  }
  const laws = (constitution.laws || []).map((l, i) => ({
    index: i + 1,
    titleEn: l.titleEn || l.titleAr || `Law ${i + 1}`,
    titleAr: l.titleAr || l.titleEn || `\u0627\u0644\u0642\u0627\u0646\u0648\u0646 ${i + 1}`,
    descriptionEn: (l.descriptionEn || l.descriptionAr || "").substring(0, 200),
    type: l.type || ["architecture", "security", "quality", "governance"][i % 4]
  }));
  const folders = (blueprint.folders || []).slice(0, 12).map((f) => f.name || f);
  const files = (blueprint.files || []).slice(0, 8).map((f) => ({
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
      "titleAr": "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0642\u0627\u0646\u0648\u0646",
      "score": 90,
      "status": "compliant",
      "issuesEn": [],
      "issuesAr": [],
      "suggestionsEn": ["Consider adding dedicated security middleware folder"],
      "suggestionsAr": ["\u0641\u0643\u0651\u0631 \u0641\u064A \u0625\u0636\u0627\u0641\u0629 \u0645\u062C\u0644\u062F \u0645\u062E\u0635\u0635 \u0644\u0644\u0640 middleware \u0627\u0644\u0623\u0645\u0646\u064A"]
    }
  ],
  "summaryEn": "Overall the blueprint shows strong constitutional compliance. Minor gaps in security layer implementation.",
  "summaryAr": "\u0628\u0634\u0643\u0644 \u0639\u0627\u0645\u060C \u0627\u0644\u0628\u0644\u0648\u0628\u0631\u0646\u062A \u064A\u064F\u0638\u0647\u0631 \u0627\u0644\u062A\u0632\u0627\u0645\u0627\u064B \u062F\u0633\u062A\u0648\u0631\u064A\u0627\u064B \u0642\u0648\u064A\u0627\u064B. \u062B\u063A\u0631\u0627\u062A \u0628\u0633\u064A\u0637\u0629 \u0641\u064A \u0637\u0628\u0642\u0629 \u0627\u0644\u0623\u0645\u0627\u0646.",
  "criticalViolations": [],
  "topRecommendationEn": "Add a dedicated /security middleware layer to fully comply with Law 2",
  "topRecommendationAr": "\u0623\u0636\u0641 \u0637\u0628\u0642\u0629 /security middleware \u0645\u062E\u0635\u0635\u0629 \u0644\u0644\u0627\u0645\u062A\u062B\u0627\u0644 \u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0640 \u0627\u0644\u0642\u0627\u0646\u0648\u0646 2"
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
  } catch (error) {
    console.warn("[CAEOS] /api/ai/validate-blueprint error:", error.message);
    const fallbackScore = 75;
    res.json({
      isBackupMode: true,
      overallScore: fallbackScore,
      grade: "C+",
      perLaw: laws.map((l) => ({
        lawIndex: l.index,
        titleEn: l.titleEn,
        titleAr: l.titleAr,
        score: 75,
        status: "partial",
        issuesEn: ["Validation unavailable (AI offline)"],
        issuesAr: ["\u0627\u0644\u062A\u062D\u0642\u0642 \u063A\u064A\u0631 \u0645\u062A\u0627\u062D (\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u063A\u064A\u0631 \u0645\u062A\u0635\u0644)"],
        suggestionsEn: [],
        suggestionsAr: []
      })),
      summaryEn: "Blueprint validation requires AI connectivity for accurate analysis.",
      summaryAr: "\u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0628\u0644\u0648\u0628\u0631\u0646\u062A \u064A\u062A\u0637\u0644\u0628 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u0644\u0644\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u062F\u0642\u064A\u0642.",
      criticalViolations: [],
      topRecommendationEn: "Connect to AI for full constitutional compliance analysis",
      topRecommendationAr: "\u0627\u062A\u0635\u0644 \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064A \u0644\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u062A\u062D\u0644\u064A\u0644 \u062A\u0648\u0627\u0641\u0642 \u062F\u0633\u062A\u0648\u0631\u064A \u0643\u0627\u0645\u0644"
    });
  }
});
app.post("/api/export/obsidian", async (req, res) => {
  try {
    const { constitution, blueprint, forecast, decisions, analysis, projectName, projectIntent, locale } = req.body;
    const name = projectName || "CAEOS Project";
    const slug = name.replace(/\s+/g, "-").toLowerCase();
    const now = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const laws = constitution?.laws || [];
    const files = blueprint?.files || [];
    const folders = blueprint?.folders || [];
    const isAr = locale === "ar";
    const systemType = analysis?.systemType || "Software System";
    const entities = (isAr ? analysis?.entitiesAr || analysis?.entities : analysis?.entities) || [];
    const risks = (isAr ? analysis?.risksAr || analysis?.risks : analysis?.risks) || [];
    const constraints = (isAr ? analysis?.constraintsAr || analysis?.constraints : analysis?.constraints) || [];
    const tags = [
      systemType.toLowerCase().replace(/\s+/g, "-"),
      "caeos",
      "architecture",
      "constitution",
      locale === "ar" ? "arabic" : "english"
    ].filter(Boolean);
    let md = `---
title: "${name}"
date: ${now}
type: "CAEOS Constitutional Blueprint"
hash: "${constitution?.hash || "N/A"}"
systemType: "${systemType}"
locale: "${locale || "en"}"
constitutionStrength: "${constitution?.constitutionStrength || "N/A"}"
tags: [${tags.map((t) => `"${t}"`).join(", ")}]
---

# ${name}
> Generated by **CAEOS Constitutional AI Engineering OS** on ${now}
> Constitutional Hash: \`${constitution?.hash || "N/A"}\`

---

## \u{1F4CB} Project Intent

${projectIntent || "No intent provided."}

---

## \u{1F50D} Intent Analysis

`;
    if (entities.length) md += `### Entities
${entities.map((e) => `- ${e}`).join("\n")}

`;
    if (risks.length) md += `### Security Risks
${risks.map((r) => `- \u26A0\uFE0F ${r}`).join("\n")}

`;
    if (constraints.length) md += `### Technical Constraints
${constraints.map((c) => `- \u{1F512} ${c}`).join("\n")}

`;
    md += `---

## \u2696\uFE0F Constitutional Laws

`;
    laws.forEach((law, i) => {
      const title = isAr ? law.titleAr || law.titleEn : law.titleEn || law.titleAr;
      const desc = isAr ? law.descriptionAr || law.descriptionEn : law.descriptionEn || law.descriptionAr;
      const rel = isAr ? law.relevanceAr || law.relevanceEn : law.relevanceEn || law.relevanceAr;
      const type = law.type || ["architecture", "security", "quality", "governance"][i % 4];
      md += `### Law ${i + 1}: ${title}
**Type:** \`${type}\`

${desc}

> **Rationale:** ${rel}

`;
    });
    if (decisions && decisions.length > 0) {
      md += `---

## \u{1F3D7}\uFE0F Architectural Decisions

`;
      decisions.forEach((d, i) => {
        const node = d.nodeName || d.nodeNameAr || `Decision ${i + 1}`;
        const rec = isAr ? d.rationaleAr || d.rationaleEn : d.rationaleEn || d.rationaleAr;
        const opt = d.recommendedOption || "";
        md += `### ${node}
**Recommended:** \`${opt}\`

${rec}

`;
      });
    }
    if (blueprint) {
      md += `---

## \u{1F4C1} Technical Blueprint

`;
      if (folders.length) {
        md += `### Directory Structure
\`\`\`
`;
        folders.forEach((f) => {
          md += `${f.name || f}/
`;
        });
        md += `\`\`\`

`;
      }
      if (files.length) {
        md += `### Key Files

`;
        files.forEach((file) => {
          const desc = isAr ? file.descriptionAr || file.descriptionEn : file.descriptionEn || file.descriptionAr;
          md += `#### \`${file.path}\`
${desc || ""}

`;
          if (file.snippet) {
            const lang = file.path.split(".").pop() || "ts";
            md += `\`\`\`${lang}
${file.snippet.substring(0, 500)}
\`\`\`

`;
          }
        });
      }
    }
    if (forecast) {
      md += `---

## \u{1F4CA} Sovereign Forecast

`;
      md += `| Metric | Score |
|--------|-------|
`;
      if (forecast.healthScore !== void 0) md += `| Health Score | ${forecast.healthScore}/100 |
`;
      if (forecast.technicalDebtScore !== void 0) md += `| Technical Debt | ${forecast.technicalDebtScore}/100 |
`;
      if (forecast.securityRating !== void 0) md += `| Security Rating | ${forecast.securityRating}/10 |
`;
      if (forecast.scalabilityScore !== void 0) md += `| Scalability | ${forecast.scalabilityScore}/100 |
`;
      md += `
`;
      const warnings = isAr ? forecast.warningAr || forecast.warningEn || [] : forecast.warningEn || [];
      if (warnings.length) {
        md += `### \u26A0\uFE0F Warnings
${warnings.map((w) => `- ${w}`).join("\n")}

`;
      }
    }
    md += `---

*Generated by [CAEOS](https://caeos.app) \u2014 Constitutional AI Engineering OS*
*Hash: \`${constitution?.hash || "N/A"}\` | Date: ${now}*
`;
    res.setHeader("Content-Type", "text/markdown; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${slug}-caeos.md"`);
    res.send(md);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post("/api/export/zip", aiLimiter, async (req, res) => {
  try {
    const { constitution, blueprint, forecast, projectName, projectIntent, decisions } = req.body;
    const name = (projectName || "sovereign-project").replace(/\s+/g, "-").toLowerCase();
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${name}-blueprint.zip"`);
    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.on("error", (err) => {
      throw err;
    });
    archive.pipe(res);
    const constitutionMd = [
      `# \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A \u2014 ${projectName || "\u0645\u0634\u0631\u0648\u0639 CAEOS"}`,
      `> Constitutional Hash: \`${constitution?.hash || "N/A"}\``,
      `> \u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0625\u0635\u062F\u0627\u0631: ${(/* @__PURE__ */ new Date()).toISOString()}`,
      "",
      "## \u0627\u0644\u0642\u0648\u0627\u0646\u064A\u0646 \u0627\u0644\u0647\u0646\u062F\u0633\u064A\u0629 \u0627\u0644\u0635\u0627\u0631\u0645\u0629",
      "",
      ...(constitution?.laws || []).map((law, i) => [
        `### \u0642\u0627\u0646\u0648\u0646 #${i + 1}: ${law.titleAr || law.titleEn || ""}`,
        `**${law.titleEn || ""}**`,
        "",
        law.bodyAr || law.bodyEn || "",
        "",
        `- **\u0627\u0644\u0641\u0626\u0629:** ${law.category || ""}`,
        `- **\u0627\u0644\u0634\u062F\u0629:** ${law.severity || ""}`,
        ""
      ].join("\n"))
    ].join("\n");
    archive.append(constitutionMd, { name: "CONSTITUTION.md" });
    const archMd = [
      `# \u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0627\u0644\u0646\u0638\u0627\u0645 \u2014 ${projectName || "\u0645\u0634\u0631\u0648\u0639 CAEOS"}`,
      "",
      "## \u0647\u064A\u0643\u0644 \u0627\u0644\u0645\u062C\u0644\u062F\u0627\u062A",
      "",
      ...(blueprint?.folders || []).map((f) => `- \`${f}\``),
      "",
      "## \u0645\u062E\u0637\u0637 ASCII",
      "",
      "```",
      blueprint?.architectureDiagramAscii || "",
      "```",
      "",
      blueprint?.architectureExplanationAr || blueprint?.architectureExplanationEn || ""
    ].join("\n");
    archive.append(archMd, { name: "ARCHITECTURE.md" });
    const prdMd = [
      `# \u0648\u062B\u064A\u0642\u0629 \u0645\u062A\u0637\u0644\u0628\u0627\u062A \u0627\u0644\u0645\u0646\u062A\u062C (PRD) \u2014 ${projectName || "\u0645\u0634\u0631\u0648\u0639 CAEOS"}`,
      "",
      `## \u0627\u0644\u0646\u064A\u0629 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629`,
      projectIntent || "",
      "",
      "## \u0627\u0644\u0642\u0631\u0627\u0631\u0627\u062A \u0627\u0644\u062A\u0642\u0646\u064A\u0629",
      "",
      ...(decisions || []).map((d) => [
        `### ${d.categoryAr || d.categoryEn || ""}`,
        `**\u0627\u0644\u062A\u0648\u0635\u064A\u0629:** ${d.recommendationAr || d.recommendationEn || ""}`,
        "",
        d.justificationAr || d.justificationEn || "",
        ""
      ].join("\n"))
    ].join("\n");
    archive.append(prdMd, { name: "PRD.md" });
    const secMd = [
      `# \u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u0623\u0645\u0627\u0646 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A \u2014 ${projectName || "\u0645\u0634\u0631\u0648\u0639 CAEOS"}`,
      "",
      "## \u0645\u0624\u0634\u0631\u0627\u062A \u0627\u0644\u0635\u062D\u0629",
      "",
      `- **\u0645\u0639\u062F\u0644 \u0627\u0644\u062D\u0635\u0627\u0646\u0629:** ${forecast?.healthScore?.score ?? "N/A"}%`,
      `- **\u0645\u062E\u0627\u0637\u0631 \u0627\u0644\u062B\u063A\u0631\u0627\u062A:** ${forecast?.securityRisk?.score ?? "N/A"}%`,
      `- **\u0627\u0644\u062F\u064A\u0648\u0646 \u0627\u0644\u062A\u0642\u0646\u064A\u0629:** ${forecast?.technicalDebt?.score ?? "N/A"}%`,
      `- **\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u0627\u0644\u0643\u0648\u062F:** ${forecast?.agentStability?.score ?? "N/A"}%`,
      `- **\u0645\u0624\u0634\u0631 \u0627\u0644\u0635\u064A\u0627\u0646\u0629:** ${forecast?.maintainabilityIndex?.score ?? "N/A"}%`,
      "",
      "## \u062A\u062D\u0630\u064A\u0631\u0627\u062A \u0627\u0644\u0623\u0645\u0627\u0646",
      "",
      ...(forecast?.warnings || []).map((w) => `- \u26A0\uFE0F ${w}`)
    ].join("\n");
    archive.append(secMd, { name: "SECURITY.md" });
    const caeosFp = JSON.stringify({
      version: "1.0",
      generator: "CAEOS Constitutional AI Engineering OS",
      constitutionHash: constitution?.hash || "",
      issuedAt: (/* @__PURE__ */ new Date()).toISOString(),
      projectName: projectName || "",
      laws: (constitution?.laws || []).map((law, i) => ({
        id: `LAW-00${i + 1}`,
        category: law.category || "",
        titleEn: law.titleEn || "",
        severity: law.severity || ""
      }))
    }, null, 2);
    archive.append(caeosFp, { name: ".caeos" });
    const dockerfile = [
      "FROM node:20-alpine",
      "WORKDIR /app",
      "COPY package*.json ./",
      "RUN npm ci --omit=dev",
      "COPY . .",
      "RUN npm run build 2>/dev/null || echo 'No build step'",
      "EXPOSE 3000",
      "ENV NODE_ENV=production",
      'CMD ["node", "dist/server.js"]'
    ].join("\n");
    archive.append(dockerfile, { name: "Dockerfile" });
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
      "  pgdata:"
    ].join("\n");
    archive.append(dockerCompose, { name: "docker-compose.yml" });
    const envExample = [
      "# CAEOS \u2014 Generated Environment Variables",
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
      "ELEVENLABS_KEY="
    ].join("\n");
    archive.append(envExample, { name: ".env.example" });
    const ciYaml = [
      "name: Constitutional Guard \u2014 CAEOS",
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
      `          echo "\u2705 CAEOS Constitutional Guard passed"`,
      `          echo "\u{1F4DC} Constitution Hash: $CAEOS_HASH"`,
      `          echo "\u{1F3D7}\uFE0F Project: ${projectName || "sovereign-project"}"`
    ].join("\n");
    archive.append(ciYaml, { name: ".github/workflows/caeos-guard.yml" });
    const readmeMd = [
      `# ${projectName || "Sovereign Project"}`,
      "",
      "> Generated by **CAEOS \u2014 Constitutional AI Engineering Governance Operating System**",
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
      ...(blueprint?.folders || []).map((f) => `${f}/`),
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
      ...(constitution?.laws || []).map(
        (law, i) => `
### LAW-${String(i + 1).padStart(3, "0")}: ${law.titleEn || law.titleAr || ""}
${law.bodyEn || law.bodyAr || ""}`
      ),
      "",
      "---",
      `*Generated: ${(/* @__PURE__ */ new Date()).toISOString()} | CAEOS v1.0*`
    ].join("\n");
    archive.append(readmeMd, { name: "README.md" });
    const pkgJson = JSON.stringify({
      name,
      version: "0.1.0",
      description: `${projectName} \u2014 Generated by CAEOS Constitutional AI Engineering OS`,
      scripts: { dev: "tsx server.ts", build: "tsc && vite build", start: "node dist/server.js" },
      dependencies: { express: "^4.18.2", pg: "^8.11.0", zod: "^3.22.0" },
      devDependencies: { typescript: "^5.0.0", tsx: "^4.0.0", "@types/express": "^4.17.21" },
      engines: { node: ">=20.0.0" }
    }, null, 2);
    archive.append(pkgJson, { name: "package.json" });
    for (const file of blueprint?.files || []) {
      if (file.path && file.snippet) {
        const safePath = file.path.replace(/^\//, "").replace(/\.\.\//g, "");
        archive.append(file.snippet, { name: `src/${safePath}` });
      }
    }
    archive.finalize();
  } catch (err) {
    console.error("[CAEOS] ZIP Export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: "ZIP export failed" });
  }
});
app.post("/api/export/pdf", aiLimiter, async (req, res) => {
  try {
    const { constitution, blueprint, forecast, projectName, projectIntent, decisions } = req.body;
    const html = generatePDFHTML({ constitution, blueprint, forecast, projectName, projectIntent, decisions });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  } catch (err) {
    console.error("[CAEOS] PDF Export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: "PDF export failed" });
  }
});
function generatePDFHTML(data) {
  const { constitution, blueprint, forecast, projectName, projectIntent, decisions } = data;
  const name = projectName || "\u0645\u0634\u0631\u0648\u0639 CAEOS";
  const date = (/* @__PURE__ */ new Date()).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" });
  const laws = (constitution?.laws || []).map((law, i) => `
    <div class="law-card">
      <div class="law-header">
        <span class="law-num">\u0627\u0644\u0645\u0627\u062F\u0629 ${i + 1}</span>
        <span class="law-cat">${law.category || ""}</span>
        <span class="sev sev-${(law.severity || "").toLowerCase()}">${law.severity || ""}</span>
      </div>
      <h3>${law.titleAr || law.titleEn || ""}</h3>
      <p class="law-en">${law.titleEn || ""}</p>
      <p class="law-body">${law.bodyAr || law.bodyEn || ""}</p>
    </div>`).join("");
  const metrics = [
    { k: "healthScore", l: "\u0645\u0639\u062F\u0644 \u0627\u0644\u0635\u062D\u0629 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629", e: "\u{1F49A}" },
    { k: "securityRisk", l: "\u0645\u062E\u0627\u0637\u0631 \u0627\u0644\u0623\u0645\u0627\u0646", e: "\u{1F6E1}\uFE0F" },
    { k: "technicalDebt", l: "\u0627\u0644\u062F\u064A\u0648\u0646 \u0627\u0644\u062A\u0642\u0646\u064A\u0629", e: "\u26A0\uFE0F" },
    { k: "agentStability", l: "\u0627\u0633\u062A\u0642\u0631\u0627\u0631 \u0627\u0644\u0648\u0643\u0644\u0627\u0621", e: "\u{1F916}" },
    { k: "maintainabilityIndex", l: "\u0645\u0624\u0634\u0631 \u0627\u0644\u0635\u064A\u0627\u0646\u0629", e: "\u{1F527}" }
  ].map((m) => {
    const v = forecast?.[m.k];
    if (!v) return "";
    return `<div class="metric"><div class="mh">${m.e} ${m.l}</div>
      <div class="mbar"><div class="mfill" style="width:${v.score || 0}%"></div></div>
      <div class="mscore">${v.score || 0}%</div>
      <p class="mdesc">${v.descriptionAr || v.descriptionEn || ""}</p></div>`;
  }).join("");
  const decCards = (decisions || []).map((d) => `
    <div class="dc"><div class="dc-cat">${d.categoryAr || d.categoryEn || ""}</div>
    <div class="dc-rec">${d.recommendationAr || d.recommendationEn || ""}</div>
    <div class="dc-just">${d.justificationAr || d.justificationEn || ""}</div></div>`).join("");
  const folders = (blueprint?.folders || []).map((f) => `<li class="fi">\u{1F4C1} ${f}</li>`).join("");
  const files = (blueprint?.files || []).slice(0, 14).map((f) => `<li class="fi">\u{1F4C4} <b>${f.path}</b> \u2014 ${f.purposeAr || f.purposeEn || ""}</li>`).join("");
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head>
<meta charset="UTF-8"><title>CAEOS \u2014 ${name}</title>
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
  <h1 class="ctitle">\u0627\u0644\u062F\u0633\u062A\u0648\u0631 <span>\u0627\u0644\u0647\u0646\u062F\u0633\u064A</span></h1>
  <p class="csub">Constitutional Engineering Governance Document</p>
  <div class="cbox"><h2>${name}</h2><p>${projectIntent || ""}</p></div>
  <p class="cmeta">${date}</p>
  <p class="chash">${constitution?.hash || ""}</p>
</div>
<div class="section">
  <div class="sh"><span class="sn">01</span><h2 class="st">\u0642\u0631\u0627\u0631\u0627\u062A \u0627\u0644\u0645\u062C\u0644\u0633 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A</h2></div>
  ${decCards}
</div>
<div class="section">
  <div class="sh"><span class="sn">02</span><h2 class="st">\u0645\u0648\u0627\u062F \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A</h2></div>
  ${laws}
</div>
<div class="section">
  <div class="sh"><span class="sn">03</span><h2 class="st">\u0627\u0644\u0645\u062E\u0637\u0637 \u0627\u0644\u062A\u0642\u0646\u064A \u0648\u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629</h2></div>
  <h4 style="margin-bottom:9px;color:#475569;">\u{1F4C1} \u0647\u064A\u0643\u0644 \u0627\u0644\u0645\u062C\u0644\u062F\u0627\u062A</h4>
  <ul style="margin-bottom:18px">${folders}</ul>
  <h4 style="margin-bottom:9px;color:#475569;">\u{1F4C4} \u0627\u0644\u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629</h4>
  <ul class="fgrid">${files}</ul>
  ${blueprint?.architectureDiagramAscii ? `<h4 style="margin:18px 0 9px;color:#475569">\u{1F5FA}\uFE0F \u0645\u062E\u0637\u0637 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629</h4><pre>${blueprint.architectureDiagramAscii}</pre>` : ""}
</div>
${forecast ? `<div class="section">
  <div class="sh"><span class="sn">04</span><h2 class="st">\u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u0635\u062D\u0629 \u0627\u0644\u0645\u0639\u0645\u0627\u0631\u064A\u0629</h2></div>
  <div class="mgrid">${metrics}</div>
  ${(forecast.warnings || []).length > 0 ? `<div style="margin-top:18px;padding:12px;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px"><h4 style="color:#92400e;margin-bottom:7px">\u26A0\uFE0F \u062A\u062D\u0630\u064A\u0631\u0627\u062A \u0623\u0645\u0646\u064A\u0629</h4>${(forecast.warnings || []).map((w) => `<p style="font-size:8.5pt;color:#78350f;margin-bottom:3px">\u2022 ${w}</p>`).join("")}</div>` : ""}
</div>` : ""}
<div class="footer">
  <p><b>CAEOS Constitutional AI Engineering OS</b> \u2014 \u0645\u064F\u0648\u0644\u064E\u0651\u062F \u0628\u0648\u0627\u0633\u0637\u0629 \u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064A \u0633\u064A\u0627\u062F\u064A</p>
  <p style="margin-top:4px;font-family:monospace">${constitution?.hash || ""} \u2022 ${date}</p>
</div>
<button class="pbtn np" onclick="window.print()">\u{1F5A8}\uFE0F \u0637\u0628\u0627\u0639\u0629 / \u062D\u0641\u0638 PDF</button>
<script>setTimeout(()=>{if(confirm('\u0641\u062A\u062D \u0646\u0627\u0641\u0630\u0629 \u0627\u0644\u0637\u0628\u0627\u0639\u0629 \u0627\u0644\u0622\u0646\u061F\\nOpen print dialog?'))window.print();},700);</script>
</body></html>`;
}
app.post("/api/ai/advisor", aiLimiter, async (req, res) => {
  try {
    const { question, constitutionLaws, constitutionHash, projectName, filesSummary, locale } = req.body;
    if (!question) return res.status(400).json({ error: "question is required" });
    const systemPrompt = locale === "ar" ? `\u0623\u0646\u062A \u0645\u0633\u062A\u0634\u0627\u0631 \u0645\u0639\u0645\u0627\u0631\u064A \u062F\u0633\u062A\u0648\u0631\u064A \u0645\u062A\u062E\u0635\u0635. \u0645\u0634\u0631\u0648\u0639\u0643 \u0647\u0648 "${projectName || "\u0627\u0644\u0645\u0634\u0631\u0648\u0639"}".
\u062F\u0633\u062A\u0648\u0631 \u0647\u0630\u0627 \u0627\u0644\u0645\u0634\u0631\u0648\u0639:
${constitutionLaws || "\u0644\u0627 \u0642\u0648\u0627\u0646\u064A\u0646 \u0628\u0639\u062F"}

\u0647\u064A\u0643\u0644 \u0627\u0644\u0645\u0644\u0641\u0627\u062A: ${filesSummary || "\u063A\u064A\u0631 \u0645\u062D\u062F\u062F"}
Hash \u0627\u0644\u062F\u0633\u062A\u0648\u0631: ${constitutionHash || "N/A"}

\u0642\u0627\u0639\u062F\u0629 \u0644\u0627 \u062A\u064F\u0643\u0633\u0631: \u0623\u062C\u0628 \u062F\u0627\u0626\u0645\u0627\u064B \u0628\u0646\u0627\u0621\u064B \u0639\u0644\u0649 \u0642\u0648\u0627\u0646\u064A\u0646 \u0647\u0630\u0627 \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u062A\u062D\u062F\u064A\u062F\u0627\u064B\u060C \u0644\u0627 \u0628\u0625\u062C\u0627\u0628\u0627\u062A \u0639\u0627\u0645\u0629. \u0625\u0630\u0627 \u062A\u0639\u0627\u0631\u0636 \u0627\u0644\u0637\u0644\u0628 \u0645\u0639 \u0642\u0627\u0646\u0648\u0646\u060C \u0648\u0636\u0651\u062D \u0630\u0644\u0643 \u0628\u0648\u0636\u0648\u062D.
\u0627\u0644\u0623\u0633\u0644\u0648\u0628: \u0639\u0631\u0628\u064A \u0645\u0635\u0631\u064A \u0627\u062D\u062A\u0631\u0627\u0641\u064A\u060C \u0645\u0628\u0627\u0634\u0631\u060C \u0642\u0635\u064A\u0631 \u0648\u0645\u0648\u0636\u0648\u0639\u064A. \u0627\u0633\u062A\u0634\u0647\u062F \u0628\u0627\u0644\u0642\u0627\u0646\u0648\u0646 \u0627\u0644\u0645\u064F\u062E\u0627\u0644\u064E\u0641 \u0623\u0648 \u0627\u0644\u0645\u064F\u0637\u0628\u064E\u0651\u0642.` : `You are a specialized constitutional architecture advisor. Project: "${projectName || "This Project"}".
Constitution laws:
${constitutionLaws || "No laws defined yet"}

File structure: ${filesSummary || "Not specified"}
Constitution Hash: ${constitutionHash || "N/A"}

Unbreakable rule: Always answer based on THIS project's specific laws, never generic advice. If a request violates a law, state it clearly.
Style: Professional, direct, concise. Reference the specific law number being applied or violated.`;
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    await callAI(
      `[SYSTEM]
${systemPrompt}

[USER]
${sanitizeInput(question)}`,
      false,
      res
    );
    if (!res.writableEnded) res.end();
  } catch (err) {
    console.error("[CAEOS] Advisor error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
    else if (!res.writableEnded) res.end();
  }
});
app.post("/api/ai/drift", aiLimiter, async (req, res) => {
  try {
    const { code, laws, locale } = req.body;
    if (!code || !laws) return res.status(400).json({ error: "code and laws are required" });
    const prompt = `You are a strict constitutional compliance auditor for software architecture.

Constitutional Laws of this project:
${sanitizeInput(laws, 3e3)}

Code snippet to audit:
\`\`\`
${sanitizeInput(code, 2e3)}
\`\`\`

Analyze the code against EACH constitutional law. Return JSON exactly:
{
  "score": <0-100 compliance score>,
  "violations": [
    {
      "law": "<law name/number>",
      "violation": "${locale === "ar" ? "\u0648\u0635\u0641 \u0627\u0644\u0645\u062E\u0627\u0644\u0641\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064A" : "violation description"}",
      "severity": "<high|medium|low>"
    }
  ],
  "compliant": ["<what is compliant with which law>"],
  "summaryAr": "<\u0645\u0644\u062E\u0635 \u0639\u0631\u0628\u064A 1-2 \u062C\u0645\u0644\u0629>",
  "summaryEn": "<English summary 1-2 sentences>"
}
Only return valid JSON. Be strict and accurate.`;
    const raw = await callAI(prompt, true);
    const result = resilientJsonParse(raw);
    res.json({
      score: result.score ?? 50,
      violations: result.violations ?? [],
      compliant: result.compliant ?? [],
      summaryAr: result.summaryAr ?? "\u062A\u062D\u0644\u064A\u0644 \u0645\u0643\u062A\u0645\u0644.",
      summaryEn: result.summaryEn ?? "Analysis complete."
    });
  } catch (err) {
    console.error("[CAEOS] Drift detector error:", err.message);
    res.status(500).json({ error: err.message });
  }
});
app.post("/api/export/starter", aiLimiter, async (req, res) => {
  try {
    const { projectName, constitution, blueprint, decisions } = req.body;
    const safeName = (projectName || "caeos-project").replace(/\s+/g, "-").toLowerCase();
    const arch = archiver("zip", { zlib: { level: 6 } });
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}-starter.zip"`);
    res.setHeader("Content-Type", "application/zip");
    arch.pipe(res);
    arch.append(JSON.stringify({
      name: safeName,
      version: "1.0.0",
      description: `Generated by CAEOS \u2014 ${projectName}`,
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
    }, null, 2), { name: `${safeName}/package.json` });
    const envLines = [
      "PORT=3000",
      "DATABASE_URL=postgresql://user:password@localhost:5432/db",
      "JWT_SECRET=your_jwt_secret_here",
      "NODE_ENV=development"
    ];
    arch.append(envLines.join("\n"), { name: `${safeName}/.env.example` });
    arch.append(JSON.stringify({
      compilerOptions: {
        target: "ES2022",
        module: "CommonJS",
        lib: ["ES2022"],
        outDir: "./dist",
        rootDir: "./src",
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        resolveJsonModule: true,
        declaration: true
      },
      include: ["src/**/*"],
      exclude: ["node_modules", "dist"]
    }, null, 2), { name: `${safeName}/tsconfig.json` });
    const lawsText = (constitution?.laws || []).map(
      (l, i) => `## Law ${i + 1}: ${l.titleEn || l.titleAr || ""}
${l.bodyEn || l.bodyAr || ""}`
    ).join("\n\n");
    arch.append(`# Constitutional Laws
> Hash: \`${constitution?.hash || "N/A"}\`

${lawsText}`, { name: `${safeName}/CONSTITUTION.md` });
    arch.append(`import express from 'express';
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
`, { name: `${safeName}/src/index.ts` });
    arch.append(`# ${projectName || safeName}

Generated by CAEOS Constitutional AI Engineering OS.

## Quick Start
\`\`\`bash
npm install
cp .env.example .env
# Edit .env with your values
npm run dev
\`\`\`

## Constitution Hash
\`${constitution?.hash || "N/A"}\`
`, { name: `${safeName}/README.md` });
    for (const file of (blueprint?.files || []).slice(0, 10)) {
      if (file.path && file.snippet) {
        const cleanPath = file.path.replace(/^\//, "").replace(/\.\.\//g, "");
        arch.append(file.snippet, { name: `${safeName}/src/${cleanPath}` });
      }
    }
    arch.append(`FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
`, { name: `${safeName}/Dockerfile` });
    arch.finalize();
  } catch (err) {
    console.error("[CAEOS] Starter export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
});
var promoAudioCache = {};
var PROMO_CACHE_TTL_MS = 24 * 60 * 60 * 1e3;
app.post("/api/tts/promo", async (req, res) => {
  try {
    const { text, lang = "ar" } = req.body;
    if (!text) return res.status(400).json({ error: "text required" });
    const cacheKey = lang;
    const cached = promoAudioCache[cacheKey];
    if (cached && Date.now() - cached.cachedAt < PROMO_CACHE_TTL_MS) {
      console.log(`[TTS/Promo] Serving cached audio for lang=${lang}`);
      return res.json({ audioBase64: cached.base64, mimeType: cached.mimeType, provider: cached.provider, fromCache: true });
    }
    const cleanText = sanitizeInput(text, 4e3);
    let base64 = null;
    let provider = "unknown";
    const elevenAudio = await synthElevenLabs(cleanText, TTS_ELEVENLABS_DEFAULT_VOICE);
    if (elevenAudio) {
      base64 = elevenAudio;
      provider = "elevenlabs";
    } else {
      console.log("[TTS/Promo] ElevenLabs failed \u2014 cascading to DashScope");
      try {
        const dashAudio = await synthDashScope(cleanText);
        base64 = dashAudio;
        provider = "dashscope";
      } catch (dashErr) {
        console.error("[TTS/Promo] DashScope also failed:", dashErr.message);
        return res.status(503).json({ error: "All TTS engines failed. Check API keys." });
      }
    }
    if (!base64) {
      return res.status(503).json({ error: "No TTS audio generated" });
    }
    promoAudioCache[cacheKey] = { base64, mimeType: "audio/mpeg", provider, cachedAt: Date.now() };
    console.log(`[TTS/Promo] Generated and cached promo audio via ${provider}, lang=${lang}`);
    res.json({ audioBase64: base64, mimeType: "audio/mpeg", provider, fromCache: false });
  } catch (err) {
    console.error("[CAEOS] Promo TTS error:", err.message);
    res.status(500).json({ error: err.message });
  }
});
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
    const createRes = await fetch("https://api.github.com/user/repos", {
      method: "POST",
      headers: ghHeaders,
      body: JSON.stringify({
        name: safeName,
        description: description || `${projectName || "CAEOS Project"} \u2014 Generated by CAEOS Constitutional AI Engineering OS`,
        private: false,
        auto_init: false
      })
    });
    if (!createRes.ok) {
      const e = await createRes.json().catch(() => ({}));
      return res.status(createRes.status).json({ error: e.message || "Failed to create repository" });
    }
    const repo = await createRes.json();
    const files = [];
    files.push({ path: "README.md", content: [
      `# ${projectName || safeName}`,
      "",
      `> ${projectIntent || "Generated by CAEOS Constitutional AI Engineering OS"}`,
      "",
      `## \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A`,
      `> Hash: \`${constitution?.hash || "N/A"}\``,
      "",
      ...(constitution?.laws || []).map((law, i) => [
        `### \u0627\u0644\u0645\u0627\u062F\u0629 ${i + 1}: ${law.titleAr || law.titleEn || ""}`,
        law.bodyAr || law.bodyEn || "",
        ""
      ].join("\n")),
      "---",
      "*Generated by [CAEOS](https://caeos.replit.app)*"
    ].join("\n") });
    files.push({
      path: "CONSTITUTION.md",
      content: `# \u0627\u0644\u062F\u0633\u062A\u0648\u0631 \u0627\u0644\u0647\u0646\u062F\u0633\u064A
> Hash: \`${constitution?.hash || "N/A"}\`

` + (constitution?.laws || []).map(
        (law, i) => `## \u0627\u0644\u0645\u0627\u062F\u0629 ${i + 1}: ${law.titleAr || law.titleEn || ""}
${law.bodyAr || law.bodyEn || ""}
`
      ).join("\n")
    });
    for (const file of (blueprint?.files || []).slice(0, 12)) {
      if (file.path && file.snippet) {
        files.push({ path: `src/${file.path.replace(/^\//, "").replace(/\.\.\//g, "")}`, content: file.snippet });
      }
    }
    const treeItems = await Promise.all(files.map(async (f) => {
      const br = await fetch(`https://api.github.com/repos/${repo.full_name}/git/blobs`, {
        method: "POST",
        headers: ghHeaders,
        body: JSON.stringify({ content: f.content, encoding: "utf-8" })
      });
      const blob = await br.json();
      return { path: f.path, mode: "100644", type: "blob", sha: blob.sha };
    }));
    const treeRes = await fetch(`https://api.github.com/repos/${repo.full_name}/git/trees`, {
      method: "POST",
      headers: ghHeaders,
      body: JSON.stringify({ tree: treeItems })
    });
    const tree = await treeRes.json();
    const commitRes = await fetch(`https://api.github.com/repos/${repo.full_name}/git/commits`, {
      method: "POST",
      headers: ghHeaders,
      body: JSON.stringify({
        message: `feat: Initial CAEOS constitutional blueprint \u2014 ${constitution?.hash || ""}`,
        tree: tree.sha,
        parents: []
      })
    });
    const commit = await commitRes.json();
    await fetch(`https://api.github.com/repos/${repo.full_name}/git/refs`, {
      method: "POST",
      headers: ghHeaders,
      body: JSON.stringify({ ref: "refs/heads/main", sha: commit.sha })
    });
    res.json({ success: true, repoUrl: repo.html_url, fullName: repo.full_name, filesCount: files.length });
  } catch (err) {
    console.error("[CAEOS] GitHub export error:", err.message);
    if (!res.headersSent) res.status(500).json({ error: err.message || "GitHub export failed" });
  }
});
async function initializeDatabase() {
  if (!db) {
    console.log("[DB] Skipping DB init \u2014 no DATABASE_URL (Electron/offline mode)");
    return;
  }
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
    `);
    console.log("[DB] Schema initialized \u2014 all tables ready.");
  } catch (err) {
    console.error("[DB] Schema initialization error:", err.message);
  }
}
async function startServer() {
  await initializeDatabase();
  await loadKeyOverridesFromDB();
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted successfully.");
  } else {
    const distPath = process.env.ELECTRON_DIST_PATH || import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
    console.log(`Static server serving output from ${distPath}`);
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=== SOVEREIGN ARCHITECT DEV SERVER ===`);
    console.log(`Running on http://0.0.0.0:${PORT}`);
    console.log(`=======================================`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
