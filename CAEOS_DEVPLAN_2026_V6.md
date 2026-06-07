# CAEOS — خطة التطوير الشاملة v6.0
## من 89/100 إلى 100/100 في 4 أسابيع
### التاريخ: 7 يونيو 2026

---

## 🎯 الهدف النهائي: 100/100

| المرحلة | المدة | النقاط المضافة | الهدف |
|---------|-------|----------------|-------|
| Phase 21A | أسبوع 1 | +4 | 89 → 93 |
| Phase 21B | أسبوع 2 | +3 | 93 → 96 |
| Phase 21C | أسبوع 3 | +2 | 96 → 98 |
| Phase 21D | أسبوع 4 | +2 | 98 → 100 |

---

## Phase 21A — الأسبوع الأول: Constitutional Badges + Coach + Import

### A-001: Constitutional Badges System (+2 نقاط)
**الوصف:** نظام بادجز SVG ديناميكية مثل Shields.io لكن للدساتير
**الملفات:**
- `server.ts`: إضافة `GET /api/badge/:hash` يُعيد SVG
- `server.ts`: إضافة `GET /api/badge/:hash/card` يُعيد HTML card
- `src/App.tsx`: زر "احصل على Badge" في نتائج Blueprint
- `src/components/BadgeModal.tsx`: modal يُظهر البادج + كود النسخ

**التنفيذ:**
```typescript
app.get("/api/badge/:hash", async (req, res) => {
  const { hash } = req.params;
  const style = req.query.style || "flat"; // flat | for-the-badge | plastic
  // جلب المشروع من DB بالـ hash
  // توليد SVG
  const svg = generateBadgeSVG(hash, projectName, score, style);
  res.setHeader("Content-Type", "image/svg+xml");
  res.send(svg);
});
```

**قيمة الأعمال:** كل مشروع يحصل على بادج قابل للمشاركة → نمو عضوي
**الوقت المقدر:** 1-2 يوم

---

### A-002: AI Constitution Coach (+2 نقاط)
**الوصف:** chatbot مدمج في sidebar يُجيب على أسئلة الدستور
**الملفات:**
- `server.ts`: إضافة `POST /api/ai/coach` — AI متخصص في تفسير القوانين
- `src/components/ConstitutionCoach.tsx` — chat interface مصغَّر
- `src/App.tsx`: زر "🎓 Coach" في header عند وجود دستور

**المميزات:**
- Context-aware: يعرف الدستور الحالي
- Arabic/English bilingual
- Suggested questions: "لماذا هذا القانون؟" / "كيف أُطبّقه؟" / "ما البدائل؟"
- Conversation history محفوظة في localStorage

**الوقت المقدر:** 2-3 أيام

---

### A-003: Constitution Import (+1 نقطة)
**الوصف:** استيراد من مصادر متعددة إلى دستور CAEOS
**الملفات:**
- `server.ts`: `POST /api/import/eslint` — يُحوّل .eslintrc لقوانين
- `server.ts`: `POST /api/import/cursorrules` — يُحوّل .cursorrules لقوانين
- `src/components/ImportConstitution.tsx` — file upload + preview
- `src/App.tsx`: زر "استورد دستوراً" في Stage 4

**الوقت المقدر:** 1-2 يوم

---

## Phase 21B — الأسبوع الثاني: Blueprint Diff + Health Timeline + Auth بسيط

### B-001: Blueprint Diff Viewer (+1.5 نقطة)
**الوصف:** مقارنة ملوَّنة بين Blueprint القديم والجديد
**الملفات:**
- `server.ts`: إضافة `blueprint_versions` جدول DB
- `server.ts`: `GET /api/projects/:id/blueprints` — تاريخ البلوبرنت
- `src/components/BlueprintDiff.tsx` — diff viewer بألوان (added/removed/changed)

**التنفيذ:** استخدام `diff` package لحساب الفروق
**الوقت المقدر:** 2-3 أيام

---

### B-002: Constitutional Health Timeline (+1 نقطة)
**الوصف:** رسم بياني يُظهر صحة الدستور عبر الزمن
**الملفات:**
- `src/components/HealthTimeline.tsx` — Recharts line chart
- `server.ts`: إضافة `amendment_scores` جدول لتتبع الدرجات
- `src/App.tsx`: عرض Timeline في قسم amendments

**الوقت المقدر:** 1-2 يوم

---

### B-003: Simple JWT Authentication (+0.5 نقطة)
**الوصف:** حماية أساسية للمشاريع
**الملفات:**
- `server.ts`: `POST /api/auth/register` + `POST /api/auth/login`
- `server.ts`: middleware `authMiddleware` على endpoints الحساسة
- `src/App.tsx`: Login modal بسيط + تخزين JWT في localStorage
- JWT secret من Replit Secrets

**الوقت المقدر:** 2-3 أيام

---

## Phase 21C — الأسبوع الثالث: Micro-Constitution Templates + Export History

### C-001: Micro-Constitution Template Library (+1.5 نقطة)
**الوصف:** مكتبة قوانين جاهزة يُضيفها المستخدم بنقرة
**الملفات:**
- `server.ts`: `GET /api/law-templates` — 20+ قالب قانون
- `src/components/LawTemplateLibrary.tsx` — browser بتصنيفات
- `src/App.tsx`: زر "+" بجانب كل قانون لإضافة قالب

**القوالب المقترحة:**
```
Security: GDPR Compliance | Zero-Trust | SQL Injection Prevention | OWASP Top 10
Architecture: Domain-Driven Design | Event-Driven | CQRS | Microservices
Quality: Clean Code | DRY | SOLID | Test Coverage 80%
Governance: Semantic Versioning | Changelog Required | PR Review Mandatory
```

