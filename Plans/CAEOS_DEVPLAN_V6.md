# CAEOS — خطة التطوير الشاملة v6.0
## الهدف: من 84/100 إلى 97/100 | التاريخ: 7 يونيو 2026

---

## 🎯 المبادئ التوجيهية

1. **Security First** — لا ميزة جديدة قبل إصلاح الثغرات الأمنية
2. **Performance Then Features** — الضغط والـ Caching قبل أي كود جديد
3. **Quality Over Quantity** — تقسيم App.tsx أهم من إضافة 5 ميزات
4. **Arabic-First** — العربية واجهةً أساسية لا اختيارية

---

## ✅ المرحلة V-A — الأمان والأداء الفوري (يتم اليوم)

### A1: Security Headers (Helmet.js)
- [x] `npm install helmet`
- [x] `app.use(helmet())` في server.ts
- [x] تخصيص CSP للـ API والـ TTS

### A2: Response Compression
- [x] `npm install compression`
- [x] `app.use(compression())` — يضغط كل responses

### A3: Request Logging
- [x] `npm install morgan`
- [x] `app.use(morgan('combined'))` في dev + production

### A4: In-Memory AI Cache
- [x] LRU Cache بـ Map — 500 entry max — TTL 30 دقيقة
- [x] cache key = hash(endpoint + prompt)
- [x] تطبيق على: analyze، constitution، blueprint، forecast

### A5: Fix Duplicate /api/health
- [x] حذف التعريف المكرر في السطر ~4130

### A6: PWA Manifest
- [x] `public/manifest.json` — icons، theme، display: standalone
- [x] `public/sw.js` — Service Worker أساسي
- [x] `<link rel="manifest">` في index.html

---

## ✅ المرحلة V-B — تحسينات الواجهة (يتم اليوم)

### B1: ConstitutionDiff Component
- [x] مقارنة دستورين جنباً إلى جنب
- [x] ألوان: أخضر للجديد، أحمر للمحذوف، رمادي للثابت
- [x] زر في ConstitutionVersioning History

### B2: AI Auto-Repair في JudgePanel
- [x] `/api/ai/auto-repair` endpoint
- [x] زر "أصلح الكود تلقائياً" بجانب كل Violation
- [x] تعديل JudgePanel.tsx

### B3: Voice Command Input
- [x] زر 🎤 في IntentComposer
- [x] Web Speech API → يملأ حقل النية تلقائياً
- [x] دعم العربية والإنجليزية

### B4: Search & Filter في Marketplace
- [x] حقل بحث نصي
- [x] فلتر بالنوع (domain)
- [x] ترتيب بالأحدث / الأكثر نجوماً

---

## ✅ المرحلة V-C — البناء والتوزيع (يتم اليوم)

### C1: Windows Installer (.exe)
- [x] بناء Frontend مُحدَّث
- [x] Bundle Server المُحسَّن
- [x] electron-builder portable .exe
- [x] ملف README للمستخدم

---

## 📋 المرحلة V-D — المستقبل القريب (الأسبوع 1-3)

### D1: تقسيم App.tsx (الأسبوع 1)
```
src/features/
├── pipeline/PipelineContainer.tsx   (~600 سطر)
├── dashboard/DashboardContainer.tsx  (~300 سطر)
└── settings/SettingsContainer.tsx    (~250 سطر)
```

### D2: Battle Royale — 4 Architectures (الأسبوع 2)
- DebatePanel → Grid 2×2 مع Bracket diagram
- `/api/ai/debate` → 4 معماريات بدل 2
- Animation: بطاقات تسقط عند الخسارة

### D3: Constitutional Academy (الأسبوع 2-3)
- 6 وحدات تعليمية + AI Quiz
- شهادة PDF قابلة للمشاركة

### D4: Real-Time Collaboration (الأسبوع 3)
- WebSocket rooms — عدة مهندسين على نفس الدستور
- Cursors مرئية + Live updates

### D5: CI/CD GitHub Bot (الأسبوع 3)
- GitHub App + Webhook
- تعليق تلقائي على كل Pull Request

---

## 📋 المرحلة V-E — التوسع (الأسبوع 4-8)

### E1: API Documentation (Swagger)
- `/api/docs` — تلقائي من التعليقات

### E2: Mobile App (React Native / Expo)
- شاشات: قراءة الدستور، المشاريع، المتجر، المحكّم

### E3: Redis Cache (Production)
- استبدال In-Memory cache بـ Redis في الإنتاج

### E4: Sentry Integration
- تتبع الأخطاء في الإنتاج تلقائياً

---

## 📊 مؤشرات النجاح

| المؤشر | الحالي | الهدف |
|--------|--------|-------|
| التقييم العام | 84/100 | 97/100 |
| App.tsx سطور | 3736 | < 500 |
| Response Time | ~800ms | < 400ms |
| Security Score | 71/100 | 95/100 |
| Test Coverage | 0% | > 50% |
| Lighthouse Score | ~70 | > 92 |
| Bundle Size (gzip) | 183KB | < 120KB |

---

*خطة مُنشأة بواسطة CAEOS Strategic Planner — 7 يونيو 2026*
