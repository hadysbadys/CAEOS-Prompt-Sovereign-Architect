# CAEOS — Constitutional AI Engineering Governance Operating System
## v2.2 — Replit Project Memory & State Documentation

**آخر تحديث:** 7 يونيو 2026 — Phase 20 مُنجزة (Constitution-as-Code + Multi-Model Review + Compliance Dashboard + Global Shortcuts)  
**الحالة:** نشط ويعمل بالكامل — PostgreSQL مُتاح — جميع المراحل 0-20 مُنجزة ✅  
**التقييم:** 89/100 → مسار نحو 100/100

---

## 🏗️ نظرة عامة على المشروع

CAEOS هو مترجم معماري دستوري من الجيل التالي. يحول أي فكرة برمجية خام إلى مواصفات هندسية كاملة عبر خط أنابيب من 5 مراحل إلزامية غير قابلة للتجاوز.

**المفهوم الجوهري:** بدلاً من أن يكتب المطور كوداً عشوائياً، يُدخل نيته أولاً في CAEOS الذي يفرض دستوراً هندسياً صارماً قبل كتابة أي سطر كود.

---

## ⚙️ المعمارية التقنية الفعلية

### Stack الكامل:
- **Frontend:** React 19 + TypeScript + Vite 6 + Tailwind CSS 4
- **Backend:** Express (Node.js) + TSX
- **Database:** PostgreSQL (Replit managed — DATABASE_URL متاح)
- **Package Manager:** npm
- **Port:** 5000
- **Dev Command:** `npm run dev` → `tsx server.ts`
- **Build:** `vite build && esbuild server.ts --bundle --platform=node --format=cjs`

### محرك الذكاء الاصطناعي:
- **النموذج:** `qwen-max` (Alibaba DashScope)
- **Base URL:** `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`
- **API Key:** يُحمَّل من `DASHSCOPE_API_KEY` env secret (مع fallback مؤقت)
- **المتوافق مع:** OpenAI API format

### محركات التحدث (TTS):
**الترتيب الإلزامي (Smart Cascade):**
1. **Google Cloud TTS** (Primary — Neural2 Arabic) → env: `GOOGLE_TTS_KEY`
2. **ElevenLabs** (Primary — Daniel voice `onwK4e9ZLuTAKqWW03F9`) → env: `ELEVENLABS_KEY`  
3. **DashScope CosyVoice** (Fallback — يُفعَّل تلقائياً عند استنفاد رصيد الأساسيَّين)

**القاعدة:** جميع مفاتيح TTS تُدار server-side فقط. المتصفح لا يرى أي مفاتيح.

---

## 🗄️ قاعدة البيانات (PostgreSQL)

### الجداول المُنشأة:
| الجدول | الوظيفة |
|--------|---------|
| `projects` | المشاريع الرئيسية (name, intent, system_type, locale) |
| `constitutions` | الدساتير الهندسية (laws JSONB, hash) |
| `blueprints` | البلوبرنت التقني (folders, files JSONB) |
| `amendments` | سجل التعديلات (status, score, decision) |
| `forecasts` | توقعات الصحة المعمارية |

### Auto-Save:
- عند اكتمال خط الأنابيب (Blueprint + Forecast) → يُحفظ تلقائياً في PostgreSQL
- localStorage يبقى كـ backup للمشاريع الحالية

---

## 🛣️ نقاط النهاية (API Endpoints)

