---
name: CAEOS Windows v2.1 Build
description: Process to build updated Windows ZIP using Python zipfile from existing base
---

## الطريقة المُجرَّبة (Jun 2026)

```python
import zipfile, os, shutil, subprocess

# 1. استخرج الـ ZIP القديم كقاعدة
with zipfile.ZipFile('electron-app/release/CAEOS-v2.0-win.zip') as z:
    z.extractall('/tmp/caeos-v21')

# 2. حدّث dist/server.cjs
shutil.copy2('dist/server.cjs', '/tmp/caeos-v21/CAEOS/resources/app.asar.unpacked/dist/server.cjs')

# 3. حدّث app.asar (يحتوي frontend + electron code)
subprocess.run(['npx', 'asar', 'extract', 'app.asar', '/tmp/asar-extracted'])
# انسخ dist/ (بدون server.cjs) + electron/ + caeos-settings.json
subprocess.run(['npx', 'asar', 'pack', '/tmp/asar-extracted', 'app.asar'])

# 4. أضف caeos-settings.json بجانب exe
shutil.copy2('caeos-settings.json', '/tmp/caeos-v21/CAEOS/caeos-settings.json')

# 5. اضغط الكل
with zipfile.ZipFile('CAEOS-v2.1-win.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk('/tmp/caeos-v21'):
        for fname in files:
            z.write(os.path.join(root, fname), os.path.relpath(...))
```

## الهيكل الصحيح داخل ZIP
```
CAEOS/
├── electron.exe           ← Electron binary (اسمه مهم)
├── resources/
│   ├── app.asar           ← electron code + frontend (يُحدَّث بـ asar pack)
│   └── app.asar.unpacked/
│       └── dist/
│           └── server.cjs ← Express server (يُحدَّث مباشرةً)
├── caeos-settings.json    ← API keys
└── [chrome dlls, locales, etc.]
install.bat / uninstall.bat / README.txt (في جذر ZIP)
```

## حجم الملف المتوقع
- app.asar: ~41-59MB
- server.cjs: ~6.5MB
- ZIP النهائي: ~177-182MB

**Why:** electron-builder يُنزِّل electron من scratch في كل build (بطيء جداً على Replit)؛ Python zipfile أسرع وأكثر تحكماً
