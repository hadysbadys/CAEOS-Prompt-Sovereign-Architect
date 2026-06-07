const { app, BrowserWindow, shell, Menu, dialog, ipcMain } = require('electron');
const path = require('path');
const http = require('http');
const fs = require('fs');

// ─── SINGLE INSTANCE LOCK ─────────────────────────────────────────────────────
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) { app.quit(); process.exit(0); }

const SERVER_PORT = 47823;
let mainWindow = null;

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// ─── RESOLVE PATHS ────────────────────────────────────────────────────────────
// With asar:false, __dirname = .../resources/app/electron/
function resolveAppPath(...parts) {
  return path.join(__dirname, '..', ...parts);
}

// ─── LOAD API KEYS FROM CONFIG FILE ──────────────────────────────────────────
function loadApiKeys() {
  var exeDir = path.dirname(app.getPath('exe'));
  var configPaths = [
    path.join(exeDir, 'caeos-config.json'),
    resolveAppPath('caeos-config.json'),
    path.join(app.getPath('userData'), 'caeos-config.json'),
  ];
  for (var cp of configPaths) {
    try {
      if (fs.existsSync(cp)) {
        var cfg = JSON.parse(fs.readFileSync(cp, 'utf-8'));
        return { keys: cfg, configPath: cp };
      }
    } catch (_) {}
  }
  return { keys: {}, configPath: path.join(exeDir, 'caeos-config.json') };
}

// ─── CHECK IF ANY AI KEY IS CONFIGURED ───────────────────────────────────────
function hasAnyAIKey(keys) {
  return !!(
    (keys.dashscopeApiKey && keys.dashscopeApiKey.trim()) ||
    (keys.geminiApiKey && keys.geminiApiKey.trim())
  );
}