| المسار | الوظيفة | Rate Limit |
|--------|---------|------------|
| `GET /api/health` | حالة النظام + DB + مفاتيح | لا يوجد |
| `POST /api/settings/backup` | تفعيل/تعطيل وضع المحاكاة | لا يوجد |
| `POST /api/ai/analyze` | المرحلة 1: استخراج النوايا | 30/دقيقة |
| `POST /api/ai/interrogate` | المرحلة 2: الاستجواب العميق | 30/دقيقة |
| `POST /api/ai/decision` | المرحلة 3: مجلس القرارات | 30/دقيقة |
| `POST /api/ai/constitution` | المرحلة 4: صياغة الدستور | 30/دقيقة |
| `POST /api/ai/blueprint` | المرحلة 5: التخطيط التقني | 30/دقيقة |
| `POST /api/ai/forecast` | توقعات الصحة المعمارية | 30/دقيقة |
| `POST /api/ai/chat` | المدقق الأمني (Red Team) | 30/دقيقة |
| `POST /api/ai/compare` | مقارنة الأنماط المعمارية | 30/دقيقة |
| `POST /api/ai/amend` | مراجعة التعديلات | 30/دقيقة |
| `POST /api/tts` | توليد الصوت (Smart Cascade) | 20/دقيقة |
| `GET /api/projects` | قائمة المشاريع المحفوظة | لا يوجد |
| `POST /api/projects` | حفظ مشروع جديد | لا يوجد |
| `GET /api/projects/:id` | تفاصيل مشروع كامل | لا يوجد |
| `DELETE /api/projects/:id` | حذف مشروع | لا يوجد |
| `POST /api/projects/:id/constitution` | حفظ دستور | لا يوجد |
| `POST /api/projects/:id/blueprint` | حفظ blueprint | لا يوجد |
| `POST /api/projects/:id/amendments` | حفظ تعديل | لا يوجد |
| `GET /api/stats` | إحصاءات المنصة | لا يوجد |

---

## 📁 هيكل الملفات الرئيسية

```
/
├── server.ts                          (~1912 سطر — Backend كامل + PostgreSQL)
├── src/
│   ├── App.tsx                        (~2240 سطر — Frontend كامل)
│   ├── types.ts                       (160 سطر — TypeScript interfaces)
│   └── components/
│       ├── ArchitectureGraph.tsx      (613 سطر — D3.js topology map)
│       ├── ErrorBoundary.tsx          (جديد — React Error Boundary)
│       ├── SovereignAgentGuide.tsx    (183 سطر — دليل المستخدم)
│       ├── SovereignAuditor.tsx       (654 سطر — المدقق الأمني)
│       ├── SovereignComparison.tsx    (238 سطر — المقارنة المعمارية)
│       ├── SovereignFinalReport.tsx   (1323 سطر — التقرير النهائي)
│       ├── SovereignVoiceNarrator.tsx (800+ سطر — الراوي الصوتي)
│       ├── StageLoadingSkeleton.tsx   (جديد — 6 أنواع skeleton loading)
│       └── ZenAudioEngine.tsx         (جديد — مشغل موسيقى توليدية حقيقية)
├── DEVELOPMENT_PLAN.md               (خطة التطوير الشاملة — محدّثة Phase 3)
├── DEVELOPMENT_PLAN_V2.md            (جديد — خطة ثورية Phase 4-7 + تقييم شامل)
├── replit.md                          (هذا الملف — الذاكرة والتوثيق)
└── package.json
```

---

## 🎭 ميزات المشروع الفعلية

### خط الأنابيب الخماسي:
1. **تحليل النوايا (Stage 1):** يستخرج الأهداف والكيانات والمخاطر والحساسيات
2. **الاستجواب العميق (Stage 2):** يولّد 4 أسئلة تقنية مصيرية بخيارات مقارنة
3. **مجلس القرارات (Stage 3):** يقيّم الإجابات ويوصي بـ DB + Backend + Styling
4. **دستور القوانين (Stage 4):** يصيغ 4 قوانين هندسية صارمة + Constitutional Hash
5. **التنفيذ والتدقيق (Stage 5):** Blueprint + Forecast + Red Team Auditor

### الراوي الصوتي:
- 18+ شخصية راوٍ مميزة (سينمائي، محترف، دراما، طبيعي، أساسي)
- لهجة مصرية عامية طبيعية 95%
- تلقائية التشغيل قابلة للتخصيص
- Teleprompter مع تظليل الكلمات في الوقت الحقيقي
- ثلاثة محركات TTS بكاسكيد ذكي

### المكونات الإضافية:
- **ArchitectureGraph:** خريطة D3.js تفاعلية للمعمارية
- **SovereignAuditor:** مدقق أمني للكود ضد الدستور
- **SovereignComparison:** مقارنة المعماريات (Monolith vs Cloud-Native vs Conforming)
- **ZenAudioEngine (مُرقَّى):** مشغل موسيقى توليدية حقيقية — 5 مقطوعات (بيانو، ماقام شرقي، جاز، أوركسترا، إلكتروني) — مخفي خلف أيقونة ♪ في الهيدر
- **StageLoadingSkeleton:** 6 أنواع من الـ skeleton animation
- **API Playground:** ملعب حي لاختبار الـ API
- **ErrorBoundary:** حماية المكونات من الانهيار

