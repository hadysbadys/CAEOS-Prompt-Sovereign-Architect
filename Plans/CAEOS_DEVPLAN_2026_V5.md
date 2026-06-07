# CAEOS — خطة التطوير الشاملة v5
## مسار 85/100 → 97/100
**التاريخ:** 7 يونيو 2026  
**المُنفِّذ:** CAEOS Sovereign Agent  
**الأفق الزمني:** 6 أسابيع

---

## 🎯 الهدف الاستراتيجي

تحويل CAEOS من **أداة بناء دساتير** إلى **منصة governance ذكية شاملة** تُستخدم يومياً من فرق هندسية حقيقية.

---

## 📋 المراحل التنفيذية

### المرحلة A — الإصلاحات الفورية (يوم 1 ✅ مُنجزة)
**الهدف:** رفع الاستقرار + ضمان عمل جميع المفاتيح

| المهمة | الحالة | الملاحظة |
|--------|--------|----------|
| حفظ API keys في `caeos-settings.json` | ✅ | Gemini + DashScope + ElevenLabs |
| إضافة `GEMINI_API_KEY_OVERRIDE` في server.ts | ✅ | يُحمَّل من local file أولاً |
| تحديث `callGemini` و`synthGemini` لاستخدام Override | ✅ | |
| تحديث `isGeminiAvailable` | ✅ | |
| تحديث health endpoint `keysActive` | ✅ | |
| إضافة env vars في Replit | ✅ | |
| تحديث `project_memory.json` → v2.0.0 | ✅ | |
| تقرير المراجعة V3 | ✅ | 85/100 |

---

### المرحلة B — تحسينات UI فورية (أسبوع 1)
**الهدف:** تحسين تجربة المستخدم وإزالة friction points

#### B-001: حقل Gemini API Key في Settings Page
- إضافة حقل `geminiApiKeyOverride` في Settings UI
- إظهار status indicator: ✅ مُعدّ / ❌ مفقود
- قابل للإخفاء (password field)
- اختبار الاتصال بضغطة زر

#### B-002: Keyboard Shortcuts كاملة
- `S` → يفتح Settings
- `M` → يفتح Marketplace  
- `B` → يفتح Autonomous Builder
- `J` → يفتح Judge Panel
- `G` → يفتح Game Mode
- تحديث KeyboardShortcutsPanel لعرض الاختصارات الجديدة

#### B-003: API Key Status Banner
- شريط في أعلى الصفحة عند عدم وجود أي مفتاح AI
- يوجه المستخدم لإضافة المفتاح في Settings
- يختفي عند إضافة مفتاح صالح

#### B-004: تحسين Error Messages
- رسائل خطأ أوضح عند فشل AI
- اقتراح: "جرب Gemini بدلاً من Qwen"
- زر "إعادة المحاولة" في كل مرحلة

---

### المرحلة C — Constitution-as-Code (أسبوع 2)
**الهدف:** تصدير الدستور كأدوات قابلة للتطبيق تلقائياً

#### C-001: ESLint Config Generator
- تحويل قوانين الدستور إلى `.eslintrc.json` مخصص
- قواعد: naming conventions, import restrictions, complexity limits
- `/api/export/eslint` endpoint جديد

#### C-002: GitHub Actions Workflow
- تحسين `/api/export/ci` الحالي:
  - إضافة CAEOS compliance check step
  - تشغيل judge على كل PR تلقائياً
  - badge في README

#### C-003: Pre-commit Hooks
- ملف `.husky/pre-commit` يُشغّل فحص بسيط ضد الدستور
- يمنع commit إذا انتهكت قاعدة حرجة

---

### المرحلة D — Compliance Dashboard (أسبوع 3)
**الهدف:** visibility فورية على صحة الكود

#### D-001: مكوّن ComplianceDashboard.tsx جديد
- رفع مجلد/ملفات للفحص
- نسبة الامتثال لكل ملف (%)
- خريطة حرارية للانتهاكات
- تقرير PDF قابل للتصدير

#### D-002: Constitution Diff Viewer
- مقارنة إصدارين من الدستور
- إظهار: ما أُضيف (أخضر) / ما حُذف (أحمر) / ما تغيّر (أصفر)
- تحليل تأثير التغيير على الكود الحالي
- تحسين لـ ConstitutionVersioning الموجود

#### D-003: Governance Score Timeline
- مخطط زمني لنقاط الامتثال عبر الإصدارات
- يُظهر تحسن أو تراجع جودة الكود

---

### المرحلة E — Offline Mode + Performance (أسبوع 4)
**الهدف:** يعمل بدون إنترنت + Cold Start أسرع

#### E-001: Service Worker + Cache
- تخزين آخر نتائج كل مرحلة في IndexedDB
- "وضع المعاينة": إظهار آخر نتائج بدون AI
- مزامنة عند عودة الاتصال

