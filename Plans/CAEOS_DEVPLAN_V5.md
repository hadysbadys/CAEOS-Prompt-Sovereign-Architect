# CAEOS — خطة التطوير الشاملة v5.0
## الهدف: من 86/100 إلى 97/100 في 10 أسابيع

---

## 🎯 المبادئ التوجيهية

1. **Code Quality First** — تقسيم God Object قبل إضافة ميزات جديدة
2. **User Value** — كل ميزة تحل مشكلة حقيقية للمستخدم
3. **Zero Regressions** — لا شيء يُكسر ما يعمل حالياً
4. **Arabic-First** — العربية والعامية المصرية هي اللغة الأولى

---

## 📋 المرحلة V17 — تقسيم God Object (الأسبوع 1-2)
**الهدف:** App.tsx من 3700 سطر → 5 ملفات متخصصة < 700 سطر كل منها

### الملفات المستهدفة:
```
src/
├── App.tsx                    (~700 سطر — routing + layout فقط)
├── features/
│   ├── pipeline/
│   │   ├── PipelineContainer.tsx  (~600 سطر — stage 0-5 logic)
│   │   ├── Stage0Intent.tsx       (~300 سطر)
│   │   ├── Stage1Analysis.tsx     (~350 سطر)
│   │   ├── Stage2Decisions.tsx    (~400 سطر)
│   │   ├── Stage3Constitution.tsx (~400 سطر)
│   │   └── Stage4Blueprint.tsx    (~500 سطر)
│   ├── dashboard/
│   │   └── DashboardContainer.tsx (~300 سطر)
│   └── settings/
│       └── SettingsContainer.tsx  (~250 سطر)
```

### المهام التقنية:
- [ ] Extract Pipeline state → `usePipelineState.ts` hook
- [ ] Extract TTS state → `useTTSState.ts` hook  
- [ ] Extract UI state (modals, toasts) → `useUIState.ts` hook
- [ ] Create `<PipelineStage>` wrapper component
- [ ] Move stage-specific JSX إلى Stage files منفصلة

---

## 📋 المرحلة V18 — PWA + Offline Experience (الأسبوع 2)
**الهدف:** CAEOS يعمل كتطبيق مثبَّت على Desktop/Mobile بدون internet للقراءة

### المهام:
- [ ] `public/manifest.json` — PWA manifest (icons, theme, display)
- [ ] `public/sw.js` — Service Worker (cache shell + static assets)
- [ ] Vite PWA Plugin — `vite-plugin-pwa` مع Workbox
- [ ] Install prompt UI — شريط اقتراح التثبيت
- [ ] Offline page — صفحة جميلة عند انقطاع الإنترنت
- [ ] Cache constitution + blueprint للقراءة offline

```json
// manifest.json أساسي
{
  "name": "CAEOS — Constitutional AI Engineering OS",
  "short_name": "CAEOS",
  "theme_color": "#0d1523",
  "background_color": "#0a0d14",
  "display": "standalone",
  "start_url": "/",
  "icons": [...]
}
```

---

## 📋 المرحلة V19 — GitHub Bot Integration (الأسبوع 3-4)
**الهدف:** CAEOS يُعلِّق تلقائياً على Pull Requests بتقرير المطابقة الدستورية

### المكونات:
- [ ] `POST /api/github/webhook` — يستقبل PR events
- [ ] `POST /api/github/review` — يُحلِّل الكود ويُعيد تقرير الانتهاكات
- [ ] CAEOS GitHub App — يُنشأ عبر GitHub App API
- [ ] `GitHubBotSetup.tsx` — معالج الإعداد في الـ Settings
- [ ] PR Comment Template — تقرير جميل بالـ Markdown

### تدفق العمل:
```
PR فُتح → GitHub يُرسل webhook لـ CAEOS
→ CAEOS يُحلِّل diff الكود
→ يُقارنه بالدستور المرتبط بالـ repo
→ يُضيف comment: ✅ موافق / ❌ 3 انتهاكات
```

---

## 📋 المرحلة V20 — Battle Royale (4 Architectures) (الأسبوع 3)
**الهدف:** تطوير مناظرة المعماريات من 2 → 4 خيارات في جولات

### التغييرات:
- [ ] `DebatePanel.tsx` — دعم 4 بطاقات (Grid 2×2)
- [ ] نظام الجولات: Round 1 (4→2) → Final (2→1)
- [ ] Animation: بطاقات تسقط عند الخسارة
- [ ] `/api/ai/debate` — يُولِّد 4 معماريات بدل 2
- [ ] نتيجة نهائية: Bracket diagram بصري