### تصدير المشاريع (مُرقَّى):
- **ZIP Export:** ملفات الكود + CONSTITUTION.md + README + .caeos
- **PDF Export:** تقرير HTML احترافي قابل للطباعة (4 أقسام، A4)
- **GitHub Export:** إنشاء repo + commit كامل عبر Git Trees API

---

## 🔒 الأمان (Security State)

| الجانب | الحالة |
|--------|--------|
| TTS API Keys | ✅ Server-Side فقط |
| مفاتيح AI/TTS | ⚠️ تُحمَّل من env مع fallback (انقل للـ Secrets) |
| Rate Limiting | ✅ 30 req/min للـ AI، 20 req/min للـ TTS |
| Input Validation | ✅ تحقق أساسي |
| Error Boundaries | ✅ مُضافة على المكونات الرئيسية |
| HTTPS | ✅ عبر Replit proxy |

### المفاتيح المُعدَّة (7 يونيو 2026 ✅):
- `DASHSCOPE_API_KEY` ✅ — مُضاف في Replit Secrets + `caeos-settings.json`
- `GEMINI_API_KEY` ✅ — مُضاف في Replit Secrets + `caeos-settings.json` (geminiApiKeyOverride)
- `ELEVENLABS_KEY` ✅ — مُضاف في Replit Secrets + `caeos-settings.json`
- `GOOGLE_TTS_KEY` — يحتاج إضافة لاحقاً (اختياري)

**ملاحظة:** `caeos-settings.json` في جذر المشروع يحتوي المفاتيح ويُحمَّل عند الـ startup قبل process.env

---

## 💾 الحالة والاستمرارية

- **حفظ المشاريع:** PostgreSQL (أساسي) + `localStorage` (backup)
- **حفظ الإعدادات:** `localStorage` → مفتاح `caeos_settings`
- **سجل الراوي:** `localStorage` → مفتاح `caeos_selected_storyteller`
- **قاعدة بيانات:** PostgreSQL — DATABASE_URL متاح ✅

---

## 🐛 مشاكل تم حلها (مُحدَّث)

1. **runtime crash `q.options.map is not a function`** → تم إصلاحه
2. **ElevenLabs voice deleted** → استبدل بـ Daniel
3. **مفاتيح TTS مكشوفة في client** → نُقلت server-side
4. **مسارات API Gemini** → إعادة تسمية لـ `/api/ai/*`
5. **BUG-002: Fake 82% amendment score** → إزالة الـ fallback المُضلل ✅
6. **BUG-004: ZenAudioEngine ghost oscillators** → إضافة 80ms teardown delay ✅
7. **لا يوجد Error Boundaries** → إضافة ErrorBoundary.tsx ✅
8. **لا يوجد DB persistence** → ربط PostgreSQL + Auto-Save ✅

---

## 🚀 تفضيلات المستخدم

- اللغة الافتراضية للواجهة: **عربي (ar)**
- الراوي المفضل: ماجد (Cinematic)
- وضع TTS: **auto** (Google → ElevenLabs → DashScope)
- الصارمية: 95% عامية مصرية
- نموذج الذكاء الاصطناعي: qwen-max
- البيئة: Replit (port 5000، allowedHosts: true)

---

## 📋 ما تم تنفيذه من خطة التطوير

### المرحلة الصفر — مُنجزة ✅
- [x] حذف `@google/genai` غير المستخدم
- [x] إضافة Rate Limiting (express-rate-limit)
- [x] إعادة تسمية endpoints: `/api/gemini/*` → `/api/ai/*`
- [x] نقل مفاتيح TTS إلى Server-Side فقط
- [x] نظام TTS ذكي: Google → ElevenLabs → DashScope cascade
- [x] لوحة الإعدادات: إزالة حقول API keys

### المرحلة الأولى — مُنجزة ✅
- [x] إصلاح Fake Amendment Score (BUG-003)
- [x] إصلاح ZenAudioEngine Ghost Oscillators (BUG-004)
- [x] إضافة Error Boundaries على المكونات الرئيسية
- [x] ربط PostgreSQL + إنشاء Schema الكامل
- [x] Auto-Save للمشاريع في PostgreSQL
- [x] 7 endpoints جديدة للـ DB
- [x] Health endpoint يُظهر حالة DB والمفاتيح
- [x] تحديث `loadEnvKey()` مع تحذيرات مناسبة

