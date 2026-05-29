# CAEOS — خطة التطوير Phase 7
## Revolutionary Enhancement Plan — 2026
**تاريخ الإنشاء:** 29 مايو 2026  
**الهدف:** الانتقال من أداة شخصية → منصة هندسية متكاملة

---

## 🎯 أهداف Phase 7

1. **إصلاح الديون التقنية الحرجة** (اختبارات، تقسيم الكود، Auth)
2. **إطلاق Full Code Generation** — الميزة الأكثر طلباً
3. **تحسين جذري لجودة الصوت** — Streaming TTS بدل Base64
4. **بناء Constitution Marketplace** — تحويل المنصة لمجتمع
5. **تحسين الأداء والاستجابة** — React.memo، Virtualization، Code Splitting

---

## Phase 7A — الأساس والجودة (أسبوع 1-2)

### 7A-001: تقسيم App.tsx إلى Feature Modules
**الهدف:** تقليل حجم الملف من 3050 → ~400 سطر
```
src/
  features/
    pipeline/     ← خط الأنابيب الخماسي
    settings/     ← الإعدادات
    export/       ← التصدير
    projects/     ← إدارة المشاريع
    constitution/ ← الدستور والنسخ
  hooks/
    useAIPipeline.ts
    useSettings.ts
    useTTS.ts
    useProjects.ts
  store/
    pipeline.store.ts  ← Zustand
```

### 7A-002: إزالة كود Browser TTS المتبقي
- حذف `handlePlayBrowser` كلياً من `SovereignVoiceNarrator.tsx`
- إزالة `utteranceRef` و `isSupported` state المتبقية
- تبسيط الـ logic إلى playPremiumTTS فقط

### 7A-003: React Performance Optimization
- `React.memo` على المكونات الثقيلة (ArchitectureGraph, SovereignFinalReport)
- `useMemo` للحسابات المتكررة
- `useCallback` للـ event handlers الثقيلة
- Code Splitting بـ React.lazy للمكونات الكبيرة

### 7A-004: إضافة Vitest Tests
```
tests/
  pipeline.test.ts    ← اختبار خط الأنابيب
  tts.test.ts        ← اختبار TTS cascade
  export.test.ts     ← اختبار التصدير
  constitution.test.ts ← اختبار الدستور
```

---

## Phase 7B — Full Code Generation Engine 🚀

### 7B-001: Backend Code Generator
```typescript
POST /api/ai/codegen-full
Body: { blueprint, constitution, stack: 'nextjs'|'express'|'fastapi'|'django' }
Response: { files: [{path, content, language}][] }
```

**المراحل:**
1. AI يولّد كل ملف بناءً على Blueprint
2. Template engine يملأ البنية
3. ZIP يُنزَّل بكل الكود الحقيقي القابل للتشغيل

### 7B-002: Stack Selection UI
- اختيار الـ Stack (Next.js, Express, FastAPI, Django, Laravel)
- اختيار DB (PostgreSQL, MongoDB, MySQL)
- اختيار Auth method (JWT, Sessions, OAuth)

### 7B-003: Code Preview Modal
- مستكشف الملفات تفاعلي (tree view)
- عرض كود كل ملف مع syntax highlighting
- نسخ ملف واحد أو تحميل الكل كـ ZIP

---

## Phase 7C — Streaming TTS + Audio Quality 🎙️

### 7C-001: Streaming TTS (بدلاً من Base64 Round-trip)
```
GET /api/tts/stream?text=...&provider=google
→ Content-Type: audio/mpeg
→ Transfer-Encoding: chunked
```
**الفائدة:** بدء التشغيل في < 500ms بدل انتظار كامل الملف

### 7C-002: TTS Cache Layer
- Cache بـ MD5 hash للنص + المحرك + الصوت
- TTL: 7 أيام
- تخزين في `/tmp/tts-cache/` (ملفات مؤقتة)
- Node-LRU-Cache في الذاكرة (100 عنصر)

### 7C-003: Voice Quality Indicators
- عرض جودة الصوت المتوقعة قبل التشغيل
- Waveform visualization حقيقية عند التشغيل

---

## Phase 7D — Constitution Marketplace 🏪

### 7D-001: قاعدة البيانات
```sql
CREATE TABLE public_constitutions (
  id SERIAL PRIMARY KEY,
  title_ar TEXT, title_en TEXT,
  description_ar TEXT, description_en TEXT,
  system_type TEXT,
  laws JSONB,
  hash TEXT,
  author_name TEXT,
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  tags TEXT[],
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE constitution_stars (
  constitution_id INTEGER REFERENCES public_constitutions(id),
  user_ip TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (constitution_id, user_ip)
);
```

### 7D-002: Marketplace UI
- صفحة جديدة في Tab Switcher: "السوق الدستوري"
- بطاقات للدساتير العامة مع تقييمات
- بحث وتصفية بـ system_type والـ tags
- زر "استيراد دستور" → يُملأ في Pipeline

### 7D-003: مشاركة دستور
- بعد إنشاء الدستور → زر "شارك في السوق"
- نموذج: العنوان، الوصف، الكلمات المفتاحية

---

## Phase 7E — GitHub App Integration 🔗

### 7E-001: Webhook Endpoint
```typescript
POST /api/github/webhook
→ يستقبل PR events
→ يفحص الكود ضد آخر دستور للـ repo
→ يضيف comment على الـ PR بنتيجة الفحص
```

### 7E-002: PR Compliance Check
- يقرأ diff الـ PR
- يرسله لـ AI مع الدستور الحالي
- يعيد: ✅ متوافق / ⚠️ تحذيرات / ❌ مخالفة صريحة

### 7E-003: GitHub App Setup Guide
- صفحة توثيق مدمجة لتثبيت الـ App
- QR code للـ App marketplace page

---

## Phase 7F — Authentication & Multi-User 🔐

### 7F-001: Replit Auth Integration
```typescript
import { useAuth } from "@replit/auth-hooks";
```
- تسجيل دخول بحساب Replit
- ربط المشاريع بالـ user_id
- صلاحيات: owner, viewer, collaborator

### 7F-002: Projects Privacy
- مشاريع خاصة ✅ / مشاركة بـ link 🔗 / عامة 🌐
- Dashboard شخصي مع كل مشاريع المستخدم

### 7F-003: Usage Limits
- Free tier: 10 مشاريع، 5 API calls/يوم
- Pro tier: unlimited

---

## 📅 الجدول الزمني

| Phase | المدة | الأولوية |
|-------|-------|---------|
| 7A: الأساس والجودة | 3 أيام | 🔴 حرج |
| 7B: Code Generation | 4 أيام | 🔴 حرج |
| 7C: Streaming TTS | 2 يوم | 🟡 مهم |
| 7D: Constitution Marketplace | 5 أيام | 🟡 مهم |
| 7E: GitHub App | 4 أيام | 🟢 مرغوب |
| 7F: Authentication | 3 أيام | 🟢 مرغوب |

**المجموع: ~21 يوم عمل**

---

## 🚀 تنفيذ Phase 7A الآن

> يتم تنفيذ Phase 7A فوراً في هذه الجلسة:
> - ✅ Tajawal Font applied globally
> - ✅ Browser TTS completely removed
> - ✅ Header professional redesign
> - ✅ Video demo link added
> - 🔄 Removing dead browser TTS code from Narrator
> - 🔄 Performance: React.memo on heavy components

---

*CAEOS Phase 7 Plan — مُنشأ: 29 مايو 2026*
