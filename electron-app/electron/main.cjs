const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

const SERVER_PORT = 47823;
let mainWindow = null;
let serverProcess = null;

function waitForServer(url, retries = 40, delay = 600) {
  return new Promise((resolve, reject) => {
    function attempt() {
      const req = http.get(url, (res) => {
        resolve();
      });
      req.on('error', () => {
        if (retries-- > 0) setTimeout(attempt, delay);
        else reject(new Error('Server did not start in time'));
      });
      req.setTimeout(500, () => {
        req.destroy();
        if (retries-- > 0) setTimeout(attempt, delay);
        else reject(new Error('Server timed out'));
      });
    }
    attempt();
  });
}

function startBackendServer() {
  const serverPath = path.join(__dirname, '..', 'dist-server', 'server.cjs');
  const frontendPath = path.join(__dirname, '..', 'dist-frontend');

  if (!fs.existsSync(serverPath)) {
    console.error('[CAEOS] Server bundle not found:', serverPath);
    return;
  }

  const env = {
    ...process.env,
    PORT: String(SERVER_PORT),
    NODE_ENV: 'production',
    ELECTRON_DIST_PATH: frontendPath,
  };

  serverProcess = spawn(process.execPath, [serverPath], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  serverProcess.stdout.on('data', (d) => process.stdout.write('[SRV] ' + d));
  serverProcess.stderr.on('data', (d) => process.stderr.write('[SRV-ERR] ' + d));
  serverProcess.on('error', (err) => console.error('[CAEOS] Server spawn error:', err.message));
  serverProcess.on('exit', (code) => console.log('[CAEOS] Server exited with code:', code));
}

function createSplashThenWindow() {
  const splash = new BrowserWindow({
    width: 480,
    height: 320,
    transparent: false,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    backgroundColor: '#0a0d14',
    webPreferences: { contextIsolation: true },
  });

  splash.loadURL(`data:text/html,
    <html><body style="margin:0;background:#0a0d14;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#00e5a0">
      <div style="font-size:48px;margin-bottom:16px">🛡️</div>
      <div style="font-size:22px;font-weight:700;letter-spacing:2px">CAEOS</div>
      <div style="font-size:12px;color:#4a6b5c;margin-top:8px">Constitutional AI Engineering OS</div>
      <div style="margin-top:32px;font-size:11px;color:#3a5a4a">جاري تشغيل النظام...</div>
    </body></html>
  `);

  waitForServer(`http://localhost:${SERVER_PORT}/api/health`)
    .then(() => {
      createMainWindow();
      setTimeout(() => splash.destroy(), 400);
    })
    .catch(() => {
      createMainWindow();
      splash.destroy();
    });
}

function createMainWindow() {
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

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => { mainWindow = null; });
  mainWindow.loadURL(`http://localhost:${SERVER_PORT}`);
}

function buildMenu() {
  return Menu.buildFromTemplate([
    {
      label: 'CAEOS',
      submenu: [
        { label: 'عن CAEOS v1.2', click: () => {} },
        { type: 'separator' },
        { label: 'إعادة تحميل', accelerator: 'CmdOrCtrl+R', click: () => mainWindow?.reload() },
        { label: 'أدوات المطور', accelerator: 'F12', click: () => mainWindow?.webContents.toggleDevTools() },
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

app.whenReady().then(() => {
  startBackendServer();
  createSplashThenWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  killServer();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', killServer);

function killServer() {
  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill('SIGTERM');
    setTimeout(() => { if (!serverProcess.killed) serverProcess.kill('SIGKILL'); }, 2000);
  }
}