### المرحلة الثانية — مُنجزة ✅
- [x] نقل مفاتيح API لـ Replit Secrets
- [x] ZIP Export (ملفات الكود + CONSTITUTION.md + .caeos)
- [x] إصلاح WEAK-004: Scored Voice Matching

### المرحلة الثالثة — مُنجزة ✅
- [x] AI Streaming SSE (كل المراحل الخمس)
- [x] Zod Schema Validation (6 endpoints)
- [x] Loading Skeleton Components (6 variants)
- [x] PDF Export (HTML print-optimized — بدون Puppeteer)
- [x] GitHub Repository Creator (Git Trees API)
- [x] D3 Graph Layer Clustering (5 bands + forceY)
- [x] موسيقى توليدية حقيقية (5 مقطوعات: بيانو، ماقام، جاز، أوركسترا، إلكتروني)
- [x] مشغل موسيقى مخفي خلف أيقونة ♪ (popup panel)
- [x] أزرار تصدير: ZIP + PDF + GitHub في واجهة Blueprint

### المرحلة الرابعة — مُنجزة ✅ (29 مايو 2026)
- [x] Streaming Error Recovery: retry/backoff في streamAICall (maxRetries=3، exponential delay)
- [x] Blueprint Code Generator: `/api/ai/codegen` + زر ⚡ في UI + Modal بكود TypeScript حقيقي
- [x] Architecture Cost Estimator: `/api/ai/cost-estimate` + widget تلقائي (AWS/GCP/Budget) بعد Forecast
- [x] Dark/Light Mode Toggle: زر 🌙/☀️ في الهيدر + CSS filter + localStorage persistence
- [x] Trust Proxy Fix: `app.set("trust proxy", 1)` لإصلاح تحذيرات rate-limiter
- [x] MASTER_PLAN.md: خطة موحدة تجمع كل خطط التطوير الثلاث

### المرحلة الخامسة — مُنجزة ✅ (29 مايو 2026)
- [x] **CRITICAL: Deployment Build Fix** — حذف `createRequire(import.meta.url)` → `import archiver from "archiver"` — dist/server.cjs يُبنى بنجاح (197 KB)
- [x] **ElevenLabs Cascade Fix** — Cascade عند أي خطأ (400/401/402/404) بدل quota errors فقط
- [x] **ElevenLabs Voice Fix** — Daniel (محذوف) → Adam `pNInz6obpgDQGcFmaJgB`
- [x] **DashScope TTS Native API** — URL صحيح + native CosyVoice endpoint بدل OpenAI-compatible path الخاطئ
- [x] **Zod defaultMetric Fix** — إصلاح TypeScript type error في ForecastSchema
- [x] **Constitution Versioning** — جدول DB + 3 endpoints + History Modal + Diff View ملوَّن + Auto-save + Restore

### المرحلة السادسة A — مُنجزة ✅ (29 مايو 2026)
- [x] **خط Tajawal Arabic** — يُطبَّق على كل المشروع في `index.css` (300/400/500/700/800/900)
- [x] **هيدر محترف جديد** — h=14 سطر واحد محكم: Shield+CAEOS+v1.0 ← Status Center → Controls
- [x] **إلغاء Browser TTS نهائياً** — حذف `handlePlayBrowser` كاملاً + `utteranceRef` + `isSupported`
- [x] **TTS Error Banner** — عرض خطأ قابل للإغلاق بدل Fallback صامت للمتصفح
- [x] **إزالة Browser من إعدادات TTS** — Grid 4 خيارات: auto/google/elevenlabs/dashscope فقط
- [x] **زر فيديو توضيحي** — في قسم الهيرو مع Play icon + ExternalLink
- [x] **CAEOS_STATUS_REPORT_2026.md** — تقرير شامل: تقييم 69/100 + نقاط الضعف + 8 مقترحات ثورية
- [x] **CAEOS_PLAN_PHASE7.md** — خطة تنفيذية: 6 مراحل (7A-7F) مع تفاصيل تقنية + جدول زمني