#### E-002: Route-level Code Splitting
- تقسيم server.ts لـ modules (ai.ts, tts.ts, db.ts, settings.ts)
- Lazy route registration
- تقليل Cold Start من 3-5 ثانية → أقل من 1 ثانية

#### E-003: LLM Response Cache
- Cache نتائج المراحل التي لا تتغير كثيراً (مرحلة 1 و4)
- مفتاح الـ cache: hash(intent + decisions)
- TTL: 24 ساعة

---

### المرحلة F — Windows Installer + Distribution (أسبوع 5)
**الهدف:** توزيع احترافي لتطبيق سطح المكتب

#### F-001: NSIS Windows Installer
- `CAEOS-Setup-2.0.exe` (مع WINE على Linux أو cross-compilation)
- يثبت في `C:\Program Files\CAEOS`
- يُنشئ shortcut في Desktop + Start Menu
- Uninstaller في Programs & Features

#### F-002: Auto-Update (Electron)
- `electron-updater` integration
- يتحقق من الإصدار الجديد عند الفتح
- تحديث صامت في الخلفية
- إشعار "إصدار جديد متاح"

#### F-003: Windows Batch Installer (بديل فوري)
- `install.bat` — يُنشئ shortcuts + Registry entries
- `uninstall.bat` — يُزيل التطبيق
- لا يحتاج WINE — يعمل مباشرة على Windows

---

### المرحلة G — Enterprise Features (أسبوع 6)
**الهدف:** جاهزية للاستخدام في الشركات

#### G-001: CAEOS Webhook System
- تسجيل webhooks لـ Slack/Teams/Discord
- events: constitution_created, blueprint_approved, violation_detected
- `/api/webhooks` CRUD endpoints
- UI لإدارة الـ webhooks

#### G-002: Multi-Agent Constitutional Review
- 3 نماذج AI تراجع نفس الدستور
- Gemini + Qwen + (نموذج ثالث) بالتوازي
- قرار بالإجماع أو أغلبية
- `/api/ai/multi-review` endpoint

#### G-003: CAEOS Brain — الذاكرة الذكية
- تحليل أنماط الدساتير الناجحة
- توصيات تلقائية بناءً على domain
- "المشاريع المشابهة استخدمت: PostgreSQL + Event Sourcing"

---

## 📊 مؤشرات النجاح

| المرحلة | النقاط المتوقعة | الموعد |
|---------|----------------|--------|
| A (مُنجزة) | 85/100 | يوم 1 ✅ |
| A + B | 88/100 | أسبوع 1 |
| + C | 91/100 | أسبوع 2 |
| + D | 93/100 | أسبوع 3 |
| + E | 95/100 | أسبوع 4 |
| + F | 96/100 | أسبوع 5 |
| + G | 97/100 | أسبوع 6 |

---

## 🔧 Stack التقنية المستخدم

| الطبقة | التقنية | الإصدار |
|--------|---------|---------|
| Frontend | React + TypeScript + Vite | 19 / 5 / 6 |
| Styling | Tailwind CSS | 4 |
| Backend | Express + TSX | Latest |
| Database | PostgreSQL | Replit Managed |
| AI Primary | Alibaba DashScope (qwen3-max) | API v1 |
| AI Fallback | Google Gemini | gemini-2.0-flash |
| TTS | Google/ElevenLabs/DashScope CosyVoice | Cascade |
| Desktop | Electron | Latest |
| Build | esbuild + electron-builder | Latest |

---

## 📁 الملفات الجوهرية للمطورين

```
CAEOS/
├── caeos-settings.json          ← مفاتيح API المحلية (إلزامي وجوده)
├── project_memory.json          ← ذاكرة المشروع (يُحدَّث مع كل إصدار)
├── server.ts                    ← Backend كامل (6000+ سطر)
├── src/App.tsx                  ← Frontend كامل (2200+ سطر)
├── electron/main.cjs            ← Electron main process
├── CAEOS_REVIEW_2026_V3.md     ← آخر تقرير مراجعة
├── CAEOS_DEVPLAN_2026_V5.md    ← هذا الملف — خطة التطوير
└── replit.md                    ← توثيق Replit + User Prefs
```

---

## ⚠️ قواعد التطوير الإلزامية

1. **كل مفتاح API جديد** يجب إضافته إلى: `caeos-settings.json` + server.ts variables + loadKeyOverridesFromDB + settings GET/POST endpoints
2. **كل مكوّن جديد ثقيل** يجب lazy-loading بـ `React.lazy()` + `Suspense`
3. **كل endpoint جديد** يجب تسجيله في `project_memory.json` + `replit.md`
4. **بعد كل تطوير رئيسي** يجب تحديث: `CAEOS_REVIEW_*.md` + `project_memory.json` + `replit.md`
5. **بناء الـ Desktop** دائماً: `npm run build:desktop` (لا `build` العادي)

---

*يُحدَّث هذا الملف إلزامياً مع كل تطوير رئيسي — آخر تحديث: 7 يونيو 2026*
