---
name: CAEOS Browser TTS Removed
description: Browser TTS (SpeechSynthesis) أُلغي نهائياً من SovereignVoiceNarrator — فقط cloud engines
---

## القرار
`handlePlayBrowser` و `utteranceRef` و `isSupported` state حُذفت جميعها من `SovereignVoiceNarrator.tsx`.

## النهج الحالي
- `handlePlay` يستدعي `playPremiumTTS` دائماً (بلا استثناء)
- عند فشل cloud TTS: يُعرض `ttsError` state (banner أحمر قابل للإغلاق)
- لا fallback للمتصفح على الإطلاق

**Why:** صوت المتصفح كان يُربك المستخدمين (جودة منخفضة، لهجة مختلفة) ويُخفي أخطاء cloud TTS الفعلية بدلاً من إظهارها.

**How to apply:** أي إضافة مستقبلية لـ TTS يجب أن تكون cloud endpoint في `/api/tts` — لا استخدام لـ `window.speechSynthesis` أبداً.

## إعدادات TTS في الـ Settings Modal
4 خيارات فقط: `auto`, `google`, `elevenlabs`, `dashscope` — لا `browser`.
