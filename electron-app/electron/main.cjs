const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

// ─── SINGLE INSTANCE LOCK ─────────────────────────────────────────────────────
// CRITICAL: prevents multiple windows when user clicks the icon more than once
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  // Another instance is already running — quit immediately
  app.quit();
  process.exit(0);
}

const SERVER_PORT = 47823;
let mainWindow = null;
let serverProcess = null;

// Focus existing window when user tries to open a second instance
app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// ─── WAIT FOR SERVER ──────────────────────────────────────────────────────────
// Fixed: use 'handled' flag to prevent req.destroy() triggering error event twice
function waitForServer(url, maxRetries, delay) {
  if (maxRetries === undefined) maxRetries = 40;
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
        if (retries-- > 0) {
          setTimeout(attempt, delay);
        } else {
          reject(new Error('Server did not start in time'));
        }
      });

      req.setTimeout(500, function() {
        if (handled) return;
        handled = true;
        req.destroy();   // safe: error handler checks 'handled' so won't double-fire
        if (retries-- > 0) {
          setTimeout(attempt, delay);
        } else {
          reject(new Error('Server timed out'));
        }
      });
    }
    attempt();
  });
}

// ─── BACKEND SERVER ───────────────────────────────────────────────────────────
function startBackendServer() {
  var serverPath = path.join(__dirname, '..', 'dist-server', 'server.cjs');
  var frontendPath = path.join(__dirname, '..', 'dist-frontend');

  if (!fs.existsSync(serverPath)) {
    console.error('[CAEOS] Server bundle not found:', serverPath);
    return;
  }

  var env = Object.assign({}, process.env, {
    PORT: String(SERVER_PORT),
    NODE_ENV: 'production',
    ELECTRON_DIST_PATH: frontendPath,
  });

  serverProcess = spawn(process.execPath, [serverPath], {
    env: env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  serverProcess.stdout.on('data', function(d) { process.stdout.write('[SRV] ' + d); });
  serverProcess.stderr.on('data', function(d) { process.stderr.write('[SRV-ERR] ' + d); });
  serverProcess.on('error', function(err) { console.error('[CAEOS] Server spawn error:', err.message); });
  serverProcess.on('exit', function(code) { console.log('[CAEOS] Server exited with code:', code); });
}

// ─── SPLASH SCREEN ────────────────────────────────────────────────────────────
function createSplashThenWindow() {
  var splash = new BrowserWindow({
    width: 480,
    height: 320,
    transparent: false,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    backgroundColor: '#0a0d14',
    webPreferences: { contextIsolation: true },
  });

  var retryCount = 0;
  var maxRetries = 40;

  function updateStatus(msg) {
    try {
      splash.webContents.executeJavaScript(
        'document.getElementById("status").textContent = ' + JSON.stringify(msg) + ';'
      );
    } catch (_) {}
  }

  splash.loadURL('data:text/html,' + encodeURIComponent([
    '<html>',
    '<body style="margin:0;background:#0a0d14;display:flex;flex-direction:column;',
    'align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#00e5a0;user-select:none">',
    '<div style="font-size:52px;margin-bottom:16px">&#x1F6E1;&#xFE0F;</div>',
    '<div style="font-size:24px;font-weight:700;letter-spacing:3px">CAEOS</div>',
    '<div style="font-size:12px;color:#4a6b5c;margin-top:6px">Constitutional AI Engineering OS</div>',
    '<div style="margin-top:28px;width:260px;height:3px;background:#1a2a20;border-radius:2px">',
    '  <div id="bar" style="width:5%;height:100%;background:#00e5a0;border-radius:2px;transition:width 0.4s"></div>',
    '</div>',
    '<div id="status" style="margin-top:14px;font-size:11px;color:#3a8a6a">بدء تشغيل الخادم...</div>',
    '</body></html>',
  ].join('')));

  // Animate progress bar while waiting
  var barInterval = setInterval(function() {
    retryCount++;
    var pct = Math.min(5 + (retryCount / maxRetries) * 85, 90);
    try {
      splash.webContents.executeJavaScript(
        'document.getElementById("bar").style.width = "' + pct + '%";'
      );
    } catch (_) {}
    if (retryCount === 5)  updateStatus('تحميل المكتبات...');
    if (retryCount === 12) updateStatus('تهيئة محرك الذكاء الاصطناعي...');
    if (retryCount === 22) updateStatus('الاتصال بقاعدة البيانات...');
    if (retryCount === 32) updateStatus('الخادم يعمل، جاري الفتح...');
  }, 600);

  waitForServer('http://localhost:' + SERVER_PORT + '/api/health')
    .then(function() {
      clearInterval(barInterval);
      try {
        splash.webContents.executeJavaScript(
          'document.getElementById("bar").style.width="100%";' +
          'document.getElementById("status").textContent="جاهز!";'
        );
      } catch (_) {}
      setTimeout(function() {
        createMainWindow();
        setTimeout(function() { try { splash.destroy(); } catch (_) {} }, 400);
      }, 300);
    })
    .catch(function() {
      clearInterval(barInterval);
      updateStatus('تعذّر الاتصال — جاري الفتح على أي حال...');
      setTimeout(function() {
        createMainWindow();
        try { splash.destroy(); } catch (_) {}
      }, 800);
    });
}

// ─── MAIN WINDOW ─────────────────────────────────────────────────────────────
function createMainWindow() {
  if (mainWindow) {
    mainWindow.focus();
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: 'CAEOS — Constitutional AI Engineering OS',
    backgroundColor: '#0a0d14',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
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

  mainWindow.on('closed', function() { mainWindow = null; });
  mainWindow.loadURL('http://localhost:' + SERVER_PORT);
}

// ─── MENU ─────────────────────────────────────────────────────────────────────
function buildMenu() {
  return Menu.buildFromTemplate([
    {
      label: 'CAEOS',
      submenu: [
        { label: 'عن CAEOS v1.2', click: function() {} },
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

  // macOS: re-create window when dock icon is clicked and no windows are open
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
