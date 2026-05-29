---
name: CAEOS Build Fix
description: مشكلة createRequire في esbuild CJS وكيفية تجنبها
---

# CAEOS Deployment Build Fix

## المشكلة
```ts
// ❌ يُفشل esbuild CJS build
import { createRequire } from "module";
const require = createRequire(import.meta.url); // undefined في CJS output
const archiver = require("archiver");
```
esbuild عند `--format=cjs` يُحوِّل `import.meta.url` إلى `undefined` لأن CJS لا يعرفه.

## الحل
```ts
// ✅ import مباشر يعمل دائماً
import archiver from "archiver";
```

## Build Command المستخدم
```bash
vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs
```

## النتيجة
- `dist/server.cjs` → 197 KB
- `dist/server.cjs.map` → 260 KB
- البناء يكتمل في 23ms بدون أخطاء

**Why:** هذه مشكلة بنيوية شائعة عند تحويل ESM → CJS — أي `import.meta.*` يصبح invalid.

**How to apply:** عند إضافة أي package جديد في server.ts، استخدم `import X from "pkg"` مباشرة.