// ─── SETUP WIZARD WINDOW ─────────────────────────────────────────────────────
function showSetupWizard(configPath, onDone) {
  var win = new BrowserWindow({
    width: 600,
    height: 700,
    resizable: false,
    frame: false,
    backgroundColor: '#0a0d14',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: null,
    },
    title: 'CAEOS — إعداد مفاتيح API',
  });

  var html = `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>CAEOS Setup</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', 'Tahoma', sans-serif;
    background: #0a0d14;
    color: #e2e8f0;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    user-select: none;
  }
  .titlebar {
    -webkit-app-region: drag;
    background: #050810;
    padding: 12px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #1a2a3a;
  }
  .titlebar-title { font-size: 13px; color: #00e5a0; font-weight: 600; letter-spacing: 1px; }
  .titlebar-close {
    -webkit-app-region: no-drag;
    background: none; border: none; color: #4a6a7a;
    font-size: 18px; cursor: pointer; padding: 2px 8px; border-radius: 4px;
  }
  .titlebar-close:hover { color: #ef4444; background: #1a1a2a; }
  .content { flex: 1; padding: 28px 36px; overflow-y: auto; }
  .logo { text-align: center; margin-bottom: 24px; }
  .logo-icon { font-size: 48px; display: block; margin-bottom: 8px; }
  .logo-name { font-size: 28px; font-weight: 700; color: #00e5a0; letter-spacing: 4px; }
  .logo-sub { font-size: 12px; color: #4a6b7a; margin-top: 4px; letter-spacing: 1px; }
  h2 { font-size: 17px; color: #00e5a0; margin-bottom: 8px; font-weight: 600; }
  .desc { font-size: 13px; color: #7a9ab0; line-height: 1.7; margin-bottom: 24px; }
  .section { margin-bottom: 20px; }
  .section-title {
    font-size: 12px; font-weight: 700; color: #00c580;
    text-transform: uppercase; letter-spacing: 1.5px;
    margin-bottom: 10px; padding-bottom: 6px;
    border-bottom: 1px solid #0f2a1a;
  }
  .field { margin-bottom: 12px; }
  label { display: block; font-size: 12px; color: #6a9ab0; margin-bottom: 5px; font-weight: 600; }
  .badge { display: inline-block; font-size: 10px; padding: 1px 6px; border-radius: 10px; margin-right: 6px; font-weight: 700; }
  .badge-req { background: #1a3a2a; color: #00e5a0; }
  .badge-opt { background: #1a1a3a; color: #6080c0; }
  input {
    width: 100%; padding: 10px 14px;
    background: #070c18; border: 1px solid #1a2a3a;
    border-radius: 8px; color: #e2e8f0; font-size: 13px;
    font-family: 'Consolas', 'Courier New', monospace;
    direction: ltr; text-align: left;
    transition: border-color 0.2s;
    outline: none;
  }
  input:focus { border-color: #00e5a0; }
  input::placeholder { color: #2a4a5a; }
  .hint { font-size: 11px; color: #3a5a6a; margin-top: 4px; }
  .note {
    background: #0a1a24; border: 1px solid #0f3a2a;
    border-radius: 8px; padding: 12px 14px; margin-bottom: 24px;
    font-size: 12px; color: #4a9a7a; line-height: 1.6;
  }
  .note strong { color: #00e5a0; }
  .actions { display: flex; gap: 12px; }
  .btn-primary {
    flex: 1; padding: 13px; background: #00e5a0;
    color: #030712; border: none; border-radius: 8px;
    font-size: 14px; font-weight: 700; cursor: pointer;
    letter-spacing: 0.5px; transition: opacity 0.2s;
  }
  .btn-primary:hover { opacity: 0.9; }
  .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
  .btn-skip {
    padding: 13px 20px; background: #0f1a2a;
    color: #4a7a9a; border: 1px solid #1a2a3a; border-radius: 8px;
    font-size: 13px; cursor: pointer; transition: all 0.2s;
    white-space: nowrap;
  }
  .btn-skip:hover { border-color: #2a4a6a; color: #6a9ab0; }
  .status { text-align: center; font-size: 12px; margin-top: 12px; min-height: 18px; }
  .status.ok { color: #00e5a0; }
  .status.err { color: #ef4444; }
</style>
</head>
<body>
<div class="titlebar">
  <div class="titlebar-title">🛡️ CAEOS — إعداد مفاتيح API</div>
  <button class="titlebar-close" onclick="skipSetup()">✕</button>
</div>
<div class="content">
  <div class="logo">
    <span class="logo-icon">🛡️</span>
    <div class="logo-name">CAEOS</div>
    <div class="logo-sub">Constitutional AI Engineering OS</div>
  </div>

  <h2>مرحباً بك في CAEOS v1.5</h2>
  <p class="desc">
    لتشغيل محرك الذكاء الاصطناعي وتحليل المشاريع، تحتاج إلى مفتاح API واحد على الأقل.
    يمكنك إضافة المفاتيح الآن أو تخطي هذه الخطوة وإضافتها لاحقاً من ملف <code style="color:#00c580">caeos-config.json</code>.
  </p>

  <div class="note">
    <strong>ملاحظة:</strong> مفاتيحك تُحفظ محلياً على جهازك فقط — لا تُرسل لأي خادم خارجي.
    التطبيق يعمل بالكامل دون إنترنت بعد إعداد المفاتيح.
  </div>

  <div class="section">
    <div class="section-title">🤖 محرك الذكاء الاصطناعي (واحد على الأقل مطلوب)</div>

    <div class="field">
      <label><span class="badge badge-req">مطلوب</span> Alibaba DashScope — Qwen Max</label>
      <input type="password" id="dashscope" placeholder="sk-xxxxxxxxxxxx" autocomplete="off">
      <div class="hint">الأقوى للعربية — احصل عليه من: dashscope.aliyuncs.com</div>
    </div>

    <div class="field">
      <label><span class="badge badge-req">مطلوب</span> Google Gemini API Key</label>
      <input type="password" id="gemini" placeholder="AIzaSy-xxxxxxxxxxxx" autocomplete="off">
      <div class="hint">بديل موثوق — احصل عليه من: aistudio.google.com</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">🔊 محركات الصوت (اختيارية)</div>

    <div class="field">
      <label><span class="badge badge-opt">اختياري</span> ElevenLabs API Key</label>
      <input type="password" id="elevenlabs" placeholder="your-elevenlabs-key" autocomplete="off">
    </div>

    <div class="field">
      <label><span class="badge badge-opt">اختياري</span> Google Cloud TTS Key</label>
      <input type="password" id="googletts" placeholder="AIzaSy-xxxxxxxxxxxx" autocomplete="off">
    </div>
  </div>

  <div class="actions">
    <button class="btn-primary" id="saveBtn" onclick="saveKeys()">حفظ وبدء التشغيل ←</button>
    <button class="btn-skip" onclick="skipSetup()">تخطي</button>
  </div>
  <div class="status" id="status"></div>
</div>

<script>
  function getVal(id) { return document.getElementById(id).value.trim(); }

  function saveKeys() {
    var ds = getVal('dashscope');
    var gm = getVal('gemini');
    if (!ds && !gm) {
      var st = document.getElementById('status');
      st.className = 'status err';
      st.textContent = '⚠️ يرجى إدخال مفتاح AI واحد على الأقل (DashScope أو Gemini)';
      return;
    }
    var btn = document.getElementById('saveBtn');
    btn.disabled = true;
    btn.textContent = 'جاري الحفظ...';
    var payload = JSON.stringify({
      dashscopeApiKey: ds,
      geminiApiKey: gm,
      elevenLabsKey: getVal('elevenlabs'),
      googleTtsKey: getVal('googletts'),
    });
    var st = document.getElementById('status');
    st.className = 'status ok';
    st.textContent = '✓ تم الحفظ — جاري تشغيل التطبيق...';
    setTimeout(() => { window.location.href = 'caeos://save-keys?data=' + encodeURIComponent(payload); }, 300);
  }

  function skipSetup() {
    window.location.href = 'caeos://skip-setup';
  }

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') saveKeys();
    if (e.key === 'Escape') skipSetup();
  });
</script>
</body>
</html>`;

  win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));

  // Handle navigation from the setup form
  win.webContents.on('will-navigate', function(event, url) {
    event.preventDefault();
    if (url.startsWith('caeos://save-keys')) {
      try {
        var raw = decodeURIComponent(url.split('?data=')[1]);
        var keys = JSON.parse(raw);
        var existing = {};
        try { existing = JSON.parse(fs.readFileSync(configPath, 'utf-8')); } catch (_) {}
        var merged = Object.assign({}, existing, keys);
        fs.writeFileSync(configPath, JSON.stringify(merged, null, 2), 'utf-8');
        // Inject keys into current process env so server picks them up
        if (keys.dashscopeApiKey)  process.env.DASHSCOPE_API_KEY  = keys.dashscopeApiKey;
        if (keys.geminiApiKey)     process.env.GEMINI_API_KEY     = keys.geminiApiKey;
        if (keys.elevenLabsKey)    process.env.ELEVENLABS_KEY     = keys.elevenLabsKey;
        if (keys.googleTtsKey)     process.env.GOOGLE_TTS_KEY     = keys.googleTtsKey;
      } catch (e) {
        console.error('[Setup] Failed to save keys:', e.message);
      }
      win.close();
      onDone();
    } else if (url.startsWith('caeos://skip-setup')) {
      win.close();
      onDone();
    }
  });

  win.on('closed', function() {
    onDone();
  });
}

