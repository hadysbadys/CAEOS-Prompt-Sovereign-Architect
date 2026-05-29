# CAEOS — Constitutional AI Engineering Governance Operating System
## v1.0 — Replit Project Memory & State Documentation

**آخر تحديث:** 29 مايو 2026  
**الحالة:** نشط ويعمل بالكامل

---

## 🏗️ نظرة عامة على المشروع

CAEOS هو مترجم معماري دستوري من الجيل التالي. يحول أي فكرة برمجية خام إلى مواصفات هندسية كاملة عبر خط أنابيب من 5 مراحل إلزامية غير قابلة للتجاوز.

**المفهوم الجوهري:** بدلاً من أن يكتب المطور كوداً عشوائياً، يُدخل نيته أولاً في CAEOS الذي يفرض دستوراً هندسياً صارماً قبل كتابة أي سطر كود.

---

## ⚙️ المعمارية التقنية الفعلية

### Stack الكامل:
- **Frontend:** React 19 + TypeScript + Vite 6 + Tailwind CSS 4
- **Backend:** Express (Node.js) + TSX
- **Package Manager:** npm
- **Port:** 5000
- **Dev Command:** `npm run dev` → `tsx server.ts`
- **Build:** `vite build && esbuild server.ts --bundle --platform=node --format=cjs`

### محرك الذكاء الاصطناعي:
- **النموذج:** `qwen-max` (Alibaba DashScope)
- **Base URL:** `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`
- **API Key:** مضمّن في server.ts (env: `DASHSCOPE_API_KEY`)
- **المتوافق مع:** OpenAI API format
- **ملاحظة:** تم الانتقال الكامل من Gemini إلى Qwen. حزمة `@google/genai` تم حذفها بالكامل.

### محركات التحدث (TTS):
**الترتيب الإلزامي (Smart Cascade):**
1. **Google Cloud TTS** (Primary — Neural2 Arabic) → env: `GOOGLE_TTS_KEY`
2. **ElevenLabs** (Primary — Daniel voice `onwK4e9ZLuTAKqWW03F9`) → env: `ELEVENLABS_KEY`  
3. **DashScope CosyVoice** (Fallback — يُفعَّل تلقائياً عند استنفاد رصيد الأساسيَّين)

**القاعدة:** جميع مفاتيح TTS تُدار server-side فقط. المتصفح لا يرى أي مفاتيح.

---

## 🛣️ نقاط النهاية (API Endpoints)

| المسار | الوظيفة | Rate Limit |
|--------|---------|------------|
| `GET /api/health` | حالة النظام | لا يوجد |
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

**ملاحظة مهمة:** المسارات القديمة `/api/gemini/*` تم إزالتها كاملاً واستبدالها بـ `/api/ai/*`.

---

## 📁 هيكل الملفات الرئيسية

```
/
├── server.ts                          (1700+ سطر — Backend كامل)
├── src/
│   ├── App.tsx                        (2260+ سطر — Frontend كامل)
│   ├── types.ts                       (160 سطر — TypeScript interfaces)
│   └── components/
│       ├── ArchitectureGraph.tsx      (613 سطر — D3.js topology map)
│       ├── SovereignAgentGuide.tsx    (183 سطر — دليل المستخدم)
│       ├── SovereignAuditor.tsx       (654 سطر — المدقق الأمني)
│       ├── SovereignComparison.tsx    (238 سطر — المقارنة المعمارية)
│       ├── SovereignFinalReport.tsx   (1323 سطر — التقرير النهائي)
│       ├── SovereignVoiceNarrator.tsx (800+ سطر — الراوي الصوتي)
│       └── ZenAudioEngine.tsx         (362 سطر — محرك الصوت البيئي)
├── DEVELOPMENT_PLAN.md               (خطة التطوير الشاملة)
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
- 15+ شخصية راوٍ مميزة (سينمائي، محترف، دراما، طبيعي، أساسي)
- لهجة مصرية عامية طبيعية 95%
- تلقائية التشغيل قابلة للتخصيص
- Teleprompter مع تظليل الكلمات في الوقت الحقيقي
- ثلاثة محركات TTS بكاسكيد ذكي

### المكونات الإضافية:
- **ArchitectureGraph:** خريطة D3.js تفاعلية للمعمارية
- **SovereignAuditor:** مدقق أمني للكود ضد الدستور
- **SovereignComparison:** مقارنة المعماريات (Monolith vs Cloud-Native vs Conforming)
- **ZenAudioEngine:** محرك صوت بيئي (Theta, Ocean, Cosmic waves)
- **API Playground:** ملعب حي لاختبار الـ API

---

## 🔒 الأمان (Security State)

| الجانب | الحالة |
|--------|--------|
| TTS API Keys | ✅ Server-Side فقط (لا تُرسَل للمتصفح) |
| AI API Key (Qwen) | ⚠️ مضمّن في server.ts (يُفضَّل نقله لـ env) |
| Rate Limiting | ✅ 30 req/min للـ AI، 20 req/min للـ TTS |
| Input Validation | ✅ تحقق أساسي |
| HTTPS | ✅ عبر Replit proxy |

---

## 💾 الحالة والاستمرارية

- **حفظ المشاريع:** `localStorage` فقط (مؤقت)
- **حفظ الإعدادات:** `localStorage` → مفتاح `caeos_settings`
- **سجل الراوي:** `localStorage` → مفتاح `caeos_selected_storyteller`
- **قاعدة بيانات:** لا تُستخدم حالياً (PostgreSQL متاح للمستقبل)

---

## 🐛 مشاكل تم حلها

1. **runtime crash `q.options.map is not a function`:** Qwen كان يُرجع string بدل array → تم إصلاحه بـ:
   - تحسين الـ prompt لتوضيح schema
   - Backend sanitization في server.ts
   - Frontend `Array.isArray()` guards

2. **ElevenLabs voice deleted:** صوت Adam القديم محذوف → استبدل بـ Daniel `onwK4e9ZLuTAKqWW03F9`

3. **مفاتيح API مكشوفة في client:** تم نقل جميع مفاتيح TTS إلى server-side

4. **مسارات API تحمل اسم Gemini:** تم الإعادة التسمية الكاملة من `/api/gemini/*` → `/api/ai/*`

---

## 🚀 تفضيلات المستخدم

- اللغة الافتراضية للواجهة: **عربي (ar)**
- الراوي المفضل: ماجد (Cinematic)
- وضع TTS: **auto** (Google → ElevenLabs → DashScope)
- الصارمية: 95% عامية مصرية
- نموذج الذكاء الاصطناعي: qwen-max
- البيئة: Replit (port 5000، allowedHosts: true)

---

## 📋 ما تم تنفيذه من خطة التطوير (المرحلة الأولى)

- [x] حذف `@google/genai` غير المستخدم
- [x] إضافة Rate Limiting (express-rate-limit)
- [x] إعادة تسمية endpoints: `/api/gemini/*` → `/api/ai/*`
- [x] نقل مفاتيح TTS إلى Server-Side فقط
- [x] نظام TTS ذكي: Google → ElevenLabs → DashScope (cascade عند نفاد الرصيد)
- [ ] ربط PostgreSQL (الأولوية القادمة)
- [ ] تصدير PDF + ZIP
- [ ] AI Streaming (SSE)
- [ ] GitHub Integration
