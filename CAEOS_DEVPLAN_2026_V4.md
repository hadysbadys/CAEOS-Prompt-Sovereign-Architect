# CAEOS — خطة التطوير الشاملة V4
## يونيو 2026 — المسار نحو 95/100

---

## 🎯 الهدف الاستراتيجي

تحويل CAEOS من أداة ذكاء اصطناعي ذاتية الاستخدام إلى **منصة حوكمة هندسية اجتماعية** — الأولى من نوعها في العالم العربي.

**الحالة:** 82/100  
**الهدف:** 95/100  
**الجدول الزمني:** 12 أسبوعاً

---

## 📋 المرحلة 11: Constitutional Judge (الأسبوع 1-2)

### الوصف
محكّم ذكاء اصطناعي يُحلِّل الكود المُقدَّم ويُقرِّر إذا كان يُخالف قوانين الدستور.

### التنفيذ
```typescript
// server.ts — endpoint جديد
app.post("/api/ai/judge", async (req, res) => {
  const { code, constitution } = req.body;
  // يُرسل الكود + قوانين الدستور لـ qwen-max
  // يُعيد: violations[] مع { law, violation, severity, suggestion }
});
```

### UI — JudgePanel.tsx
- Drag & drop لرفع الكود
- شريط تقدم: "جارٍ المراجعة الدستورية..."
- نتائج: قائمة الانتهاكات مع اقتراحات الإصلاح
- Badge: "✅ متوافق دستورياً" أو "⚠️ 3 انتهاكات"

### الملفات المطلوبة
- `src/components/JudgePanel.tsx` (جديد)
- `server.ts` — إضافة `/api/ai/judge`

---

## 📋 المرحلة 12: Pipeline Checkpoints (الأسبوع 3-4)

### الوصف
حفظ تقدم المستخدم في كل مرحلة والسماح باستئناف من آخر نقطة توقف — حتى بعد إغلاق المتصفح.

### التنفيذ
```typescript
// localStorage + PostgreSQL dual persistence
interface PipelineCheckpoint {
  sessionId: string;
  step: number;
  analysis?: IntentAnalysis;
  questions?: InterrogationQuestion[];
  answers?: string[];
  recommendations?: RecommendationNode[];
  constitution?: ProjectConstitution;
  blueprint?: TechnicalBlueprint;
  savedAt: string;
}
```

### UI
- Banner أصفر: "لديك session محفوظ من أمس — هل تستمر؟"
- زر "استأنف من المرحلة 3"
- زر "ابدأ مشروعاً جديداً"

### الملفات المطلوبة
- `src/hooks/useCheckpoints.ts` (جديد)
- `server.ts` — جدول `pipeline_checkpoints`

---

## 📋 المرحلة 13: Blueprint Executor (الأسبوع 5-6)

### الوصف
تنفيذ مباشر للـ blueprint — يُنشئ المشروع الكامل في ثوانٍ.

### التنفيذ
```bash
# عند الضغط على "تنفيذ Blueprint"
POST /api/blueprint/execute
→ git init project_name
→ npm init -y
→ mkdir -p (folders from blueprint)
→ create files with boilerplate
→ echo CONSTITUTION.md
→ git add . && git commit -m "CAEOS: Constitutional initialization"
→ return: zip download + preview
```