// ─── INLINE SERVER (runs in same process — no spawn needed) ──────────────────
function startInlineServer() {
  var serverPath = resolveAppPath('dist-server', 'server.cjs');
  var fallbacks = [
    path.join(app.getAppPath(), 'dist-server', 'server.cjs'),
    path.join(process.resourcesPath || '', 'app', 'dist-server', 'server.cjs'),
  ];
  for (var fb of fallbacks) {
    if (!fs.existsSync(serverPath)) serverPath = fb;
  }
  if (!fs.existsSync(serverPath)) {
    dialog.showErrorBox('CAEOS — خطأ', 'لم يُعثر على server.cjs\n' + serverPath);
    app.quit(); return false;
  }

  try {
    // Set env vars before requiring so the server module reads them
    process.env.PORT = String(SERVER_PORT);
    process.env.NODE_ENV = 'production';
    process.env.ELECTRON_DIST_PATH = resolveAppPath('dist-frontend');
    require(serverPath);
    console.log('[CAEOS] Inline server loaded from:', serverPath);
    return true;
  } catch (err) {
    console.error('[CAEOS] Server load error:', err.message);
    dialog.showErrorBox('CAEOS — خطأ في السيرفر', err.message);
    return false;
  }
}

// ─── WAIT FOR SERVER ──────────────────────────────────────────────────────────
function waitForServer(maxMs) {
  var start = Date.now();
  return new Promise(function(resolve) {
    function attempt() {
      var handled = false;
      var req = http.get('http://127.0.0.1:' + SERVER_PORT + '/api/health', function(res) {
        if (handled) return; handled = true; resolve(true);
      });
      req.on('error', function() {
        if (handled) return; handled = true;
        if (Date.now() - start < maxMs) setTimeout(attempt, 400);
        else resolve(false);
      });
      req.setTimeout(500, function() {
        if (handled) return; handled = true;
        req.destroy();
        if (Date.now() - start < maxMs) setTimeout(attempt, 400);
        else resolve(false);
      });
    }
    attempt();
  });
}

