# CAEOS — خطة التطوير الموحدة الرئيسية (MASTER PLAN)
## Constitutional AI Engineering Governance Operating System
### الإصدار النهائي — 29 مايو 2026

---

## 📊 ملخص تنفيذي

| الجانب | الحالة |
|--------|--------|
| Stack | React 19 + Vite 6 + TypeScript + Express + PostgreSQL |
| النموذج الذكي | qwen-max (DashScope) |
| TTS Cascade | Google Cloud → ElevenLabs → DashScope |
| المنفذ | 5000 |
| قاعدة البيانات | PostgreSQL (Replit managed) |
| Phase الحالي | Phase 4 مكتمل بالكامل ✅ |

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
| P4-001 | Input Sanitization | ✅ مكتمل | `sanitizeInput()` في server.ts، يُطبَّق على كل prompts |
| P4-002 | Streaming Error Recovery | ✅ مكتمل **جديد** | Retry/backoff في `streamAICall`: maxRetries=3، exponential delay (1s→2s→4s) |
| P4-003 | GitHub Actions + Docker | ✅ مكتمل | في ZIP export |
| P4-004 | Blueprint Code Generator | ✅ مكتمل **جديد** | `/api/ai/codegen` + زر ⚡ في UI + Modal بكود TypeScript حقيقي |
| P4-005 | Architecture Cost Estimator | ✅ مكتمل **جديد** | `/api/ai/cost-estimate` + widget تلقائي بعد Forecast (AWS/GCP/Budget) |
| P4-006 | Dark/Light Mode Toggle | ✅ مكتمل **جديد** | زر 🌙/☀️ في الهيدر، CSS filter invert للوضع الفاتح، localStorage persistence |

---

## 🗺️ نقاط النهاية الكاملة (API Reference)

### AI Pipeline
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
| `POST /api/ai/codegen` | **[جديد]** توليد كود TypeScript حقيقي | 30/دقيقة | ❌ |
| `POST /api/ai/cost-estimate` | **[جديد]** تقدير تكلفة البنية التحتية | 30/دقيقة | ❌ |

### TTS & Export
| المسار | الوظيفة |
|--------|---------|
| `POST /api/tts` | توليد الصوت (Smart Cascade) |
| `POST /api/export/zip` | تصدير ZIP (كل الوثائق + Docker + GH Actions) |
| `POST /api/export/pdf` | تصدير PDF (HTML احترافي) |
| `POST /api/github/create-repo` | إنشاء GitHub Repository |

### Database & Projects
| المسار | الوظيفة |
|--------|---------|
| `GET /api/health` | حالة النظام + DB + المفاتيح |
| `GET /api/projects` | قائمة المشاريع المحفوظة |
| `POST /api/projects` | حفظ مشروع جديد |
| `GET /api/projects/:id` | تفاصيل مشروع كامل |
| `DELETE /api/projects/:id` | حذف مشروع |
| `POST /api/projects/:id/constitution` | حفظ دستور |
| `POST /api/projects/:id/blueprint` | حفظ blueprint |
| `POST /api/projects/:id/amendments` | حفظ تعديل |
| `GET /api/stats` | إحصاءات المنصة |

---

## 🏗️ هيكل الملفات الكامل