### UI
- زر ⚡ "تنفيذ Blueprint الآن" في Stage 5
- Terminal-style progress output (SSE streaming)
- Download ZIP + فتح في VS Code (vscode:// URI)

### الملفات المطلوبة
- `server.ts` — `/api/blueprint/execute`
- `src/components/BlueprintExecutor.tsx` (جديد)

---

## 📋 المرحلة 14: Authentication (الأسبوع 7-8)

### الوصف
إضافة نظام مصادقة بسيط لحماية البيانات والمتجر.

### الخيارات
1. **Replit Auth** (الأسهل — 2 ساعات) — بدون كود إضافي
2. **JWT + Email** (الأشمل — 3 أيام) — المستخدم الحقيقي

### التنفيذ الموصى به (Replit Auth)
```typescript
// server.ts
import { auth } from "@replit/auth";
app.use("/api/marketplace/publish", auth.required);
app.use("/api/projects", auth.required);
```

### الميزات
- Profile page مع مشاريعي
- Constitution history شخصية
- Marketplace "منشوراتي"

---

## 📋 المرحلة 15: Multi-Model Constitutional Debate (الأسبوع 9-10)

### الوصف
في المرحلة 3 (مجلس القرارات)، 3 نماذج AI تتجادل وتُصوِّت على القرار الأمثل.

### التنفيذ
```typescript
// Promise.allSettled لاستدعاء 3 نماذج بالتوازي
const [qwenRes, geminiRes, claudeRes] = await Promise.allSettled([
  callQwen(prompt),
  callGemini(prompt),
  callClaude(prompt), // Anthropic API
]);
// تجميع النتائج + AI ثالث يُقرِّر الفائز
```

### UI
- 3 بطاقات جنباً إلى جنب: "رأي Qwen" | "رأي Gemini" | "القرار النهائي"
- Voting animation مع مؤشر الإجماع

---

## 📋 المرحلة 16: VS Code Extension (الأسبوع 11-12)

### الوصف
Extension يُظهر Constitution violations مباشرة في الـ editor.

### التنفيذ
```typescript
// extension/src/extension.ts
vscode.workspace.onDidChangeTextDocument(async (e) => {
  const code = e.document.getText();
  const constitution = getStoredConstitution(); // من .caeos file
  const violations = await fetch("https://caeos.app/api/ai/judge", {
    body: JSON.stringify({ code, constitution })
  });
  // إظهار squiggles + diagnostics
});
```

### الملفات المطلوبة
- `vscode-extension/` (مجلد جديد كامل)
- `extension/src/extension.ts`
- `extension/package.json` (contributes, activationEvents)

---

## 🚀 الميزات الفورية (هذا الأسبوع)

### A. Constitutional Judge UI في App.tsx
إضافة زر "تحقق دستورياً" في Stage 5 يفتح JudgePanel modal

### B. Marketplace Star Toggle حقيقي
حفظ الإعجابات في localStorage لمنع التكرار

### C. Dashboard Search + Tags
إضافة حقل بحث في ProjectsDashboard + Tags للتصنيف

### D. Print-optimized PDF
hardcode colors في PDF export بدلاً من CSS variables

### E. Syntax Highlighting في Blueprint
استبدال `<pre>` بـ `<SyntaxHighlighter>` من react-syntax-highlighter

---

## 🏗️ خارطة الطريق الكاملة

```
Week 1-2:   [Constitutional Judge]     ████████░░ 82% → 86%
Week 3-4:   [Pipeline Checkpoints]     ████████░░ 86% → 88%
Week 5-6:   [Blueprint Executor]       ████████░░ 88% → 90%
Week 7-8:   [Authentication]           ████████░░ 90% → 92%
Week 9-10:  [Multi-Model Debate]       ████████░░ 92% → 94%
Week 11-12: [VS Code Extension]        ████████░░ 94% → 95%
```

---

## 💎 المقترحات الثورية الإضافية

### 1. Constitution DNA Visualization
رسم Three.js على شكل DNA helix لعلاقات القوانين الأربعة

### 2. Automated Amendment Suggester
بعد كل GitHub commit → تقييم تلقائي إذا كان يستدعي تعديل الدستور

### 3. Constitution Certification Badge
`[![CAEOS Certified](badge/HASH)](caeos.app)` للـ README

### 4. Mobile App (React Native / Expo)
نفس خط الأنابيب على الجوال مع voice-first interface

### 5. API Webhooks
أرسل event لأي URL خارجي عند: constitution change, blueprint ready, audit fail

### 6. Constitution Templates Gallery
20+ template جاهزة (SaaS, Gov, IoT, Gaming, ML/AI...)

---

## 📊 مؤشرات النجاح (KPIs)

| المؤشر | الآن | الهدف |
|--------|------|-------|
| درجة التقييم | 82/100 | 95/100 |
| الدساتير في المتجر | 5 | 100+ |
| الوقت لاكتمال Pipeline | ~8 دقائق | ~4 دقائق |
| حجم App.tsx | 3,600 سطر | <2,000 سطر |
| تغطية الاختبارات | 0% | 60% |
| متوسط استخدام TTS | غير معروف | 70%+ |

---

## ⚡ الأولويات الفورية (اليوم)

1. ✅ Constitutional Marketplace (مكتمل)
2. 🔲 Constitutional Judge Panel
3. 🔲 Pipeline Checkpoints
4. 🔲 Dashboard Search
5. 🔲 Print PDF hardcoded colors

**الملف التالي:** `src/components/JudgePanel.tsx`
