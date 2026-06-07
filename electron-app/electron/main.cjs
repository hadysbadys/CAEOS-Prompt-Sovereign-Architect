const { app, BrowserWindow, shell, Menu, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

// ─── SINGLE INSTANCE LOCK ─────────────────────────────────────────────────────
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  process.exit(0);
}

const SERVER_PORT = 47823;
let mainWindow = null;
let serverProcess = null;

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// ─── WAIT FOR SERVER ──────────────────────────────────────────────────────────
function waitForServer(url, maxRetries, delay) {
  if (maxRetries === undefined) maxRetries = 50;
  if (delay === undefined) delay = 600;
  var retries = maxRetries;
  return new Promise(function(resolve, reject) {
    function attempt() {
      var handled = false;
      var req = http.get(url, function(res) {
        if (handled) return;
        handled = true;
        resolve();
      });
      req.on('error', function() {
        if (handled) return;
        handled = true;
        if (retries-- > 0) setTimeout(attempt, delay);
        else reject(new Error('Server did not start in time'));
      });
      req.setTimeout(500, function() {
        if (handled) return;
        handled = true;
        req.destroy();
        if (retries-- > 0) setTimeout(attempt, delay);
        else reject(new Error('Server timed out'));
      });
    }
    attempt();
  });
}

// ─── BACKEND SERVER ───────────────────────────────────────────────────────────
function startBackendServer() {
  // Resolve server path — asar: false means files are in resources/app/
  // __dirname = .../resources/app/electron/
  var serverPath = path.join(__dirname, '..', 'dist-server', 'server.cjs');

  // Fallbacks for different packaging layouts
  if (!fs.existsSync(serverPath)) {
    serverPath = path.join(app.getAppPath(), 'dist-server', 'server.cjs');
  }
  if (!fs.existsSync(serverPath)) {
    serverPath = path.join(process.resourcesPath, 'app', 'dist-server', 'server.cjs');
  }

  if (!fs.existsSync(serverPath)) {
    dialog.showErrorBox(
      'CAEOS — خطأ في التشغيل',
      'لم يُعثر على ملف الخادم:\n' + serverPath +
      '\n\nتأكد من اكتمال التثبيت وأعد المحاولة.'
    );
    app.quit();
    return;
  }

  // Load saved API keys — try config file next to exe first, then userData
  var exeDir = path.dirname(app.getPath('exe'));
  var configPath = path.join(exeDir, 'caeos-config.json');
  var settingsPath = path.join(app.getPath('userData'), 'caeos-settings.json');
  var savedKeys = {};
  try {
    // Config file next to exe takes priority (easy for users to edit)
    if (fs.existsSync(configPath)) {
      savedKeys = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    } else if (fs.existsSync(settingsPath)) {
      savedKeys = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    }
  } catch (_) {}

  var env = Object.assign({}, process.env, {
    PORT: String(SERVER_PORT),
    NODE_ENV: 'production',
    ELECTRON_DIST_PATH: path.join(__dirname, '..', 'dist-frontend'),
    CAEOS_SETTINGS_PATH: settingsPath,
    // Pass app paths so server can resolve files correctly
    ELECTRON_APP_PATH: app.getAppPath(),
    ELECTRON_RESOURCES_PATH: process.resourcesPath,
  });

  // Inject saved API keys as env vars so the server picks them up
  if (savedKeys.dashscopeApiKey)  env.DASHSCOPE_API_KEY  = savedKeys.dashscopeApiKey;
  if (savedKeys.geminiApiKey)     env.GEMINI_API_KEY     = savedKeys.geminiApiKey;
  if (savedKeys.elevenLabsKey)    env.ELEVENLABS_KEY     = savedKeys.elevenLabsKey;
  if (savedKeys.googleTtsKey)     env.GOOGLE_TTS_KEY     = savedKeys.googleTtsKey;

  serverProcess = spawn(process.execPath, [serverPath], {
    env: env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  serverProcess.stdout.on('data', function(d) { process.stdout.write('[SRV] ' + d); });
  serverProcess.stderr.on('data', function(d) { process.stderr.write('[SRV-ERR] ' + d); });
  serverProcess.on('error', function(err) { console.error('[CAEOS] Server spawn error:', err.message); });
  serverProcess.on('exit', function(code) { console.log('[CAEOS] Server exited:', code); });
}

// ─── SPLASH SCREEN ────────────────────────────────────────────────────────────
function createSplashThenWindow() {
  var splash = new BrowserWindow({
    width: 480,
    height: 340,
    transparent: false,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    backgroundColor: '#0a0d14',
    webPreferences: { contextIsolation: true },
  });

  var retryCount = 0;
  var maxRetries = 50;

  function updateStatus(msg) {
    try {
      splash.webContents.executeJavaScript(
        'document.getElementById("status").textContent = ' + JSON.stringify(msg) + ';'
      );
    } catch (_) {}
  }

  splash.loadURL('data:text/html,' + encodeURIComponent([
    '<html><body style="margin:0;background:#0a0d14;display:flex;flex-direction:column;',
    'align-items:center;justify-content:center;height:100vh;font-family:\'Segoe UI\',sans-serif;',
    'color:#00e5a0;user-select:none">',
    '<div style="font-size:56px;margin-bottom:12px">🛡️</div>',
    '<div style="font-size:26px;font-weight:700;letter-spacing:4px">CAEOS</div>',
    '<div style="font-size:12px;color:#4a6b5c;margin-top:6px;letter-spacing:1px">Constitutional AI Engineering OS</div>',
    '<div style="margin-top:32px;width:280px;height:4px;background:#1a2a20;border-radius:2px">',
    '  <div id="bar" style="width:5%;height:100%;background:linear-gradient(90deg,#00e5a0,#00b87a);border-radius:2px;transition:width 0.4s ease"></div>',
    '</div>',
    '<div id="status" style="margin-top:16px;font-size:12px;color:#3a8a6a;letter-spacing:0.5px">جاري بدء التشغيل...</div>',
    '<div style="margin-top:40px;font-size:10px;color:#2a4a3a">v1.5.0</div>',
    '</body></html>',
  ].join('')));

  var barInterval = setInterval(function() {
    retryCount++;
    var pct = Math.min(5 + (retryCount / maxRetries) * 85, 90);
    try {
      splash.webContents.executeJavaScript(
        'document.getElementById("bar").style.width = "' + pct + '%";'
      );
    } catch (_) {}
    if (retryCount === 4)  updateStatus('تحميل المكتبات...');
    if (retryCount === 10) updateStatus('تهيئة محرك الذكاء الاصطناعي...');
    if (retryCount === 20) updateStatus('الاتصال بقاعدة البيانات...');
    if (retryCount === 35) updateStatus('تجهيز الواجهة...');
    if (retryCount === 45) updateStatus('لحظات أخيرة...');
  }, 600);

  waitForServer('http://127.0.0.1:' + SERVER_PORT + '/api/health')
    .then(function() {
      clearInterval(barInterval);
      try {
        splash.webContents.executeJavaScript(
          'document.getElementById("bar").style.width="100%";' +
          'document.getElementById("status").textContent="جاهز! ✓";'
        );
      } catch (_) {}
      setTimeout(function() {
        createMainWindow();
        setTimeout(function() { try { splash.destroy(); } catch (_) {} }, 500);
      }, 400);
    })
    .catch(function() {
      clearInterval(barInterval);
      updateStatus('فشل الاتصال — جاري المحاولة...');
      setTimeout(function() {
        createMainWindow();
        try { splash.destroy(); } catch (_) {}
      }, 800);
    });
}

// ─── MAIN WINDOW ─────────────────────────────────────────────────────────────
function createMainWindow() {
  if (mainWindow) { mainWindow.focus(); return; }

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    title: 'CAEOS — Constitutional AI Engineering OS',
    backgroundColor: '#0a0d14',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
    show: false,
  });

  Menu.setApplicationMenu(buildMenu());

  mainWindow.once('ready-to-show', function() {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.setWindowOpenHandler(function(details) {
    shell.openExternal(details.url);
    return { action: 'deny' };
  });

  // Handle failed page loads (server not ready yet)
  mainWindow.webContents.on('did-fail-load', function(event, errorCode, errorDescription) {
    if (errorCode === -102 || errorCode === -6) {
      setTimeout(function() {
        if (mainWindow) mainWindow.loadURL('http://127.0.0.1:' + SERVER_PORT);
      }, 1500);
    }
  });

  mainWindow.on('closed', function() { mainWindow = null; });
  mainWindow.loadURL('http://127.0.0.1:' + SERVER_PORT);
}

// ─── MENU ─────────────────────────────────────────────────────────────────────
function buildMenu() {
  return Menu.buildFromTemplate([
    {
      label: 'CAEOS',
      submenu: [
        { label: 'عن CAEOS v1.5', click: function() {
          dialog.showMessageBox({ title: 'CAEOS', message: 'CAEOS v1.5.0\nConstitutional AI Engineering Governance OS\n\nيعمل بالكامل محلياً على جهازك.' });
        }},
        { type: 'separator' },
        { label: 'إعادة تحميل', accelerator: 'CmdOrCtrl+R', click: function() { if (mainWindow) mainWindow.reload(); } },
        { label: 'أدوات المطور', accelerator: 'F12', click: function() { if (mainWindow) mainWindow.webContents.toggleDevTools(); } },
        { type: 'separator' },
        { label: 'إغلاق', role: 'quit' },
      ],
    },
    {
      label: 'عرض',
      submenu: [
        { role: 'zoomIn', label: 'تكبير' },
        { role: 'zoomOut', label: 'تصغير' },
        { role: 'resetZoom', label: 'الحجم الطبيعي' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'ملء الشاشة' },
      ],
    },
  ]);
}

// ─── APP LIFECYCLE ────────────────────────────────────────────────────────────
app.whenReady().then(function() {
  startBackendServer();
  createSplashThenWindow();

  app.on('activate', function() {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', function() {
  killServer();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', killServer);

// ─── CLEANUP ──────────────────────────────────────────────────────────────────
function killServer() {
  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill('SIGTERM');
    setTimeout(function() {
      if (serverProcess && !serverProcess.killed) serverProcess.kill('SIGKILL');
    }, 2000);
  }
}
