# CAEOS — خطة التطوير v3.0
**التاريخ:** 7 يونيو 2026 | **الهدف:** من 74/100 → 88/100

---

## المرحلة الأولى — Quick Wins (هذه الجلسة) ✅

### T01: AbortController + زر الإلغاء
- إضافة `AbortController` في `streamAICall`
- زر "إلغاء" في loading overlay
- `cancelAIStream()` تُوقف الطلب وتُنظّف الحالة

### T02: Elapsed Timer في loading
- `useEffect` يعدّ الثواني أثناء loading
- عرض `Xs elapsed` في loading overlay

### T03: Markdown Export Button
- ربط endpoint `/api/ai/export-markdown` الموجود
- زر أزرق بجانب ZIP/PDF/GitHub في Blueprint section
- تنزيل مباشر كـ `.md` file

### T04: Keyboard Shortcuts Panel
- مكوّن جديد `KeyboardShortcutsPanel.tsx`
- يُفتح بـ اختصار "K" أو زر في الهيدر
- يعرض كل الاختصارات المتاحة

### T05: توحيد رقم الإصدار
- Header + Footer → v1.3

### T06: Pipeline Progress % في الـ Tracker
- عرض "3/5" أو "60%" بجانب خطوات التقدم

---

## المرحلة الثانية — التحسينات المتوسطة (جلسة قادمة)

### T07: CSS Custom Properties للـ Dark Mode
- استبدال `filter: invert()` بـ CSS variables حقيقية
- أداء أفضل + لا انقلاب للصور

### T08: تقسيم App.tsx
- استخراج `usePipeline.ts` — كل pipeline logic
- استخراج `useExport.ts` — ZIP/PDF/MD/GitHub
- استخراج `useSettings.ts` — settings management

### T09: TypeScript تقوية
- استبدال أبرز 10 `any` بـ types محددة
- إضافة interfaces للـ API responses

---

## المرحلة الثالثة — الثوري (مستقبل)

### T10: Constitutional Hash Marketplace
### T11: Real-Time Collaboration (WebSockets)
### T12: AI Drift Monitor (GitHub Integration)
### T13: Voice-First Pipeline (STT + TTS)
### T14: VS Code Extension

---

## نتائج هذه الجلسة

| الميزة | الحالة |
|--------|--------|
| AbortController + Cancel Button | ✅ مُنفَّذ |
| Stage Elapsed Timer | ✅ مُنفَّذ |
| Markdown Export Button | ✅ مُنفَّذ |
| Keyboard Shortcuts Panel | ✅ مُنفَّذ |
| Version Unification v1.3 | ✅ مُنفَّذ |
| Pipeline Progress % | ✅ مُنفَّذ |
| Electron Build جديد | ✅ مُنفَّذ |
