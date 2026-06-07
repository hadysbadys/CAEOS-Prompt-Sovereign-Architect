# CAEOS — خطة التطوير V5 | يونيو 2026

## الأولويات (8 تحسينات بالترتيب)

### T1: Pipeline State Persistence [CRITICAL UX]
**الملفات:** src/App.tsx
- useEffect يحفظ كل state في localStorage عند كل تغيير
- عند mount: تحقق من saved state + عرض banner استكمال
- مفتاح التخزين: `caeos_pipeline_session`

### T2: Intent Quality Validator [HIGH UX]
**الملفات:** src/components/IntentComposer.tsx
- حد أدنى 30 حرف
- مقياس جودة 0-100 (length + keywords + technical terms)
- زر "✨ حسّن النية" يُرسل لـ `/api/ai/enhance-intent`
- عرض character count ديناميكي

### T3: Template Galaxy (20 قالب منظّم) [HIGH VALUE]
**الملفات:** src/components/QuickTemplates.tsx
- إضافة 8 قوالب جديدة (Healthcare, GovTech, Startup categories)
- بحث real-time
- Card grid بـ category badges
- Preview snippet لكل قالب

### T4: Constitution Strength Gauge [VISUAL]
**الملفات:** src/components/ConstitutionStrengthMeter.tsx (جديد)
- يُحسب client-side من constitution.laws
- 4 عوامل: completeness + security + architecture + governance
- CSS animated gauge
- يُدرج في App.tsx بعد توليد الدستور

### T5: Smart New Project Button [UX]
**الملفات:** src/App.tsx
- زر "＋ مشروع جديد" في الهيدر
- Dialog: "حفظ الحالي؟" → يُرسل لـ DB ثم يُصفي الحالة
- مع animation reset

### T6: Per-Stage Progress Labels [POLISH]
**الملفات:** src/App.tsx
- تسميات مُفصَّلة لكل stage بدل "جاري التحليل..."
- 6 رسائل متدرجة لكل مرحلة تتغير كل 2 ثانية

### T7: Enhance AI Endpoint (/api/ai/enhance-intent) [NEW]
**الملفات:** server.ts
- يأخذ raw intent ويُولّد نسخة محسّنة
- يُضيف context تقني + scope + constraints
- يُعيد: enhanced + score + reasoning

### T8: Build + ZIP

---

## الجدول الزمني
- T1-T2: الأهم → تنفيذ فوري
- T3-T4: ثورية → تنفيذ فوري
- T5-T7: تحسينات → تنفيذ فوري
- T8: بناء ZIP → نهاية الجلسة