**الوقت المقدر:** 2-3 أيام

---

### C-002: Export History (+0.5 نقطة)
**الوصف:** سجل كل التصديرات بتاريخ + نوع
**الملفات:**
- `server.ts`: `export_history` جدول DB
- `src/components/ExportHistory.tsx` — timeline للتصديرات
- `src/App.tsx`: tab في Export Center

**الوقت المقدر:** 1 يوم

---

## Phase 21D — الأسبوع الرابع: Mobile PWA + Webhooks + Polish

### D-001: Mobile PWA Optimizations (+0.5 نقطة)
**الوصف:** تحسين تجربة الجوال
- Bottom navigation bar (fixed)
- Swipe gestures بين المراحل (touch events)
- Viewport meta tags محسَّنة
- Responsive font sizes

**الوقت المقدر:** 2 أيام

---

### D-002: API Webhook System (+0.5 نقطة)
**الوصف:** نظام webhooks للتكامل مع أدوات أخرى
**الملفات:**
- `server.ts`: `POST /api/webhooks` + `GET /api/webhooks` + `DELETE /api/webhooks/:id`
- جدول `webhooks` في DB
- `webhookFireAll(event, payload)` helper function

**الأحداث:**
- `constitution.created` / `constitution.amended`
- `blueprint.built` / `compliance.checked`
- `project.saved` / `project.deleted`

**الوقت المقدر:** 2-3 أيام

---

### D-003: Final Polish (+1 نقطة)
- إصلاح Mobile CSS breakpoints
- تحسين Marketplace stars (حفظ في DB)
- Blueprint versioning
- Performance audit + code splitting
- Security headers تعزيز

**الوقت المقدر:** 1-2 يوم

---

## 📊 قائمة المهام المُجمَّعة

### ✅ منجز (Phase 19-20):
- [x] API Keys في Replit Secrets + caeos-settings.json
- [x] GEMINI_API_KEY_OVERRIDE في server.ts
- [x] Settings UI (5 مفاتيح)
- [x] ESLint Config Generator (`/api/export/eslint`)
- [x] Pre-commit Hooks Generator (`/api/export/precommit`)
- [x] Multi-Model Review (`/api/ai/multi-review` + MultiReviewPanel.tsx)
- [x] Compliance Dashboard (ComplianceDashboard.tsx)
- [x] Global Keyboard Shortcuts (9 اختصارات: K/S/M/B/J/E/R/C/G)
- [x] Export Center موسَّع (14 تصدير)
- [x] CAEOS-v2.2-win.zip بناء

### 🔄 Phase 21A (أسبوع 1):
- [ ] Constitutional Badges SVG endpoint
- [ ] BadgeModal.tsx
- [ ] AI Constitution Coach
- [ ] ConstitutionCoach.tsx
- [ ] Constitution Import (ESLint → Laws)

### 🔄 Phase 21B (أسبوع 2):
- [ ] Blueprint Diff Viewer
- [ ] blueprint_versions جدول DB
- [ ] Health Timeline (Recharts)
- [ ] JWT Authentication بسيط

### 🔄 Phase 21C (أسبوع 3):
- [ ] Micro-Constitution Template Library (20+ template)
- [ ] Export History
- [ ] export_history جدول DB

### 🔄 Phase 21D (أسبوع 4):
- [ ] Mobile PWA (bottom nav + swipe)
- [ ] Webhook System
- [ ] Marketplace stars DB
- [ ] Blueprint versioning
- [ ] Final performance + security audit

---

## 🏗️ المعمارية التقنية المستهدفة (v3.0)

```
CAEOS v3.0 Architecture
├── Frontend (React 19 + TypeScript)
│   ├── Pipeline Engine (5 مراحل)
│   ├── Export Command Center (14 تصدير)
│   ├── Multi-Model Review (جديد)
│   ├── Compliance Dashboard (جديد)
│   ├── Constitution Coach (مُخطط)
│   ├── Law Template Library (مُخطط)
│   ├── Badge System (مُخطط)
│   └── Health Timeline (مُخطط)
├── Backend (Express + TSX)
│   ├── AI Engine (Qwen3-Max + Gemini 2.5)
│   ├── TTS Cascade (Google → ElevenLabs → DashScope)
│   ├── Export Engine (14 format)
│   ├── Compliance Engine (ESLint + Pre-commit)
│   ├── Webhook System (مُخطط)
│   └── Auth System (مُخطط)
└── Database (PostgreSQL)
    ├── projects + constitutions + blueprints
    ├── amendments + forecasts
    ├── marketplace_constitutions
    ├── blueprint_versions (مُخطط)
    ├── export_history (مُخطط)
    └── webhooks (مُخطط)
```

---

## 💰 القيمة التجارية (2026)

| السوق المستهدف | القيمة |
|----------------|--------|
| فرق التطوير العربية | الأداة الأولى بـ Arabic-first AI architecture |
| Startups/Scale-ups | توفير 80% من وقت التصميم المعماري |
| Enterprises | Constitutional compliance audit قبل deployment |
| Open Source Projects | Marketplace لتبادل أفضل الدساتير |
| Education | تعليم المعمارية الهندسية بطريقة تفاعلية |

**نموذج الأعمال المقترح:**
- Free tier: 5 مشاريع + 10 مراجعات/شهر
- Pro ($29/شهر): غير محدود + Multi-model review + Constitution Coach
- Enterprise ($199/شهر): SSO + Webhooks + API + Custom laws
- Marketplace: 30% من مبيعات الدساتير المدفوعة

---

**التوقيع:** CAEOS Development Team | 7 يونيو 2026
