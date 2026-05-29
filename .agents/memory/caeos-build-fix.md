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

## الحل الصحيح النهائي
```ts
// ✅ ternary يُحدد البيئة في runtime — short-circuit يضمن الفرع الصحيح فقط يُنفَّذ
import { createRequire } from "module";
const _archRequire = createRequire(
  typeof __dirname !== "undefined" ? `file://${__dirname}/` : import.meta.url
);
const archiver = _archRequire("archiver") as typeof import("archiver");
```

**السبب**: في CJS/esbuild، `__dirname` موجود و`import.meta` يصبح `{}` (url=undefined).  
الـ ternary يختار `file://${__dirname}/` فقط ✅ — الفرع الآخر لا يُنفَّذ.  
في tsx/ESM، `__dirname` غير موجود → الـ ternary يختار `import.meta.url` ✅

## حلول خاطئة تجنبها
```ts
// ❌ يفشل في tsx/ESM — archiver لا يملك default export في ESM
import archiver from "archiver";

// ❌ يفشل في node dist/server.cjs — import.meta.url = undefined في esbuild CJS
const archiver = createRequire(import.meta.url)("archiver");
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
