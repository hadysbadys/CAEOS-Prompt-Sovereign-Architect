# CAEOS — خطة التطوير V7
**التاريخ:** 7 يونيو 2026  
**الإصدار الحالي:** v2.3 (93/100)  
**الهدف:** v2.4 → 97/100 في 3 أسابيع  

---

## 🎯 الهدف الاستراتيجي

رفع CAEOS من **93/100** إلى **97/100** عبر 4 مراحل متوازية تُركِّز على:
- سد ثغرة **الأمان** (JWT Auth)
- إضافة **رؤية تاريخية** (Diff + Timeline)
- تعميق **التكامل** (GitHub App)
- تحسين **جاهزية المؤسسات**

---

## 🗓️ جدول التنفيذ

### Phase 22A — الأمان والمصادقة (الأسبوع 1)
**الهدف:** 93 → 95 (+2)

#### المهام:
1. **JWT Authentication**
   - جدول `users` في PostgreSQL (id, email, password_hash, role, created_at)
   - `POST /api/auth/register` + `POST /api/auth/login` + `POST /api/auth/logout`
   - Middleware: `authenticateJWT(req, res, next)`
   - حماية: projects + constitutions + blueprints APIs
   - Frontend: LoginModal.tsx + RegisterModal.tsx + useAuth.ts hook

2. **Project Visibility Control**
   - حقل `owner_id` في جدول `projects`
   - خيار `is_public` / `is_private` لكل مشروع
   - Marketplace يعرض فقط `is_public = true`

3. **Session Management**
   - JWT حياة 24h + Refresh Token 7 أيام
   - Logout يُبطل الـ tokens
   - localStorage: user_token

---

### Phase 22B — Blueprint Diff Viewer (الأسبوع 1-2)
**الهدف:** 95 → 96 (+1)

#### المهام:
1. **Blueprint Versioning in PostgreSQL**
   - جدول `blueprint_versions` (id, project_id, version, blueprint_data JSONB, created_at)
   - `POST /api/projects/:id/blueprint` → يُخزِّن نسخة جديدة بدل الكتابة فوق
   - `GET /api/projects/:id/blueprints/history` → قائمة النسخ

2. **BlueprintDiff.tsx**
   - يحمّل نسختَين من blueprint
   - يقارن قوائم الملفات: جديد (أخضر) / محذوف (أحمر) / معدَّل (أصفر)
   - Word-level diff للمحتوى: يُظهر التغييرات سطراً بسطر
   - زر في Stage 5 بجانب Blueprint

---

### Phase 22C — Constitutional Health Timeline (الأسبوع 2)
**الهدف:** 96 → 97 (+1)

#### المهام:
1. **Health Score Storage**
   - حقل `health_score` في `forecasts` جدول الـ DB
   - `GET /api/projects/:id/health-history` → array of {date, score, forecasts}

2. **HealthTimeline.tsx**
   - Recharts LineChart يرسم صحة الدستور عبر الزمن
   - يُظهر اليوم الذي نشأ فيه الدستور + تحسينات الـ forecast
   - نقاط تفاعلية تُظهر تفاصيل التوقع عند hover
   - تكامل مع useCheckpoints للبيانات التاريخية

---

### Phase 22D — GitHub App & CI Integration (الأسبوع 3)
**الهدف:** 97/100 (المُحافظة)

#### المهام:
1. **GitHub Webhook Receiver**
   - `POST /api/github/webhook` — يستقبل push/PR events
   - يُشغِّل Judge تلقائياً على الكود الجديد
   - يُرسل status check (pass/fail) لـ GitHub PR

2. **GitHub App Configuration Page**
   - تعليمات إعداد GitHub App خطوة بخطوة
   - حقول: Webhook Secret + Installation ID + Repo URL
   - اختبار الاتصال + عرض آخر check

---

## 📁 الملفات الجديدة المطلوبة

```
src/
├── components/
│   ├── LoginModal.tsx          (Phase 22A)
│   ├── RegisterModal.tsx       (Phase 22A)
│   ├── BlueprintDiff.tsx       (Phase 22B)
│   ├── HealthTimeline.tsx      (Phase 22C)
│   └── GitHubAppConfig.tsx     (Phase 22D)
├── hooks/
│   ├── useAuth.ts              (Phase 22A)
│   └── useHealthHistory.ts     (Phase 22C)
server.ts additions:
├── JWT middleware
├── /api/auth/* endpoints
├── /api/projects/:id/blueprints/history
├── /api/projects/:id/health-history
└── /api/github/webhook
```

---

## 📦 حزمة Windows المتوقعة

| الإصدار | الوزن | التغييرات |
|---------|-------|-----------|
| v2.3-win.zip (الحالي) | ~177MB | Coach + Badge + Import + Templates |
| v2.4-win.zip (المستهدف) | ~180MB | + Auth + Diff + Timeline + GitHub |

---

## 🎯 KPIs القابلة للقياس

| المقياس | الحالي | الهدف v2.4 |
|---------|--------|------------|
| التقييم الإجمالي | 93/100 | 97/100 |
| عدد API Endpoints | ~65 | ~75 |
| عدد مكونات React | ~45 | ~50 |
| اختصارات لوحة المفاتيح | 13 | 13 |
| أنواع التصدير | 18 | 18 |
| قوالب القوانين | 16 | 20 |

---

## ✅ الأولوية الحرجة (يجب تنفيذها أولاً)

1. **JWT Auth** — لأنه يُؤثِّر على أمان المنصة بالكامل
2. **Blueprint Diff** — لأن المستخدمين يحتاجون مقارنة تاريخية
3. **Health Timeline** — يُكمِّل دورة حياة الدستور
4. **GitHub Integration** — يُحوِّل CAEOS من أداة → نظام CI/CD حقيقي

---

*CAEOS DevPlan V7 — مسار واضح نحو 97/100 → 100/100*
