---
name: Electron Main Process Bugs
description: Critical bugs in electron/main.cjs and their fixes for CAEOS
---

## Bug 1: Infinite Windows on App Icon Click

**Symptom:** Clicking the app icon opens hundreds/thousands of windows without stopping.

**Root cause:** Missing `app.requestSingleInstanceLock()`. On Windows, each click on the taskbar icon (or rapid double-clicks) spawns a new Electron instance. Without a single-instance lock, every instance creates its own splash + main window.

**Fix:**
```javascript
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) { app.quit(); process.exit(0); }
app.on('second-instance', () => { if (mainWindow) mainWindow.focus(); });
```
Always place BEFORE `app.whenReady()`.

**Why:** Electron does not enforce single-instance by default. The OS may send multiple launch events for one user click.

**How to apply:** Every Electron app on Windows must have this pattern at the top of main process.

---

## Bug 2: waitForServer Exponential Retry (Double-Fire)

**Symptom:** `req.destroy()` in timeout handler triggers the `error` event, spawning 2 attempt() calls instead of 1. After N retries, 2^N concurrent HTTP requests pile up.

**Fix:** Use a `handled` boolean flag per request:
```javascript
var handled = false;
req.on('error', function() { if (handled) return; handled = true; ... });
req.setTimeout(500, function() { if (handled) return; handled = true; req.destroy(); ... });
```

**Why:** Node.js http.ClientRequest fires 'error' when `.destroy()` is called. Without the guard, both timeout AND error handlers run for the same request.

---

## Bug 3: PostgreSQL Pool Hangs Server Startup (Electron/Offline)

**Symptom:** `new Pool({ connectionString: undefined })` falls back to localhost TCP. Connection attempt hangs for 30+ seconds, blocking `app.listen()`, so the Electron app never starts.

**Fix:** Make db conditional on DATABASE_URL:
```typescript
const db = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 5000 })
  : null;
```
Add `dbQuery()` helper that returns `{ rows: [], rowCount: 0 }` when db is null.
In `initializeDatabase()`, add early return when `!db`.

**Why:** Electron bundles run on user machines without PostgreSQL. DATABASE_URL is absent → Pool tries localhost → hangs.
