# CAEOS — خطة التطوير الموحدة الرئيسية (MASTER PLAN)
## Constitutional AI Engineering Governance Operating System
### الإصدار 2.0 — 29 مايو 2026 — Phase 5 مكتمل

---

## 📊 ملخص تنفيذي

| الجانب | الحالة |
|--------|--------|
| Stack | React 19 + Vite 6 + TypeScript + Express + PostgreSQL |
| النموذج الذكي | qwen-max (DashScope) |
| TTS Cascade | Google Cloud → ElevenLabs → DashScope CosyVoice |
| المنفذ | 5000 |
| قاعدة البيانات | PostgreSQL (Replit managed) — 7 جداول |
| Phase الحالي | Phase 5 مكتمل بالكامل ✅ |
| حجم الكود | ~10,707 سطر إجمالي |

---

## ✅ Phase 0 — التأسيس والإصلاح (مكتمل)

| المهمة | الحالة | التفاصيل |
|--------|--------|---------|
| حذف @google/genai | ✅ مكتمل | أزيل من dependencies |
| Rate Limiting | ✅ مكتمل | 30 req/min للـ AI، 20 للـ TTS |
| إعادة تسمية endpoints | ✅ مكتمل | `/api/gemini/*` → `/api/ai/*` |
| TTS Server-Side | ✅ مكتمل | مفاتيح TTS مخفية بالكامل server-side |
| Smart TTS Cascade | ✅ مكتمل | Google → ElevenLabs → DashScope |
| إزالة API key fields | ✅ مكتمل | من لوحة الإعدادات |

---

## ✅ Phase 1 — إصلاح الأخطاء الحرجة (مكتمل)

| المهمة | الحالة | التفاصيل |
|--------|--------|---------|
| BUG-001: q.options.map crash | ✅ مكتمل | type guard قبل .map |
| BUG-002: Fake 82% amendment score | ✅ مكتمل | حذف fallback المُضلل |
| BUG-003: ZenAudio ghost oscillators | ✅ مكتمل | 80ms teardown delay |
| Error Boundaries | ✅ مكتمل | ErrorBoundary.tsx على المكونات الرئيسية |
| PostgreSQL Schema | ✅ مكتمل | 5 جداول: projects, constitutions, blueprints, amendments, forecasts |
| Auto-Save | ✅ مكتمل | حفظ تلقائي في PostgreSQL + localStorage backup |
| Health Endpoint | ✅ مكتمل | يُظهر حالة DB والمفاتيح والبيئة |

---

## ✅ Phase 2 — الأمان والتصدير (مكتمل)

| المهمة | الحالة | التفاصيل |
|--------|--------|---------|
| نقل مفاتيح API | ✅ مكتمل | DASHSCOPE_API_KEY, GOOGLE_TTS_KEY, ELEVENLABS_KEY |
| ZIP Export | ✅ مكتمل | CONSTITUTION.md + ARCHITECTURE.md + PRD.md + SECURITY.md + .caeos |
| WEAK-004: Voice Matching | ✅ مكتمل | Scored voice selection بدل عشوائي |

---

## ✅ Phase 3 — المميزات المتقدمة (مكتمل)

| المهمة | الحالة | التفاصيل |
|--------|--------|---------|
| AI Streaming SSE | ✅ مكتمل | كل المراحل الخمس + streamAICall |
| Zod Validation | ✅ مكتمل | 6 endpoints محمية بـ Zod schemas |
| Loading Skeletons | ✅ مكتمل | 6 variants من StageLoadingSkeleton.tsx |
| PDF Export | ✅ مكتمل | HTML print-optimized، 4 أقسام، A4 |
| GitHub Repo Creator | ✅ مكتمل | Git Trees API، commit كامل |
| D3 Graph Clustering | ✅ مكتمل | 5 bands + forceY layer separation |
| Generative Music | ✅ مكتمل | 5 مقطوعات: بيانو، ماقام، جاز، أوركسترا، إلكتروني |
| ZenAudio Hidden UI | ✅ مكتمل | مخفي خلف أيقونة ♪ في الهيدر |
| GitHub Actions + Docker | ✅ مكتمل | في ZIP export |

