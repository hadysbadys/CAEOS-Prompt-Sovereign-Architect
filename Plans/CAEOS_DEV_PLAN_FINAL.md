# CAEOS — خطة التطوير النهائية الثورية
## يونيو 2026 — التنفيذ الفوري

---

## Phase A — إصلاح محرك الذكاء الاصطناعي (CRITICAL — 30 دقيقة)

### A1: إضافة callGemini() كمحرك AI رئيسي
- نموذج: gemini-2.0-flash-exp
- دعم JSON mode و Streaming SSE
- fallback شفاف من Qwen → Gemini → Simulation

### A2: تحديث isAIAvailable()
- يتحقق من DASHSCOPE_API_KEY أو GEMINI_API_KEY
- يعرض المحرك النشط في /api/health

### A3: تحديث جميع AI endpoints
- كل endpoint يجرب Qwen أولاً ثم Gemini
- Streaming يعمل لكلا المحركين

---

## Phase B — Quick Templates Library (45 دقيقة)

### B1: مكوّن QuickTemplates.tsx
- 8 قوالب: Fintech/Lending، Marketplace، SaaS، E-Commerce، Mobile App، AI System، Internal Tool، API Platform
- كل قالب: اسم + نوع + intent جاهز
- زر "استخدم هذا القالب" يملأ الـ IntentComposer

### B2: تكامل مع App.tsx
- زر "📋 قوالب سريعة" في Hero Section
- Modal يعرض القوالب بأيقونات ملونة

---

## Phase C — Live AI Status Widget (20 دقيقة)

### C1: مكوّن AIStatusBadge.tsx
- يعرض في الهيدر: أي محرك AI نشط (Gemini / Qwen / Simulation)
- يعرض حالة TTS: Gemini Vox ✅
- لون مختلف لكل حالة: أخضر/برتقالي/أحمر

---

## Phase D — تحسينات UI/UX (30 دقيقة)

### D1: Project Search & Filter في قائمة المشاريع
### D2: Constitution JSON Export زر جديد
### D3: تحسين رسائل الخطأ لتكون أكثر وضوحاً
### D4: Responsive improvements للشاشات الصغيرة

---

## Phase E — بناء Windows Executable (20 دقيقة)
- بناء Vite frontend
- Bundle server مع Gemini integration
- electron-builder Windows ZIP
- رفع الملف للمستخدم

---

## الجدول الزمني الإجمالي: ~2.5 ساعة
## الهدف: من 74/100 إلى 92/100
