---
name: CAEOS Electron Inline Server
description: لماذا spawn() يُفشل السيرفر على Windows وكيف يُحَل بـ require() inline
---

## المشكلة
`spawn(process.execPath, [serverPath])` على Windows يُسبِّب ERR_CONNECTION_REFUSED لأن:
- Electron exe لا يُشغِّل Node.js scripts بنفس طريقة node.exe
- PATH و env vars لا تنتقل بشكل صحيح للـ child process
- الـ child process قد يُغلَق قبل أن يبدأ الـ listening

## الحل الصحيح
```js
// قبل require، اضبط env vars
process.env.PORT = String(SERVER_PORT);
process.env.NODE_ENV = 'production';
process.env.ELECTRON_DIST_PATH = resolveAppPath('dist-frontend');
if (keys.dashscopeApiKey) process.env.DASHSCOPE_API_KEY = keys.dashscopeApiKey;
// ثم require مباشرة
require(serverPath);
```

## لماذا يعمل؟
- server.cjs يُشغِّل `app.listen()` في نفس Node.js event loop
- لا حاجة لـ IPC أو port polling معقد
- env vars موجودة بالفعل في process.env عند تحميل الـ module

**Why:** Electron main process هو في الأساس Node.js — يمكنه تشغيل Express server مباشرة
**How to apply:** دائماً في main.cjs — `startInlineServer()` تستدعي require() لا spawn()
