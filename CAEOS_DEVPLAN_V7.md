# 🗺️ CAEOS — خطة التطوير الشاملة v7.0
**الإصدار:** 7.0 | **التاريخ:** 7 يونيو 2026  
**الهدف:** رفع التقييم من 86/100 → 97/100  
**المدة الإجمالية:** 8 أسابيع

---

## المرحلة V7-A: إصلاحات حرجة + تنظيف فوري (الأسبوع 1)
**الأولوية: 🔴 حرج**

### A1: إصلاح Bug-001 — Duplicate Health Endpoint
- حذف الـ endpoint المكرر (السطر 4230)
- توحيد الـ health check في endpoint واحد شامل

### A2: إصلاح Bug-002 — dbConnected: false
- إصلاح DB health check ليعكس حالة الاتصال الحقيقية
- إضافة retry logic (3 محاولات، exponential backoff)

### A3: إصلاح Bug-003 — Cache Coverage
- تطبيق LRU cache على كل AI endpoints المفقودة
- إضافة cache invalidation عند تغيير الدستور

### A4: إصلاح WARN-003 — Package Bloat
- حذف `archiver` (مستبدَل بـ fflate)
- توحيد `motion`/`framer-motion` → `framer-motion` فقط

### A5: إضافة TypeScript أنواع
- استبدال `any` types بـ interfaces صريحة في App.tsx
- إضافة `@types/compression` و`@types/morgan`

---

## المرحلة V7-B: تفكيك God Objects (الأسبوع 2-3)
**الأولوية: 🔴 حرج للصيانة**

### B1: تقسيم server.ts → route modules
```
server/
├── routes/
│   ├── ai.routes.ts          (~800 سطر — AI endpoints)
│   ├── tts.routes.ts         (~200 سطر — TTS endpoints)
│   ├── projects.routes.ts    (~300 سطر — DB projects)
│   ├── marketplace.routes.ts (~200 سطر — Constitution store)
│   ├── export.routes.ts      (~400 سطر — ZIP/PDF/GitHub)
│   └── health.routes.ts      (~100 سطر — Health + Stats)
├── services/
│   ├── ai.service.ts         (callAI, streaming, cache)
│   ├── tts.service.ts        (Google→ElevenLabs→DashScope cascade)
│   ├── db.service.ts         (getPgPool, dbQuery, schema)
│   └── fallback.service.ts   (getAllFallbackData)
└── server.ts                 (~100 سطر — setup + middleware only)
```

### B2: تقسيم App.tsx → custom hooks
```
src/hooks/
├── usePipeline.ts     (5-stage pipeline actions)
├── useExports.ts      (ZIP/PDF/GitHub/Markdown)
├── useProjects.ts     (save/load/delete projects)
├── useTTS.ts          (voice settings)
├── useSettings.ts     (dark mode, locale, etc)
└── useConstitution.ts (versioning, diff, marketplace)
```

---

## المرحلة V7-C: ميزات جديدة ثورية (الأسبوع 3-4)
**الأولوية: 🟡 عالية**

### C1: Real-Time Collaboration via WebSockets
- إضافة `ws` package
- `CollaborationHub.tsx` — يُظهر أسماء المستخدمين الحاليين + مؤشراتهم
- Pipeline state sync — كل تغيير يُبثّ للمستخدمين الآخرين
- "Architecture Room" — غرفة مشتركة برمز فريد

### C2: Constitutional DNA Extractor  
- endpoint `/api/ai/extract-dna` — يستقبل GitHub URL
- يستنسخ الـ repo، يُحلِّل الهيكل، يستخرج القوانين الضمنية
- يُنشئ دستوراً جاهزاً من كود حقيقي
- `DNAExtractor.tsx` — واجهة لصق URL + تحليل live

### C3: Constitutional Test Generator
- endpoint `/api/ai/generate-tests`
- يُولِّد Jest test suite من قوانين الدستور
- كل قانون → assertion tests + violation tests
- تصدير كملف `.test.ts` قابل للتشغيل