---

## 📋 المرحلة V21 — Constitution DNA Diffing (الأسبوع 4-5)
**الهدف:** مقارنة دستورَين بصرياً كـ DNA strand

### المكونات:
- [ ] `ConstitutionDiff.tsx` — Diff Viewer بالألوان
- [ ] `POST /api/ai/diff-constitutions` — تحليل الفروق دلالياً
- [ ] Sidebar: قائمة دساتير للمقارنة
- [ ] Export Diff كـ PDF
- [ ] "ما الذي تغيّر" — ملخص AI بالعربية

---

## 📋 المرحلة V22 — Constitutional Academy (الأسبوع 5-6)
**الهدف:** منصة تعليمية مدمجة بدون server خارجي

### المكونات:
- [ ] `AcademyPage.tsx` — 6 وحدات تعليمية
- [ ] وحدة 1: "ما هو الدستور الهندسي؟"
- [ ] وحدة 2: "كيف تصيغ قانوناً هندسياً؟"
- [ ] وحدة 3: "الأمان في الدساتير"
- [ ] وحدة 4: "دساتير الـ Microservices"
- [ ] وحدة 5: "التطبيق العملي"
- [ ] وحدة 6: "مراجعة وامتحان"
- [ ] نظام شارات + شهادة PDF
- [ ] AI Quiz Generator: `/api/ai/quiz`

---

## 📋 المرحلة V23 — إنتاج-جاهز (الأسبوع 7-8)
**الهدف:** نشر آمن للإنتاج

### المهام:
- [ ] Helmet.js — Security headers كاملة
- [ ] PostgreSQL Connection Pooling تحسين
- [ ] Redis Cache — للـ AI responses المتكررة
- [ ] Sentry Integration — تتبع الأخطاء في الإنتاج
- [ ] Health Check Dashboard — صفحة /health بصرية
- [ ] API Versioning — `/api/v1/` و `/api/v2/`
- [ ] Request Logging — Morgan + structured logs
- [ ] Environment Validation — تحقق من كل الـ env vars عند الإطلاق

---

## 📋 المرحلة V24 — Mobile App MVP (الأسبوع 9-10)
**الهدف:** React Native / Expo app للـ iOS/Android

### الشاشات الأساسية:
- [ ] شاشة "قراءة الدستور" — عرض القوانين بخط كبير
- [ ] شاشة "المشاريع" — قائمة المشاريع المحفوظة
- [ ] شاشة "متجر الدساتير" — تصفح + Fork
- [ ] شاشة "المحكّم" — paste كود + نتيجة
- [ ] إشعارات push — عند انتهاك الدستور في CI

---

## 🛠️ خطة تنفيذ فورية (اليوم)

### ما يُنفَّذ الآن:
1. ✅ **إصلاح pg crash في Electron** — critical fix
2. ✅ **DebatePanel** — Multi-Model Architecture Debate
3. ✅ **CAEOS_REVIEW_V5.md** — تقرير شامل
4. ✅ **CAEOS_DEVPLAN_V5.md** — هذا الملف
5. 🔄 **إعادة بناء Windows installer** — بعد إصلاح pg

### التالي (الجلسة القادمة):
1. **PWA Manifest** — أسرع ميزة بأعلى تأثير
2. **تقسيم App.tsx** — تحسين جودة الكود
3. **Battle Royale** — تطوير DebatePanel

---

## 📊 مؤشرات النجاح

| المؤشر | الحالي | الهدف |
|--------|--------|-------|
| App.tsx سطور | 3700 | < 700 |
| Bundle Size | غير محسوب | < 800KB gzip |
| Lighthouse Score | غير محسوب | > 90 |
| TypeScript Errors | 0 | 0 |
| Test Coverage | 0% | > 60% |
| Time to First Paint | ~2s | < 1s |
| Windows App | ✅ يعمل بعد إصلاح pg | ✅ |

---

## 🏁 الخلاصة التنفيذية

خطة V5 تركّز على **3 ركائز**:
1. **الجودة الداخلية**: تقسيم App.tsx، tests، PWA
2. **الابتكار الخارجي**: GitHub Bot، Battle Royale، Constitutional Academy
3. **التوسع**: Mobile App، API v2، Redis Cache

تحقيق **97/100** ممكن خلال 10 أسابيع مع التنفيذ المنضبط.