---

## ✅ Phase 4 — الاكتمال والجودة (مكتمل 29 مايو 2026)

| الكود | المهمة | الحالة | التفاصيل |
|-------|--------|--------|---------|
| P4-001 | Input Sanitization | ✅ مكتمل | `sanitizeInput()` في server.ts |
| P4-002 | Streaming Error Recovery | ✅ مكتمل | Retry/backoff: maxRetries=3، exponential (1s→2s→4s) |
| P4-003 | Blueprint Code Generator | ✅ مكتمل | `/api/ai/codegen` + زر ⚡ + Modal بكود TypeScript حقيقي |
| P4-004 | Architecture Cost Estimator | ✅ مكتمل | `/api/ai/cost-estimate` + widget تلقائي (AWS/GCP/Budget) |
| P4-005 | Dark/Light Mode Toggle | ✅ مكتمل | CSS filter invert، localStorage persistence |
| P4-006 | Trust Proxy Fix | ✅ مكتمل | `app.set("trust proxy", 1)` |

---

## ✅ Phase 5 — الإصلاحات الحرجة والـ Versioning (مكتمل 29 مايو 2026)

| الكود | المهمة | الحالة | التفاصيل |
|-------|--------|--------|---------|
| P5-001 | **CRITICAL: Deployment Build Fix** | ✅ مكتمل | حذف `createRequire(import.meta.url)` → `import archiver from "archiver"` — dist/server.cjs يُبنى بنجاح |
| P5-002 | **ElevenLabs Cascade Fix** | ✅ مكتمل | Cascade عند أي خطأ (400/401/402/404) بدل quota errors فقط |
| P5-003 | **ElevenLabs Voice Fix** | ✅ مكتمل | Daniel (محذوف) → Adam `pNInz6obpgDQGcFmaJgB` |
| P5-004 | **DashScope TTS Native API** | ✅ مكتمل | URL صحيح + native CosyVoice endpoint بدل OpenAI-compatible path |
| P5-005 | **Zod defaultMetric Fix** | ✅ مكتمل | إصلاح TypeScript type error في ForecastSchema |
| P5-006 | **Constitution Versioning** | ✅ مكتمل | جدول DB + 3 endpoints + History Modal + Diff View + Auto-save |

### تفاصيل Constitution Versioning:
- جدول `constitution_versions` (7 أعمدة + فهارس)
- `POST /api/constitution-versions` — حفظ إصدار جديد
- `GET /api/constitution-versions` — قائمة بـ projectId أو intentHash
- `GET /api/constitution-versions/:id` — تفاصيل إصدار
- Modal كاملة: قائمة الإصدارات + diff view ملوَّن (أخضر/أحمر/أصفر)
- Auto-save عند اعتماد الدستور
- زر استعادة أي إصدار قديم

---

## 🗺️ نقاط النهاية الكاملة (API Reference v2.0)

### AI Pipeline (مع Streaming)
| المسار | الوظيفة | Rate Limit | Streaming |
|--------|---------|------------|-----------|
| `POST /api/ai/analyze` | المرحلة 1: تحليل النوايا | 30/دقيقة | ✅ SSE |
| `POST /api/ai/interrogate` | المرحلة 2: الاستجواب العميق | 30/دقيقة | ✅ SSE |
| `POST /api/ai/decision` | المرحلة 3: مجلس القرارات | 30/دقيقة | ✅ SSE |
| `POST /api/ai/constitution` | المرحلة 4: دستور القوانين | 30/دقيقة | ✅ SSE |
| `POST /api/ai/blueprint` | المرحلة 5: التخطيط التقني | 30/دقيقة | ✅ SSE |
| `POST /api/ai/forecast` | توقعات الصحة المعمارية | 30/دقيقة | ✅ SSE |
| `POST /api/ai/chat` | المدقق الأمني Red Team | 30/دقيقة | ❌ |
| `POST /api/ai/compare` | مقارنة الأنماط المعمارية | 30/دقيقة | ❌ |
| `POST /api/ai/amend` | مراجعة التعديلات | 30/دقيقة | ❌ |
| `POST /api/ai/codegen` | توليد كود TypeScript حقيقي | 30/دقيقة | ❌ |
| `POST /api/ai/cost-estimate` | تقدير تكلفة البنية التحتية | 30/دقيقة | ❌ |

