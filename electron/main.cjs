/**
 * CAEOS Desktop App — Electron Main Process
 * Wraps the Express server and serves the React UI in a native window
 */
const { app, BrowserWindow, Menu, shell, Tray, nativeImage } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http");
const os = require("os");

const PORT = 5001; // Separate port from dev server
const DEV_MODE = process.env.NODE_ENV === "development";

let mainWindow = null;
let serverProcess = null;
let tray = null;

// ── Helpers ────────────────────────────────────────────────────────────────────
function waitForServer(url, maxAttempts = 40) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    function tryConnect() {
      attempts++;
      const req = http.get(url, (res) => {
        res.destroy();
        resolve();
      });
      req.on("error", () => {
        if (attempts >= maxAttempts) {
          reject(new Error(`Server at ${url} failed to start after ${maxAttempts} attempts`));
        } else {
          setTimeout(tryConnect, 1000);
        }
      });
      req.end();
    }
    setTimeout(tryConnect, 2000); // Initial delay
  });
}

function startServer() {
  if (DEV_MODE) {
    console.log("[CAEOS] Dev mode — expecting server at", PORT);
    return null;
  }

  // Resolve real path — works whether inside asar or asarUnpack
  const serverPath = path.join(
    __dirname.replace(/\.asar([\\/]|$)/, ".asar.unpacked$1"),
    "../dist/server.cjs"
  );
  console.log("[CAEOS] Starting server:", serverPath);

  // User-writable data directory (AppData\Roaming\CAEOS on Windows)
  const userDataDir = app.getPath("userData");

  // Build a clean env — never pass DATABASE_URL (Replit-only) or other
  // cloud-specific secrets into the local desktop server process.
  const serverEnv = {
    PATH: process.env.PATH || "",
    TEMP: process.env.TEMP || os.tmpdir(),
    TMP:  process.env.TMP  || os.tmpdir(),
    HOME: process.env.HOME || os.homedir(),
    USERPROFILE: process.env.USERPROFILE || os.homedir(),
    PORT: String(PORT),
    NODE_ENV: "production",
    // Tell server where to store settings / data files on this machine
    APP_DATA_DIR: userDataDir,
  };

  const server = spawn(process.execPath, [serverPath], {
    env: serverEnv,
    stdio: ["ignore", "pipe", "pipe"],
  });

  server.stdout.on("data", (d) => console.log("[Server]", d.toString().trim()));
  server.stderr.on("data", (d) => console.error("[Server]", d.toString().trim()));
  server.on("exit", (code) => {
    console.log("[CAEOS] Server exited with code:", code);
  });

  return server;
}

// ── Window ─────────────────────────────────────────────────────────────────────
async function createWindow() {
  const { width, height } = require("electron").screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: Math.min(1440, width),
    height: Math.min(900, height),
    minWidth: 1024,
    minHeight: 700,
    title: "CAEOS — Constitutional AI Engineering OS",
    backgroundColor: "#030508",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      sandbox: false,
    },
    icon: getIcon(),
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    frame: true,
    autoHideMenuBar: process.platform !== "darwin",
  });

  // Build app menu
  buildMenu();

  const serverUrl = DEV_MODE
    ? `http://localhost:5000`
    : `http://localhost:${PORT}`;

  // Wait for server to be ready
  try {
    mainWindow.webContents.on("did-start-loading", () => {
      mainWindow?.setTitle("CAEOS — Loading...");
    });
    mainWindow.webContents.on("did-finish-load", () => {
      mainWindow?.setTitle("CAEOS — Constitutional AI Engineering OS");
    });

    await waitForServer(`${serverUrl}/api/health`);
    mainWindow.loadURL(serverUrl);
  } catch (err) {
    console.error("[CAEOS] Server failed to start:", err.message);
    // Show error page
    mainWindow.loadURL(`data:text/html,<html><body style="background:#030508;color:#10b981;font-family:monospace;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="text-align:center"><h1>⚠ Server Failed to Start</h1><p>${err.message}</p></div></body></html>`);
  }

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
    if (DEV_MODE) mainWindow?.webContents.openDevTools({ mode: "detach" });
  });

  mainWindow.on("closed", () => { mainWindow = null; });

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http")) shell.openExternal(url);
    return { action: "deny" };
  });
}

// ── App Menu ───────────────────────────────────────────────────────────────────
function buildMenu() {
  const template = [
    ...(process.platform === "darwin" ? [{
      label: "CAEOS",
      submenu: [
        { label: "About CAEOS", role: "about" },
        { type: "separator" },
        { role: "services" },
        { type: "separator" },
        { role: "hide" },
        { role: "hideOthers" },
        { role: "unhide" },
        { type: "separator" },
        { role: "quit" },
      ]
    }] : []),
    {
      label: "File",
      submenu: [
        { label: "New Project", accelerator: "CmdOrCtrl+N", click: () => mainWindow?.webContents.executeJavaScript("window.dispatchEvent(new KeyboardEvent('keydown', {key:'n',ctrlKey:true}))") },
        { type: "separator" },
        { role: process.platform === "darwin" ? "close" : "quit" }
      ]
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" }, { role: "redo" },
        { type: "separator" },
        { role: "cut" }, { role: "copy" }, { role: "paste" }, { role: "selectAll" }
      ]
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        ...(DEV_MODE ? [{ role: "toggleDevTools" }] : []),
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" }
      ]
    },
    {
      label: "Window",
      submenu: [
        { role: "minimize" },
        { role: "zoom" },
        ...(process.platform === "darwin" ? [{ type: "separator" }, { role: "front" }] : [])
      ]
    },
    {
      label: "Help",
      submenu: [
        { label: "CAEOS Documentation", click: () => shell.openExternal("https://caeos.replit.app") },
        { type: "separator" },
        { label: "Report Issue", click: () => shell.openExternal("https://github.com/caeos/issues") },
        {
          label: "About",
          click: () => {
            require("electron").dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "About CAEOS",
              message: "CAEOS — Constitutional AI Engineering Governance Operating System",
              detail: `Version: 2.0.0\nPlatform: ${process.platform} ${os.arch()}\nNode: ${process.versions.node}\nElectron: ${process.versions.electron}`,
              buttons: ["OK"]
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function getIcon() {
  const iconName = process.platform === "win32" ? "icon.ico" :
                   process.platform === "darwin" ? "icon.icns" : "icon.png";
  const iconPath = path.join(__dirname, "../public", iconName);
  try {
    return nativeImage.createFromPath(iconPath);
  } catch {
    return undefined;
  }
}

// ── App Lifecycle ──────────────────────────────────────────────────────────────
app.setName("CAEOS");
app.whenReady().then(async () => {
  serverProcess = startServer();
  await createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (serverProcess) {
    serverProcess.kill("SIGTERM");
    serverProcess = null;
  }
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
  if (serverProcess) {
    serverProcess.kill("SIGTERM");
  }
});
