---
name: CAEOS TTS Cascade
description: كيف يعمل نظام TTS cascade وأسباب اختياراته
---

# CAEOS TTS Smart Cascade

## الترتيب: Google → ElevenLabs → DashScope → Browser

## Google TTS
- URL: `https://texttospeech.googleapis.com/v1/text:synthesize`
- المشكلة الشائعة: API key يحتاج تفعيل "Cloud Text-to-Speech API" في Google Cloud Console
- Cascade يحدث عند: أي `!resp.ok`

## ElevenLabs
- Voice الصحيح: Adam `pNInz6obpgDQGcFmaJgB` (Daniel محذوف من المنصة)
- يجب أن تُعيد الدالة `null` (لا `throw`) عند أي خطأ حتى يستمر الـ cascade
- 402 = رصيد منتهٍ (طبيعي إن لم يُشحن الحساب)

## DashScope CosyVoice
- **النقطة الحرجة**: يجب استخدام native API، ليس OpenAI-compatible `/audio/speech`
- URL الصحيح: `https://dashscope-intl.aliyuncs.com/api/v1/services/aigc/text-to-speech/generation`
- Headers إلزامية: `X-DashScope-Async: disable`
- Body: `{ model: "cosyvoice-v1", input: { text }, parameters: { voice, format, sample_rate } }`
- Response: `data.output.audio` — قد يكون base64 أو URL (يُنزَّل لو URL)

**Why:** الـ OpenAI-compatible path `/audio/speech` تُعيد 404 في DashScope — الـ audio endpoint ليس ضمن compatible mode.

**How to apply:** عند أي تعديل على TTS، تحقق أولاً من الـ URL وأنه native وليس compatible-mode.