### TTS & Export
| المسار | الوظيفة |
|--------|---------|
| `POST /api/tts` | توليد الصوت (Smart Cascade: Google→ElevenLabs→DashScope) |
| `POST /api/export/zip` | تصدير ZIP (كل الوثائق + Docker + GH Actions) |
| `POST /api/export/pdf` | تصدير PDF (HTML احترافي) |
| `POST /api/github/create-repo` | إنشاء GitHub Repository |

### Database & Projects
| المسار | الوظيفة |
|--------|---------|
| `GET /api/health` | حالة النظام + DB + المفاتيح |
| `GET /api/stats` | إحصاءات المنصة |
| `GET /api/projects` | قائمة المشاريع |
| `POST /api/projects` | حفظ مشروع جديد |
| `GET /api/projects/:id` | تفاصيل مشروع |
| `DELETE /api/projects/:id` | حذف مشروع |
| `POST /api/projects/:id/constitution` | حفظ دستور |
| `POST /api/projects/:id/blueprint` | حفظ blueprint |
| `POST /api/projects/:id/amendments` | حفظ تعديل |

### Constitution Versioning (جديد Phase 5)
| المسار | الوظيفة |
|--------|---------|
| `POST /api/constitution-versions` | حفظ إصدار دستور جديد |
| `GET /api/constitution-versions` | قائمة الإصدارات |
| `GET /api/constitution-versions/:id` | تفاصيل إصدار |

---

## 🏗️ هيكل الملفات الكامل (v2.0)

```
/
├── server.ts                          (~3072 سطر — Backend كامل + PostgreSQL)
│   ├── Middleware: cors, json, rate-limit, trust proxy
│   ├── AI Endpoints: analyze, interrogate, decision, constitution, blueprint
│   ├── AI Extras: chat, compare, amend, codegen, cost-estimate
│   ├── TTS: Smart Cascade (Google → ElevenLabs → DashScope CosyVoice native)
│   ├── Export: ZIP (archiver), PDF (HTML), GitHub (Git Trees API)
│   ├── Database: PostgreSQL — 7 جداول (+ constitution_versions)
│   └── Versioning: constitution_versions endpoints
│
├── src/
│   ├── App.tsx                        (~3047 سطر — Frontend كامل)
│   │   ├── States: locale, darkMode, costEstimate, codegenResult, versions, showVersions
│   │   ├── streamAICall: SSE + retry/backoff
│   │   ├── generateCode: /api/ai/codegen
│   │   ├── fetchCostEstimate: /api/ai/cost-estimate
│   │   ├── saveConstitutionVersion: auto-save on ratify
│   │   ├── fetchConstitutionVersions: load history
│   │   ├── computeLawDiff: visual diff بين إصدارين
│   │   └── UI: DarkMode، CodeGen Modal، Cost Widget، Version History Modal
│   ├── types.ts                       (TypeScript interfaces)
│   └── components/
│       ├── ArchitectureGraph.tsx      (613 سطر — D3.js topology map)
│       ├── ErrorBoundary.tsx          (90 سطر — React Error Boundary)
│       ├── SovereignAgentGuide.tsx    (183 سطر — دليل المستخدم)
│       ├── SovereignAuditor.tsx       (654 سطر — المدقق الأمني)
│       ├── SovereignComparison.tsx    (238 سطر — المقارنة المعمارية)
│       ├── SovereignFinalReport.tsx   (1315 سطر — التقرير النهائي)
│       ├── SovereignVoiceNarrator.tsx (794 سطر — الراوي الصوتي)
│       ├── StageLoadingSkeleton.tsx   (164 سطر — 6 أنواع skeleton)
│       └── ZenAudioEngine.tsx         (496 سطر — موسيقى توليدية)
│
├── MASTER_PLAN.md                     (هذا الملف — الخطة الموحدة)
├── DEVELOPMENT_STATUS_2026.md         (تقرير التطوير الشامل + مقترحات ثورية)
├── replit.md                          (ذاكرة المشروع + تفضيلات المستخدم)
└── package.json
```

