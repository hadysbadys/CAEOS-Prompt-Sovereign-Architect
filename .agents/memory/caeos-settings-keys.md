---
name: CAEOS Settings Keys Complete
description: Full list of API key fields in settings system and where to add a new one
---

## المفاتيح الحالية (5 مفاتيح)
| Field | المتغير في server.ts | Env Fallback |
|-------|---------------------|-------------|
| `dashscopeApiKeyOverride` | `DASHSCOPE_API_KEY` | `DASHSCOPE_API_KEY` |
| `geminiApiKeyOverride` | `GEMINI_API_KEY_OVERRIDE` | `GEMINI_API_KEY` |
| `googleTtsKeyOverride` | `TTS_GOOGLE_KEY` | `GOOGLE_TTS_KEY` |
| `elevenLabsKeyOverride` | `TTS_ELEVENLABS_KEY` | `ELEVENLABS_KEY` |
| `githubTokenOverride` | `GITHUB_TOKEN_OVERRIDE` | `GITHUB_TOKEN` |

## إضافة مفتاح جديد — 4 خطوات إلزامية في server.ts
1. **المتغير**: `let MY_KEY: string = process.env.MY_ENV || "";`
2. **loadKeyOverridesFromDB**: `if (local.myKeyOverride) MY_KEY = local.myKeyOverride;` (مرتين: local + DB)
3. **keyFields array** في POST /api/settings: أضف `"myKeyOverride"`
4. **reload block** في POST /api/settings: `if (merged.myKeyOverride) MY_KEY = merged.myKeyOverride; else MY_KEY = process.env.MY_ENV || "";`

**وفي App.tsx:**
- أضف `myKeyOverride: ""` و `hasMyKey: false` في DEFAULT_SETTINGS
- أضف entry في مصفوفة الـ keys في Settings modal (سطر ~3401)
- أضف `hasMyKey` في masked object في GET /api/settings

**Why:** أي مفتاح يغيب من أحد هذه الأماكن يعمل عند startup ولكن يُفقد عند التحديث عبر الواجهة