### Phase 10 Quick Wins — مُنجزة ✅ (29 مايو 2026)
- [x] **إصلاح فيديو الهيرو في الوضع الليلي** — opacity رُفع من 0.07 إلى 0.18/0.20 + counter-filter في Light Mode
- [x] **إصلاح ألوان الوضع النهاري** — تغيير filter من `invert(0.92)` → `invert(1)` للحفاظ على العلاقات اللونية
- [x] **TutorialVideoTemplate.tsx مكتمل** — 7 مشاهد + شريط تحكم كامل (prev/next/play/pause/progress/fullscreen)
- [x] **Lazy Loading** — 11 مكون ثقيل تحوّل لـ React.lazy() + Suspense boundaries
- [x] **مراجعة شاملة** — CAEOS_REVIEW_2026_V2.md (تقييم 78/100)
- [x] **خطة Phase 10** — CAEOS_PHASE10_PLAN.md (7 مراحل، 28 يوم، هدف 95/100)

### المرحلة الثامنة A — مُنجزة ✅ (29 مايو 2026)
- [x] **TypeScript Fix Complete** — تثبيت `@types/react + @types/react-dom` المفقودَين → 0 أخطاء TypeScript
- [x] **elevenLabsVoiceId Bug Fix** — `onwK4e9ZLuTAKqWW03F9` (Daniel محذوف) → `pNInz6obpgDQGcFmaJgB` (Adam)
- [x] **OnboardingGuide.tsx** — 8 شرائح + feature cards + Arabic/English + "لا تعرض مجدداً" + keyboard nav
- [x] **Header Guide Button** — زر "?" في الهيدر يفتح الدليل
- [x] **Keyboard Shortcut "?"** — يفتح الدليل من أي مكان + "دليل الاستخدام" في الفوتر
- [x] **CAEOS_TEST_REPORT.md** — تقرير اختبار شامل: endpoints، TypeScript، أمان، UX
- [x] **CAEOS_PHASE8_PLAN.md** — خطة تطوير مفصلة: 8A-8F + توصيات ثورية Phase 9

### المرحلة 17-18 — مُنجزة ✅ (7 يونيو 2026)
- [x] **Autonomous Code Builder** — وكيل AI مبرمج ذاتي كامل (مثل Cursor/Claude Code)
  - `AutonomousBuilder.tsx` (600+ سطر) — واجهة IDE كاملة: file tree + code editor + agent logs
  - `/api/ai/build-project` — SSE endpoint يبني كل ملف بكود حقيقي من qwen3-max
  - زر "🤖 ابنِ المشروع" في قسم Blueprint
  - typewriter effect للكود + ZIP download بـ fflate
- [x] **Electron Desktop App** — تطبيق سطح مكتب كامل (Win/Mac/Linux)
  - `electron/main.cjs` — يشغل السيرفر ويفتح نافذة BrowserWindow
  - `electron/preload.cjs` — contextBridge آمن للـ API
  - `electron-builder.json` — تهيئة بناء Win (NSIS+ZIP) + Mac (DMG) + Linux (AppImage+deb)
  - npm scripts: `electron:dev`, `electron:build`, `electron:build:win`, `electron:build:mac`, `electron:build:linux`
  - `package.json` مُحدَّث: version 2.0.0, productName "CAEOS", main "electron/main.cjs"

### المرحلة 11-16 — مُنجزة ✅ (7 يونيو 2026)
- [x] **Constitution Marketplace** — متجر كامل مع 5 دساتير seed، domain filter، star/fork/publish
- [x] **Constitutional Judge** — `/api/ai/judge` + JudgePanel.tsx (تحليل الكود ضد الدستور)
- [x] **Pipeline Checkpoints** — useCheckpoints.ts (auto-save كل مرحلة في localStorage)
- [x] **MarketplacePage.tsx** — 447 سطر، lazy loaded، fork يُحمِّل الدستور في Stage 3
- [x] **JudgePanel.tsx** — 269 سطر، violations مُفصَّلة + severity + اقتراحات
- [x] **Windows Installer** — CAEOS Setup 1.5.0.exe (NSIS) + CAEOS-1.5.0-win.zip (portable)
- [x] **CAEOS_REVIEW_JUNE2026.md** — تقرير شامل 82/100 + 10 مقترحات ثورية
- [x] **CAEOS_DEVPLAN_2026_V4.md** — خطة 6 مراحل (82→95/100) في 12 أسبوعاً

