---
name: CAEOS Windows ZIP Build
description: كيفية بناء Windows ZIP لتطبيق Electron — electron-builder يتجاوز timeouts، الحل باستخدام ZipArchive من archiver مباشرة
---

# CAEOS Windows ZIP Build

## المشكلة
`electron-builder --win zip` يأخذ أكثر من 120 ثانية (timeout limit) في بيئة Replit.

## الحل
استخدام `ZipArchive` من `archiver` مباشرة في ملف `.mjs`:

```js
import { ZipArchive } from "./node_modules/archiver/index.js";
import { createWriteStream } from "fs";

const archive = new ZipArchive({ zlib: { level: 6 } });
const output = createWriteStream("electron-app/release/CAEOS-1.2.0-win.zip");
archive.pipe(output);
archive.directory("electron-app/release/win-unpacked/", "CAEOS-v1.2.0");
await archive.finalize();
```

**Why:** archiver في هذا المشروع هو ESM module لذا يتطلب import syntax وملف .mjs
**ملاحظة:** `require("archiver")` يُعيد object وليس function — لا يعمل مع createRequire
**الخطوة الضرورية:** electron-builder يجب أن يُشغَّل مرة واحدة على الأقل لبناء win-unpacked folder (213MB CAEOS.exe + ملفات Electron)، ثم يُستخدم archiver لضغطها.

## سير العمل الصحيح:
1. `npm run build` → ينتج dist/server.cjs + frontend
2. `cp dist/server.cjs electron-app/dist-server/` + `cp -r dist/assets electron-app/dist-frontend/`
3. `cd electron-app && npx electron-builder --win zip --x64 --publish=never` (قد ينتهي أو لا — المهم أن win-unpacked يُنشأ)
4. إذا انتهت المهلة: `node --experimental-vm-modules create-zip.mjs` لضغط win-unpacked يدوياً
5. الناتج: ~157MB ZIP
