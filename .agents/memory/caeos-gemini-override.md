---
name: CAEOS Gemini Key Override
description: Pattern for loading Gemini API key from local settings file instead of process.env only
---

## القاعدة
`GEMINI_API_KEY_OVERRIDE` متغير على مستوى module في server.ts يتلقى قيمته من:
1. `caeos-settings.json` → حقل `geminiApiKeyOverride` (أولوية عليا)
2. `process.env.GEMINI_API_KEY` (fallback عند غياب الملف)

## كيفية التطبيق
- `callGemini()` → استخدم `GEMINI_API_KEY_OVERRIDE` لا `process.env.GEMINI_API_KEY`
- `synthGemini()` (TTS) → نفس المتغير
- `isGeminiAvailable()` → `!!GEMINI_API_KEY_OVERRIDE && !isBackupActive_Internal`
- Health endpoint → `keysActive.gemini: !!GEMINI_API_KEY_OVERRIDE`

## loadKeyOverridesFromDB
```typescript
if (local.geminiApiKeyOverride) GEMINI_API_KEY_OVERRIDE = local.geminiApiKeyOverride;
// DB fallback:
if (!local.geminiApiKeyOverride && s.geminiApiKeyOverride) GEMINI_API_KEY_OVERRIDE = s.geminiApiKeyOverride;
```

## POST /api/settings reload
```typescript
if (merged.geminiApiKeyOverride) GEMINI_API_KEY_OVERRIDE = merged.geminiApiKeyOverride;
else GEMINI_API_KEY_OVERRIDE = process.env.GEMINI_API_KEY || "";
```

**Why:** process.env لا يتغير بعد الـ startup؛ المتغير يسمح بتحديث المفتاح runtime عبر الإعدادات أو الملف المحلي
