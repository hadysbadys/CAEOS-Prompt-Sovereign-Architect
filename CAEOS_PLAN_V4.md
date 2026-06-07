# CAEOS — خطة التطوير الرابعة | يونيو 2026

## Phase A: إصلاح Electron BUG الحرج [CRITICAL]
**server.ts — التغييرات:**
- جعل `db` مشروطاً: `const db = process.env.DATABASE_URL ? new Pool(...) : null`
- إضافة `dbQuery()` helper: ترمي "no-db" عند null
- استبدال جميع `db.query(` بـ `dbQuery(` (26 مكان)
- إضافة null-check في `initializeDatabase()` و `startServer()`
- تسريع startup: skip initializeDatabase عند غياب DB

**electron/main.cjs — التحسينات:**
- Splash screen بـ retry counter مرئي
- Timeout error message واضح
- Better error recovery

## Phase B: Markdown Export
**POST /api/ai/export-markdown endpoint جديد**
- يُولّد .md كامل: دستور + blueprint + forecast + معمارية
- زر "📝 Markdown" في SovereignFinalReport بجانب JSON Schema

## Phase C: AI Health Test
**GET /api/ai/test-connection endpoint جديد**
- يُرسل prompt بسيط ويُعيد: mode + responseTime + isReal
- زر في header بجانب AIStatusBadge

## Phase D: OnboardingGuide Text Fix
- إزالة "—" من السطر 30

## Phase E: Build & ZIP
- npm run build
- Copy to electron-app
- Build Windows ZIP (157MB)
- Present to user