// ─── SPLASH SCREEN ────────────────────────────────────────────────────────────
function showSplash(onReady) {
  var splash = new BrowserWindow({
    width: 460, height: 320,
    frame: false, alwaysOnTop: true, resizable: false,
    backgroundColor: '#0a0d14',
    webPreferences: { contextIsolation: true },
  });

  splash.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(`<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0d14;display:flex;flex-direction:column;align-items:center;
justify-content:center;height:100vh;font-family:'Segoe UI',sans-serif;color:#00e5a0;user-select:none}
.icon{font-size:52px;margin-bottom:14px;line-height:1}
.name{font-size:26px;font-weight:700;letter-spacing:4px}
.sub{font-size:11px;color:#3a7a6a;margin-top:5px;letter-spacing:1px}
.bar-wrap{margin-top:28px;width:260px;height:3px;background:#0f1f18;border-radius:2px}
.bar{width:0%;height:100%;background:linear-gradient(90deg,#00e5a0,#00c070);border-radius:2px;transition:width 0.5s ease}
.status{margin-top:14px;font-size:11px;color:#2a7a5a;letter-spacing:.5px}
.ver{margin-top:32px;font-size:10px;color:#1a3a2a}
</style></head>
<body>
<div class="icon">🛡️</div>
<div class="name">CAEOS</div>
<div class="sub">Constitutional AI Engineering OS</div>
<div class="bar-wrap"><div class="bar" id="bar"></div></div>
<div class="status" id="st">جاري تحميل السيرفر...</div>
<div class="ver">v1.5.0</div>
<script>
var steps=[
  [800,'تحميل المكتبات...',15],
  [1800,'تهيئة محرك الذكاء الاصطناعي...',35],
  [3200,'الاتصال بقاعدة البيانات...',55],
  [5000,'تجهيز الواجهة...',75],
  [8000,'لحظات أخيرة...',88]
];
var bar=document.getElementById('bar');
var st=document.getElementById('st');
steps.forEach(function(s){
  setTimeout(function(){st.textContent=s[1];bar.style.width=s[2]+'%';},s[0]);
});
</script>
</body></html>`));

  waitForServer(25000).then(function(ok) {
    try { splash.webContents.executeJavaScript("document.getElementById('bar').style.width='100%'; document.getElementById('st').textContent='جاهز! ✓';"); } catch(_){}
    setTimeout(function() {
      onReady();
      setTimeout(function() { try { splash.destroy(); } catch(_){} }, 400);
    }, 500);
  });
}