### C4: Architecture Timeline Dashboard
- `TimelineDashboard.tsx` — مخطط زمني للمشروع
- يُظهر: تاريخ القرارات، نسخ الدساتير، تطور الـ blueprint
- Visual diff بين نقطتين زمنيتين

---

## المرحلة V7-D: تحسينات الأداء (الأسبوع 5)
**الأولوية: 🟡 عالية**

### D1: Redis Cache (Upstash)
- استبدال in-memory Map بـ Upstash Redis
- TTL مرن حسب نوع العملية (5min analyze, 60min constitution)
- مشترك بين sessions مختلفة

### D2: React Query Integration
- `@tanstack/react-query` للـ data fetching
- Optimistic updates للـ save/load
- Background refetch للـ stats

### D3: Virtual Scrolling
- قوائم طويلة (violations, files, laws) → `@tanstack/virtual`
- يُحسِّن render time بـ 10x لمشاريع كبيرة

### D4: Service Worker Enhancement
- Cache-First strategy للـ static assets
- Background sync للـ save operations عند offline
- Push notifications (اختياري)

---

## المرحلة V7-E: اختبارات شاملة (الأسبوع 6)
**الأولوية: 🟡 عالية**

### E1: Unit Tests (Vitest)
- اختبار: sanitizeInput, cacheKey, cacheGet, cacheSet
- اختبار: getFallback* functions
- اختبار: React hooks (usePipeline, useExports)

### E2: Integration Tests (Supertest)
- اختبار: كل الـ 47 endpoints
- اختبار: rate limiting
- اختبار: auth + validation

### E3: E2E Tests (Playwright)
- اختبار: Pipeline كامل (Stage 1→5)
- اختبار: Export ZIP/PDF
- اختبار: Marketplace fork

---

## المرحلة V7-F: الـ VS Code Extension (الأسبوع 7-8)
**الأولوية: 🟢 تحويلية**

### F1: Extension Scaffold
```
caeos-vscode/
├── src/
│   ├── extension.ts         (activate/deactivate)
│   ├── diagnostics.ts       (inline violations)
│   ├── hoverProvider.ts     (constitution tooltip)
│   └── api.ts               (CAEOS server client)
├── package.json             (contributes + activationEvents)
└── README.md
```

### F2: الميزات
- Inline violation warnings (لوحة Problems)
- Hover: يُظهر القانون المُخالَف عند مرور الماوس
- Command: "CAEOS: Check This File" — يُحلِّل الملف المفتوح
- Status Bar: درجة الامتثال الدستوري (87% ✅)

---

## 🎯 خارطة الطريق المرئية

```
الأسبوع 1   ██████ Bugs + Cleanup (A1-A5)
الأسبوع 2   ████████ Server Split (B1)
الأسبوع 3   ████████ App Split + C1 (B2 + WebSockets)
الأسبوع 4   ████████ C2: DNA Extractor + C3: Tests Generator
الأسبوع 5   ██████ D1-D4: Performance
الأسبوع 6   ██████ E1-E3: Tests
الأسبوع 7-8 ████████ F1-F2: VS Code Extension
```

---

## 📊 الأثر المتوقع بعد كل مرحلة

| المرحلة | النقاط المُضافة | الإجمالي |
|---------|----------------|---------|
| الحالي | — | 86/100 |
| V7-A | +3 | 89/100 |
| V7-B | +3 | 92/100 |
| V7-C | +2 | 94/100 |
| V7-D | +1 | 95/100 |
| V7-E | +1 | 96/100 |
| V7-F | +1 | **97/100** |

---

## ✅ ما سيُنفَّذ فوراً في هذه الجلسة

1. ✅ A1: Fix duplicate health endpoint
2. ✅ A2: Fix dbConnected health check  
3. ✅ A3: Extend cache to all AI endpoints
4. ✅ A4: Remove archiver + fix motion packages
5. ✅ C1: WebSocket foundation + CollaborationBadge
6. ✅ C3: `/api/ai/generate-tests` endpoint
7. ✅ بناء Windows Installer (.exe)