---

## 🔮 Phase 6 — الذكاء الجماعي (مخطط)

| الكود | الميزة | الأولوية | التعقيد |
|-------|--------|---------|---------|
| P6-001 | Constitutional Debate Engine (Multi-Model) | ⭐⭐⭐⭐⭐ | عالي |
| P6-002 | Real-Time Team Collaboration (WebSocket) | ⭐⭐⭐⭐ | عالي |
| P6-003 | Constitutional Marketplace | ⭐⭐⭐⭐ | متوسط |
| P6-004 | AI Architecture Diff Engine (pgvector) | ⭐⭐⭐⭐ | عالي |
| P6-005 | Redis Cache للـ AI responses | ⭐⭐⭐ | بسيط |

---

## 🔮 Phase 7 — التكامل والتوسع (مخطط)

| الكود | الميزة | الأولوية | التعقيد |
|-------|--------|---------|---------|
| P7-001 | VS Code Extension | ⭐⭐⭐⭐⭐ | عالي |
| P7-002 | GitHub App Integration | ⭐⭐⭐⭐ | متوسط |
| P7-003 | Constitutional CI/CD Pipeline | ⭐⭐⭐⭐ | متوسط |
| P7-004 | Multi-Language Code Generation | ⭐⭐⭐ | متوسط |
| P7-005 | JWT Authentication + Multi-Tenancy | ⭐⭐⭐⭐⭐ | متوسط |

---

## 🔮 Phase 8 — المنصة الاقتصادية (مخطط)

| الكود | الميزة | الأولوية |
|-------|--------|---------|
| P8-001 | Subscription Plans (Free/Pro/Enterprise) | ⭐⭐⭐⭐⭐ |
| P8-002 | API as a Service (public API keys) | ⭐⭐⭐ |
| P8-003 | White-Label Solution | ⭐⭐⭐ |

---

## 💡 قرارات التصميم الجوهرية

1. **Dark Mode بـ CSS Filter**: الوضع الداكن هو الوضع الأصلي. الفاتح يُطبَّق عبر `filter: invert(0.92) hue-rotate(180deg)`.

2. **Streaming Retry Backoff**: exponential (1s, 2s, 4s) قبل الفشل — يمنع الفشل الفوري عند تعثر الاتصال.

3. **Cost Estimator Auto-Trigger**: يُستدعى تلقائياً بعد Forecast (non-blocking `Promise.catch`).

4. **TTS Native API**: DashScope يجب أن يُستخدم عبر native API، ليس OpenAI-compatible path.

5. **Archiver Import**: يجب import مباشر (`import archiver from "archiver"`) — الـ `createRequire` يُفشل esbuild CJS build.

6. **Zod Default Values**: يجب تمرير كائن كامل الحقول لـ `.default()` في Zod (ليس `{}`).

7. **Constitution Versioning**: auto-save عند الاعتماد + diff ملوَّن + restore — أساس لـ git-like governance.

---

## 🔒 حالة الأمان الحالية

| الجانب | الحالة |
|--------|--------|
| TTS API Keys | ✅ Server-Side فقط |
| AI API Key | ✅ Replit Secret (DASHSCOPE_API_KEY) |
| Rate Limiting | ✅ 30/min AI، 20/min TTS |
| Trust Proxy | ✅ مُصحَّح |
| Input Sanitization | ✅ sanitizeInput() |
| Zod Validation | ✅ 6 endpoints |
| Error Boundaries | ✅ كل المكونات |
| HTTPS | ✅ عبر Replit proxy |
| Authentication | ❌ غير موجود — Phase 7 |
| Authorization | ❌ غير موجود — Phase 7 |

---

*آخر تحديث: 29 مايو 2026 — Phase 5 مكتمل بالكامل — جميع الإصلاحات الحرجة مُنجزة*