```
/
├── server.ts                          (~2850 سطر — Backend كامل)
│   ├── Middleware: cors, json, rate-limit, trust proxy
│   ├── AI Endpoints: analyze, interrogate, decision, constitution, blueprint
│   ├── AI Extras: chat, compare, amend, codegen [جديد], cost-estimate [جديد]
│   ├── TTS: Smart Cascade (Google → ElevenLabs → DashScope)
│   ├── Export: ZIP (archiver), PDF (HTML), GitHub (Git Trees API)
│   ├── Database: PostgreSQL — 5 جداول
│   └── Fallbacks: getFallback* functions لكل endpoint
│
├── src/
│   ├── App.tsx                        (~2700 سطر — Frontend كامل)
│   │   ├── States: locale, darkMode [جديد], costEstimate [جديد], codegenResult [جديد]
│   │   ├── streamAICall: SSE + retry/backoff [محدّث]
│   │   ├── generateCode: /api/ai/codegen [جديد]
│   │   ├── fetchCostEstimate: /api/ai/cost-estimate [جديد]
│   │   ├── ratifyAndBuildBlueprint: auto-triggers fetchCostEstimate [محدّث]
│   │   └── UI: DarkMode toggle, CodeGen button+modal, Cost estimator widget
│   ├── types.ts                       (TypeScript interfaces)
│   └── components/
│       ├── ArchitectureGraph.tsx      (D3.js topology map)
│       ├── ErrorBoundary.tsx          (React Error Boundary)
│       ├── SovereignAgentGuide.tsx    (دليل المستخدم)
│       ├── SovereignAuditor.tsx       (المدقق الأمني)
│       ├── SovereignComparison.tsx    (المقارنة المعمارية)
│       ├── SovereignFinalReport.tsx   (التقرير النهائي)
│       ├── SovereignVoiceNarrator.tsx (الراوي الصوتي)
│       ├── StageLoadingSkeleton.tsx   (6 أنواع skeleton)
│       └── ZenAudioEngine.tsx         (موسيقى توليدية — 5 مقطوعات)
│
├── MASTER_PLAN.md                     (هذا الملف — الخطة الموحدة النهائية)
├── replit.md                          (ذاكرة الـ Project + تفضيلات المستخدم)
└── package.json
```

---

## 🔮 Phase 5+ — مخطط المستقبل (غير مُبدأ)

هذه ميزات مقترحة للإصدارات القادمة — لا يُبدأ بها إلا بعد موافقة صريحة:

| الميزة | الأولوية | التعقيد | الوصف |
|--------|---------|---------|------|
| Authentication (JWT) | عالية | متوسط | تسجيل دخول + accounts + session management |
| Redis Caching | متوسطة | بسيط | تخزين مؤقت للـ AI responses المتكررة |
| Multi-Model Debate | عالية | عالي | Qwen vs Gemini vs GPT يتجادلون على الدستور |
| Team Collaboration | متوسطة | عالي | WebSocket real-time + shared projects |
| VS Code Extension | منخفضة | عالي | CAEOS مباشرة في المحرر |
| Constitution Marketplace | منخفضة | عالي | شارك/اشتر دساتير جاهزة |
| API Rate Analytics | متوسطة | بسيط | لوحة إحصائيات استخدام API |
| Constitution Versioning | عالية | متوسط | git-like للدساتير مع diff |
| Mobile App (Expo) | منخفضة | عالي | نسخة موبايل |

---

## 🔒 حالة الأمان الحالية

| الجانب | الحالة |
|--------|--------|
| TTS API Keys | ✅ Server-Side فقط |
| AI API Key | ✅ Replit Secret (DASHSCOPE_API_KEY) |
| Rate Limiting | ✅ 30/min AI، 20/min TTS |
| Trust Proxy | ✅ مُصحَّح (app.set trust proxy 1) |
| Input Sanitization | ✅ sanitizeInput() على كل prompts |
| Zod Validation | ✅ 6 endpoints |
| Error Boundaries | ✅ كل المكونات الرئيسية |
| HTTPS | ✅ عبر Replit proxy |

---

## 💡 قرارات التصميم الجوهرية

1. **Dark Mode بـ CSS Filter**: وضع الليلي هو الوضع الأصلي. الوضع الفاتح يُطبَّق عبر `filter: invert(0.92) hue-rotate(180deg)` على الـ root div — آمن وغير مُخرِّب للكود.

2. **Streaming Retry Backoff**: exponential backoff (1s, 2s, 4s) قبل رمي الخطأ — يمنع الفشل الفوري عند تعثر الاتصال.

3. **Cost Estimator Auto-Trigger**: يُستدعى تلقائياً بعد اكتمال الـ Forecast (non-blocking `Promise.catch`) — المستخدم يرى النتائج دون أي تدخل.

4. **Code Generator Modal**: نافذة منفصلة تحتوي كود TypeScript حقيقي + زر copy لكل ملف + compliance score.

5. **Fallback Functions**: كل endpoint جديد له `getFallback*()` تُعيد بيانات معقولة عند عدم توفر Qwen — لا يُظهر المستخدم أخطاء فارغة.

---

*آخر تحديث: 29 مايو 2026 — جميع Phase 0-4 مُنجزة بالكامل*
