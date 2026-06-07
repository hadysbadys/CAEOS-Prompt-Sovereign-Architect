# CAEOS — خطة التطوير v5.0
**التاريخ:** 7 يونيو 2026 | **الهدف:** v1.4 → v1.5 · 92/100

---

## المرحلة 1 — Constitution as Code (هذه الجلسة) ✅

### T01: Export .cursorrules (Cursor AI)
- دالة `exportCursorRules()` في Frontend — بدون API
- تُصدّر `constitution.laws` كـ Cursor rules file
- يُفعَّل من قائمة التصدير الموحدة
- **القيمة:** يجعل CAEOS أداة يومية لأي مطور يستخدم Cursor

### T02: Export Copilot Instructions
- دالة `exportCopilotInstructions()` — بدون API
- تُصدّر `CAEOS-copilot-instructions.md`
- تشمل: Context + Laws + Technical Stack + Anti-patterns

### T03: Export Command Center (لوحة موحدة)
- زر 📤 في الهيدر
- Modal يجمع: ZIP · PDF · Markdown · JSON · .cursorrules · Copilot · GitHub
- عرض حالة كل تصدير (متاح / غير متاح + السبب)

---

## المرحلة 2 — Team Structure AI (هذه الجلسة) ✅

### T04: `/api/ai/team-structure` Endpoint
- يستقبل: blueprint + decisions + constitution + systemType
- يُولّد: الأدوار + التسلسل الهرمي + أولويات التوظيف + تقدير الرواتب
- Streaming + JSON response

### T05: Team Structure UI Section
- يُعرض في المرحلة 5 (بعد Cost Estimator)
- يُشغَّل تلقائياً مع fetchCostEstimate
- بطاقات للأدوار مع أيقونات وألوان مميزة

---

## المرحلة 3 — UX Improvements (هذه الجلسة) ✅

### T06: Keyboard Navigation 1-5
- اختصار `1` → المرحلة 1، `2` → المرحلة 2... إلخ
- يعمل فقط إذا كانت المرحلة مكتملة (isPast)
- مع إشعار toast عند التنقل

### T07: تحديث الإصدار إلى v1.5
- Header badge: v1.4 → v1.5
- Hero badge: v1.4 → v1.5
- electron-app/package.json: 1.4.0 → 1.5.0

---

## النتائج المتوقعة

| الميزة | الحالة |
|--------|--------|
| Export Command Center | ✅ مُنفَّذ |
| .cursorrules Export | ✅ مُنفَّذ |
| Copilot Instructions Export | ✅ مُنفَّذ |
| Team Structure AI | ✅ مُنفَّذ |
| Keyboard Navigation 1-5 | ✅ مُنفَّذ |
| إصدار v1.5 | ✅ مُنفَّذ |
| Electron 1.5.0 ZIP | ✅ مُنفَّذ |
