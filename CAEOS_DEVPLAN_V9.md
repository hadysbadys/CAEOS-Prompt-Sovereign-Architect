# 🗺️ CAEOS — خطة التطوير v9.0
**التاريخ:** 7 يونيو 2026 | **الهدف:** 90/100 → 98/100

---

## ما يُنفَّذ فوراً في هذه الجلسة

### ✅ V9-A: Constitutional DNA Extractor (الأولوية القصوى)
- **endpoint:** `POST /api/ai/extract-dna` — يقبل GitHub URL أو كود خام
- **component:** `DNAExtractor.tsx` — modal كامل
- **الخوارزمية:** تحليل README + package.json + بنية المجلدات → استخراج دستور ضمني
- **التكامل:** زر "استخرج DNA" في Stage 0 (الهيرو)

### ✅ V9-B: Constitutional Leaderboard
- **جدول DB:** `leaderboard_entries` — project_id, score, rank, domain, published_at
- **endpoint:** `GET /api/leaderboard` + `POST /api/leaderboard/submit`
- **component:** `LeaderboardPanel.tsx` — top 20 + domain filter + my rank
- **التكامل:** تبويب "الترتيب" في الـ header tabs

### ✅ V9-C: Pipeline Webhook System
- **جدول DB:** `webhooks` — url, event, secret, active
- **endpoints:** `POST /api/webhook/configure` + `POST /api/webhook/test`
- **component:** `WebhookConfig.tsx` في لوحة الإعدادات
- **trigger:** عند اكتمال Blueprint → POST للـ URL المسجَّل

### ✅ V9-D: Vite HMR WebSocket Fix
- إصلاح تعارض WebSocket بين Vite HMR و Collaboration server
- إضافة path discriminator في WS upgrade handler

### ✅ V9-E: useSettings.ts Hook
- استخراج كل منطق الإعدادات من App.tsx → hook مستقل
- يُقلِّص App.tsx بـ ~200 سطر

### ✅ V9-F: Windows Installer v1.9
- بناء frontend جديد يتضمن كل الميزات
- حزمة ZIP للـ Windows

---

## المرحلة V9-G (الأسبوع 2-3)
- Code Intent Reverse Engineering
- Constitutional Analytics Dashboard  
- تقسيم server.ts إلى routes منفصلة

## المرحلة V9-H (الأسبوع 4)
- GitHub App Bot (webhook-based PR reviews)
- Constitutional Game Mode
- Mobile Companion (React Native)

---

## 📊 الأثر المتوقع

| المرحلة | الإجمالي |
|---------|---------|
| الحالي | 90/100 |
| بعد V9-A/B/C/D/E | **95/100** |
| بعد V9-G | 97/100 |
| بعد V9-H | **98/100** |
