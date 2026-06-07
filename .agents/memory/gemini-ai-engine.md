---
name: CAEOS Gemini AI Engine
description: كيفية عمل Gemini AI كمحرك fallback للخط الدستوري في CAEOS
---

## القاعدة
`callAI()` هو المدخل الموحد لكل AI endpoints — يجرب Qwen أولاً ثم Gemini.

## التسلسل
1. `isQwenAvailable()` → `callQwen()` (يحتاج DASHSCOPE_API_KEY)
2. عند فشل Qwen → `callGemini()` (يحتاج GEMINI_API_KEY)
3. عند فشل كليهما → exception → catch block → `sendSSEFallback()` simulation

## Gemini models بالأولوية
`["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"]`
يُجرَّب كل model تلقائياً عند 429 أو 503.

## حصة GEMINI_API_KEY
- Text generation API (generateContent) منفصلة تماماً عن TTS API (gemini-2.5-flash-preview-tts)
- Free tier: ~15 RPM لكل model — إذا وصل 429، ينتقل للـ model التالي
- إذا استُنزفت كل الـ models → fallback simulation تلقائي

## DASHSCOPE_API_KEY
- قد تكون محفوظة في DB settings (dashscopeApiKeyOverride) من جلسة سابقة
- تُحمَّل من DB عند startup → تجعل `isQwenAvailable()` = true حتى بدون env variable
- تستخدم workspace endpoint محظور (403) → cascade يعمل تلقائياً

**Why:** GEMINI_API_KEY متوفر في Replit Secrets — يجعل الخط الدستوري يعمل بدون DASHSCOPE

**How to apply:** لا تستخدم `callQwen()` مباشرة في endpoints جديدة — استخدم دائماً `callAI()`
