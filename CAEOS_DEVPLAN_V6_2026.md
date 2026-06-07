# CAEOS — خطة التطوير v6
## المسار من 91 → 95/100 | تنفيذي فوري

---

## 🎯 ما تم تنفيذه الآن (v2.1) ✅

| الميزة | الحالة | الأثر |
|--------|--------|-------|
| Live Preview Panel (iframe + architecture overview) | ✅ مُنجز | +4 درجات |
| Code Quality Auto-Rating (1-10 بعد كل ملف) | ✅ مُنجز | +3 درجات |
| Enhanced ZIP (CI/CD + Docker + Vercel + Railway + HTML Report) | ✅ مُنجز | +3 درجات |
| One-Click Deploy Menu (Vercel/Railway/Render) | ✅ مُنجز | +2 درجات |
| /api/ai/rate-file endpoint | ✅ مُنجز | — |
| /api/ci/validate endpoint | ✅ مُنجز | — |
| AI Code Advisor (ask-file) | ✅ مُنجز | — |

---

## 📋 المرحلة 25 — WebContainer (91 → 93)

**الهدف:** تشغيل كود Node.js/React فعلياً في المتصفح.

```bash
npm install @webcontainer/api
```

**التغييرات:**
```typescript
// src/hooks/useWebContainer.ts
import { WebContainer } from "@webcontainer/api";

export const useWebContainer = () => {
  const [instance, setInstance] = useState<WebContainer | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  
  const boot = async (files: BuiltFile[]) => {
    const wc = await WebContainer.boot();
    // Mount files
    // Install deps
    // Start dev server
    setPreviewUrl(url);
  };
  return { boot, previewUrl };
};
```

**متطلبات:** COOP/COEP headers في vite.config.ts:
```typescript
server: {
  headers: {
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": "require-corp"
  }
}
```

**الوقت:** 3-4 أيام

---

## 📋 المرحلة 26 — Authentication (93 → 94)

**الهدف:** نظام مصادقة + multi-tenancy.

```bash
npm install @clerk/clerk-react
```

**التغييرات الرئيسية:**
- `ClerkProvider` في `main.tsx`
- `<SignedIn>` / `<SignedOut>` في App.tsx
- جداول DB: `users (clerk_id, email, plan)` + `workspace_projects`
- Rate limiting per `userId` بدل `IP`

**الوقت:** 5-7 أيام

---

## 📋 المرحلة 27 — Blueprint Marketplace (94 → 95)

**الهدف:** مشاركة blueprints كاملة (مع الكود المُولَّد).

**جداول DB جديدة:**
```sql
CREATE TABLE blueprint_templates (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  domain TEXT,
  system_type TEXT,
  constitution_hash TEXT,
  blueprint JSONB,
  generated_files JSONB,
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  author TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Endpoints:**
- `GET /api/blueprints` — قائمة القوالب
- `POST /api/blueprints` — نشر blueprint مع الكود
- `POST /api/blueprints/fork/:id` — fork + تحميل في Builder

**الوقت:** 4-5 أيام

---

## 🔧 تحسينات تقنية فورية (تُنفَّذ في اليوم الأول)

### Code Splitting لـ App.tsx
```
App.tsx (4000 سطر) → تقسيم لـ:
├── AppShell.tsx (Header + Nav + Modals)
├── PipelinePage.tsx (Stage 1-5)
├── ReportsPage.tsx (Final Report)
├── MarketplacePage.tsx (موجود مسبقاً)
└── SettingsPage.tsx (إعدادات)
```
**التأثير:** تحميل أسرع 40%.

### Redis Rate Limiting
```bash
npm install ioredis rate-limiter-flexible
```
**التأثير:** rate limiting أكثر دقة + per-user.

### File Quality Badge in Tree
```tsx
// في FileTreeNode: أضف بجانب اسم الملف
{file?.qualityScore && (
  <span className={`text-[8px] font-bold ml-auto ${
    file.qualityScore >= 8 ? "text-emerald-400" : "text-amber-400"
  }`}>★{file.qualityScore}</span>
)}
```

---

## 💰 استراتيجية التسييل

| الخطة | السعر | الميزات |
|-------|-------|---------|
| Free | $0 | 3 مشاريع/شهر، لا WebContainer، لا CI/CD |
| Builder | $19/شهر | 20 مشروع، CI/CD Guard، ZIP كامل |
| Pro | $49/شهر | غير محدود، WebContainer، Blueprint Marketplace |
| Team | $99/شهر | 5 مستخدمين، Collaboration، API access |
| Enterprise | $299/شهر | On-premise، Custom models، SLA |

**TAM (إجمالي السوق):** ~500k مطور عربي + عالمي
**هدف السنة الأولى:** 1000 مشترك → $30k MRR

---

## 📊 KPIs المحدَّثة

| المؤشر | الهدف (3 أشهر) | الهدف (12 شهراً) |
|--------|----------------|------------------|
| MAU | 500 | 5000 |
| المشاريع المبنية | 2000 | 50000 |
| متوسط جودة الكود | 8.0/10 | 8.5/10 |
| Build Success Rate | 92% | 97% |
| NPS | 55 | 70 |
| MRR | $3k | $30k |

---

## 🗓️ الجدول الزمني المحدَّث

| الأسبوع | العمل | النتيجة |
|---------|-------|---------|
| 1-2 | Code Splitting + Performance | 91→92/100 |
| 3-4 | WebContainer Integration | 92→93/100 |
| 5-6 | Clerk Authentication | 93→94/100 |
| 7-8 | Blueprint Marketplace | 94→**95/100** |
| 9-10 | Redis + Scaling | Production Ready |
| 11-12 | Marketing + Launch | 🚀 Public Launch |

---

*CAEOS Development Plan v6 — يونيو 2026 | 91/100 → 95/100 في 8 أسابيع*
