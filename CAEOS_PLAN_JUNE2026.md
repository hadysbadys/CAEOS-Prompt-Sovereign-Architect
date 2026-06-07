# CAEOS — خطة التطوير يونيو 2026
## من 78/100 إلى 91/100

---

## Phase A — إصلاح AI Engine (15 دقيقة) 🔴 حرج

### A1: تصحيح DASHSCOPE_BASE_URL
```diff
- const DASHSCOPE_BASE_URL = "https://ws-twcxat39x22mi7rg..."
+ const DASHSCOPE_BASE_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1"
```

### A2: إضافة Retry+Delay في callGemini
- عند 429: انتظر 4 ثانية ثم أعد المحاولة مرة واحدة قبل الانتقال للـ model التالي

---

## Phase B — Simulation Mode Transparency (20 دقيقة) 🟡

### B1: AIStatusBadge.tsx
- مكوّن صغير في الهيدر
- 3 حالات: ✅ AI Active (أخضر) | ⚠️ Quota Limited (أصفر) | 🔴 Simulation (برتقالي)
- يستعلم /api/health كل 30 ثانية

### B2: SimulationBanner في UI
- شريط إشعار يظهر أسفل الهيدر عند isBackupMode
- يوضح السبب وكيفية الإصلاح بطريقة ودية

---

## Phase C — Projects Dashboard (30 دقيقة) 🟡

### C1: Search Box في Projects Panel
- بحث Real-time في الـ project names
- فلتر بالنوع (Marketplace/SaaS/etc.)

### C2: Sort Options
- ترتيب: الأحدث أولاً / الأقدم / أبجدياً

### C3: Project Cards محسّنة
- عرض نوع المشروع + تاريخ الإنشاء + أيقونة حذف مباشرة

---

## Phase D — Quick Wins (25 دقيقة) ✨

### D1: Lending Platform Deep Template
- قالب مفصّل 500+ كلمة لمنصة الإقراض P2P
- يشمل: KYC، credit scoring، escrow، compliance

### D2: Smart Welcome Back
- عند وجود مشاريع محفوظة: رسالة "أهلاً، لديك X مشروع..."
- زر "استمر من حيث توقفت"

### D3: Constitution Copy Share
- زر 🔗 في SovereignFinalReport يُنشئ URL hash قابل للمشاركة

---

## Phase E — Build Windows ZIP (15 دقيقة)
- npm run build
- نقل ملفات → electron-app
- electron-builder --win zip
- تقديم الملف