### المرحلة 19 — مُنجزة ✅ (7 يونيو 2026)
- [x] **API Keys في المشروع** — `caeos-settings.json` يحتوي Gemini + DashScope + ElevenLabs keys
- [x] **Replit Secrets** — GEMINI_API_KEY + DASHSCOPE_API_KEY + ELEVENLABS_KEY مُضافة
- [x] **GEMINI_API_KEY_OVERRIDE** — متغير جديد في server.ts يُحمَّل من local file أولاً
- [x] **callGemini + synthGemini + isGeminiAvailable** — كلها تستخدم GEMINI_API_KEY_OVERRIDE
- [x] **Health Endpoint** — أضاف `keysActive` object يعكس المفاتيح الفعلية النشطة
- [x] **Settings UI** — إضافة حقل Google Gemini في صفحة الإعدادات (5 مفاتيح الآن)
- [x] **Settings GET/POST** — دعم كامل لـ geminiApiKeyOverride (masking + reload)
- [x] **project_memory.json → v2.0.0** — تحديث شامل بكل المكونات والـ endpoints والـ hooks
- [x] **CAEOS_REVIEW_2026_V3.md** — تقرير 85/100 + 10 اقتراحات ثورية
- [x] **CAEOS_DEVPLAN_2026_V5.md** — خطة 6 مراحل (85→97/100) في 6 أسابيع
- [x] **windows-installer/** — install.bat + uninstall.bat + README.txt
- [x] **CAEOS-v2.1-win.zip (178MB)** — حزمة Windows كاملة تشمل:
  - app.asar مُحدَّث (frontend + Gemini key field)
  - server.cjs مُحدَّث (GEMINI_API_KEY_OVERRIDE fix)
  - caeos-settings.json (API keys)
  - install.bat / uninstall.bat / README.txt

### المرحلة 20 — مُنجزة ✅ (7 يونيو 2026)
- [x] **Constitution-as-Code (ثوري)** — `/api/export/eslint` يُولِّد `.eslintrc.cjs` من قوانين الدستور تلقائياً
- [x] **Pre-commit Hooks Generator** — `/api/export/precommit` يُنشئ Husky + lint-staged + Constitutional Guard
- [x] **Multi-Model Review** — `/api/ai/multi-review` + `MultiReviewPanel.tsx` — Qwen3-Max + Gemini 2.5 بالتوازي
- [x] **Compliance Dashboard** — `ComplianceDashboard.tsx` — فحص batch لملفات متعددة ضد الدستور
- [x] **Global Keyboard Shortcuts** — معالج `keydown` عالمي (9 اختصارات: K/S/M/B/J/E/R/C/G)
- [x] **Export Center موسَّع** — أصبح 14 تصدير: + ESLint + Pre-commit + Multi-Review + Compliance
- [x] **KeyboardShortcutsPanel مُحدَّث** — يعكس الـ 9 اختصارات الجديدة
- [x] **CAEOS_REVIEW_2026_V4.md** — تقرير 89/100 + 10 اقتراحات ثورية (مسار → 100/100)
- [x] **CAEOS_DEVPLAN_2026_V6.md** — خطة 4 أسابيع (89→100/100): Badges + Coach + Diff + Timeline + Auth
- [x] **CAEOS-v2.2-win.zip (176MB)** — حزمة Windows كاملة مُحدَّثة

### API endpoints الجديدة (يونيو 2026 — Phase 20):
| المسار | الوظيفة |
|--------|---------|
| `GET /api/marketplace` | قائمة الدساتير مع فلتر domain/search |
| `POST /api/marketplace/publish` | نشر دستور في المتجر |
| `POST /api/marketplace/fork/:id` | نسخ دستور |
| `POST /api/marketplace/star/:id` | تسجيل إعجاب |
| `POST /api/ai/judge` | المحكّم الدستوري (فحص كود) |
| `POST /api/export/eslint` | ESLint config من قوانين الدستور |
| `POST /api/export/precommit` | Husky + lint-staged + Constitutional Guard (ZIP) |
| `POST /api/ai/multi-review` | مراجعة موازية بـ Qwen3-Max + Gemini 2.5 |