// ─── MAIN WINDOW ─────────────────────────────────────────────────────────────
function createMainWindow() {
  if (mainWindow) { mainWindow.focus(); return; }
  mainWindow = new BrowserWindow({
    width: 1440, height: 900,
    minWidth: 1100, minHeight: 700,
    title: 'CAEOS — Constitutional AI Engineering OS',
    backgroundColor: '#0a0d14',
    webPreferences: { contextIsolation: true, nodeIntegration: false },
    show: false,
  });

  Menu.setApplicationMenu(buildMenu());

  mainWindow.once('ready-to-show', function() { mainWindow.show(); mainWindow.focus(); });
  mainWindow.webContents.setWindowOpenHandler(function(d) { shell.openExternal(d.url); return { action: 'deny' }; });
  mainWindow.webContents.on('did-fail-load', function(e, code) {
    if (code === -102 || code === -6) {
      setTimeout(function() { if (mainWindow) mainWindow.loadURL('http://127.0.0.1:' + SERVER_PORT); }, 1000);
    }
  });
  mainWindow.on('closed', function() { mainWindow = null; });
  mainWindow.loadURL('http://127.0.0.1:' + SERVER_PORT);
}

// ─── MENU ─────────────────────────────────────────────────────────────────────
function buildMenu() {
  return Menu.buildFromTemplate([
    { label: 'CAEOS', submenu: [
      { label: 'CAEOS v1.5', click: function() {
        dialog.showMessageBox({ title: 'CAEOS', message: 'CAEOS v1.5.0\nConstitutional AI Engineering OS\nيعمل محلياً بالكامل على جهازك.' });
      }},
      { type: 'separator' },
      { label: 'إعداد مفاتيح API', click: function() {
        var { configPath } = loadApiKeys();
        shell.openPath(configPath).catch(() => shell.showItemInFolder(configPath));
      }},
      { type: 'separator' },
      { label: 'إعادة تحميل', accelerator: 'CmdOrCtrl+R', click: function() { if (mainWindow) mainWindow.reload(); } },
      { label: 'أدوات المطور', accelerator: 'F12', click: function() { if (mainWindow) mainWindow.webContents.toggleDevTools(); } },
      { type: 'separator' },
      { label: 'إغلاق', role: 'quit' },
    ]},
    { label: 'عرض', submenu: [
      { role: 'zoomIn', label: 'تكبير' },
      { role: 'zoomOut', label: 'تصغير' },
      { role: 'resetZoom', label: 'الحجم الطبيعي' },
      { type: 'separator' },
      { role: 'togglefullscreen', label: 'ملء الشاشة' },
    ]},
  ]);
}

// ─── APP LIFECYCLE ────────────────────────────────────────────────────────────
app.whenReady().then(function() {
  var { keys, configPath } = loadApiKeys();

  // Inject API keys into process env immediately
  if (keys.dashscopeApiKey)  process.env.DASHSCOPE_API_KEY  = keys.dashscopeApiKey;
  if (keys.geminiApiKey)     process.env.GEMINI_API_KEY     = keys.geminiApiKey;
  if (keys.elevenLabsKey)    process.env.ELEVENLABS_KEY     = keys.elevenLabsKey;
  if (keys.googleTtsKey)     process.env.GOOGLE_TTS_KEY     = keys.googleTtsKey;

  function launchApp() {
    var started = startInlineServer();
    if (!started) return;
    showSplash(createMainWindow);
  }

  // Show setup wizard on first run (no AI key configured)
  if (!hasAnyAIKey(keys)) {
    showSetupWizard(configPath, launchApp);
  } else {
    launchApp();
  }

  app.on('activate', function() {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', function() {
  if (process.platform !== 'darwin') app.quit();
});
