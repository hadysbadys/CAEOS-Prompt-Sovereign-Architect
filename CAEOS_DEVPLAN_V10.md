# 🗺️ CAEOS — خطة التطوير v10.0
**التاريخ:** 7 يونيو 2026 | **الهدف:** 92/100 → 99/100

---

## تُنفَّذ فوراً في هذه الجلسة

### V10-A: إصلاح bugs حرجة
- [x] AbortSignal.timeout → استبدال بـ setTimeout + AbortController
- [x] DNA Extractor: fallback من main → master → HEAD
- [x] suppressVite HMR WS errors من `/ws` path

### V10-B: Constitutional Game Mode 🎮
- `POST /api/ai/game-challenge` — يُولِّد سيناريو هندسي + خيارات
- `POST /api/ai/game-evaluate` — يُقيِّم إجابة اللاعب
- `GameMode.tsx` — modal كامل: سيناريو + خيارات + تقييم + نقاط
- جدول `game_scores` في DB
- زر 🎮 في الهيدر

### V10-C: Constitutional Analytics Dashboard 📊
- `GET /api/analytics/summary` — إحصاءات كاملة من DB
- `AnalyticsDashboard.tsx` — charts بـ SVG خالص (بدون مكتبة خارجية)
- يعرض: law categories، domain distribution، score trends، violations heatmap
- تبويب "Analytics" في الـ header

### V10-D: Reverse Intent Engine 🔄
- `POST /api/ai/reverse-intent` — كود → intent + استدعاء Pipeline
- `ReverseIntentPanel.tsx` — textarea + تحليل + "ابدأ Pipeline بهذه النية"
- يُكمل حلقة DNA (GitHub → الدستور → الكود → النية من جديد)

### V10-E: Pipeline Webhook System 📡
- جدول `webhooks` في DB — url, event, secret, active
- `POST /api/webhook/configure` + `POST /api/webhook/test`
- زر في لوحة الإعدادات: "أضف Webhook"
- trigger تلقائي عند اكتمال Blueprint

### V10-F: Bundle Splitting + PWA Install
- vite.config.ts: manualChunks لتقسيم الـ vendor bundle
- PWA install prompt في App.tsx

### V10-G: Windows Installer v2.1
- بناء كامل مع كل الميزات الجديدة

---

## الأثر المتوقع

| المرحلة | الإجمالي |
|---------|---------|
| الحالي | 92/100 |
| بعد V10-A/B/C/D | 96/100 |
| بعد V10-E/F/G | **99/100** |
