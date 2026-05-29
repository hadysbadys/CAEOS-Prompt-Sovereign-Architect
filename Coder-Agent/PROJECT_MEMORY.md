# PROJECT_MEMORY.md — `desktop-app/`

> Authoritative architecture reference for the **Open Claude Code** desktop
> app that lives under `desktop-app/`. This is **not** the Codex source
> snapshot in the repo root; it is a separate Electron + React app whose
> only relationship to the snapshot is a shared workspace folder.
>
> Keep this file in sync with any non-trivial change. AGENTS.md mandates
> updates to this document in the **same PR** as the change, not after.

---

## 1 · App identity

- **Stack** Electron 30 main + Vite 5 / React 18 renderer + TypeScript.
- **Runtime** Bun for build/test scripts; Electron's bundled Node + Chromium for the app itself.
- **Layout**
  - `desktop-app/electron/` → main process (Node) source
  - `desktop-app/src/` → renderer (browser) source
  - `desktop-app/dist-electron/` → bundled main + preload
  - `desktop-app/dist/` → bundled renderer
- **Entry points**
  - Main: `desktop-app/electron/main.ts`
  - Preload (contextBridge): `desktop-app/electron/preload.ts`
  - Renderer: `desktop-app/src/main.tsx` → `App.tsx`

## 2 · High-level flow

```
                        renderer (React)                                main (Node)
+---------------+    contextBridge    +----------+   IPC    +--------+   provider client
| Chat / Editor | ─── window.occ.* ──▶| preload  │─────────▶│ main.ts│──────────────────▶ OpenRouter / Ollama / APIFree
| Settings ...  │ ◀── chat:chunk ─────│ surface  │◀─────────│        │   (chat-completions stream + tool-calls)
+---------------+                     +----------+          +--------+
                                                                │
                                                                ▼
                                                            bridge.ts
                                                            (orchestrator)
                                                                │
                                                       ┌────────┼─────────┐
                                                       ▼        ▼         ▼
                                                permissions  tools    streamParser
                                                                                                                                                                                                                                                                                                                                                                                                            
```

The renderer never talks to providers directly. All HTTP, file IO, and
process work happens in main and is gated by `permissions.ts`.

## 3 · Subsystems (renderer)

### 3.1 State (`src/store.ts`)

Tiny pub/sub store (no Zustand) with a single `State` object. Key slices:

- `conversations: Conversation[]` + `activeConversationId` — multi-tab
  chat history. Each conversation has `id`, `title`, `created`, `updated`,
  `messages[]`. **Persisted** to `<userData>/conversations.json` via a
  600 ms debounce (`schedulePersist()` → `window.occ.saveConversations`).
- `permission: PermissionState` + `pendingPermission` — current mode
  (`default | plan | auto | bypass`) + always-allow / always-deny lists,
  plus the in-flight permission request the UI is asking the user about.
- `editorTabs: EditorTab[]` + `activeEditorPath` — multi-file editor with
  `saved`, `buffer`, `dirty`, plus optional `overlay` + `overlayStreaming`
  for live AI edits shown as diffs.
- `agentPhase: AgentPhase` + `agentDetail` — current phase of the agent
  loop (`idle | thinking | selecting_tool | executing | result`).
- Existing slices kept intact: `providers`, `metrics`, `logs`, `envPath`,
  `settings`, `workdir`, `fileTree`, `processLog`, `pendingFiles`,
  `activeWriteFile`, `filesPanelOpen`, `filesTab`, `tools`.

`actions` exposes mutators. Selectors:
- `selectActiveConversation(s)`
- `selectActiveMessages(s)` — main hook used by `Chat.tsx`.

Hooks:
- `useStore(selector)` — `useSyncExternalStore`-based subscription
- `useLogStream()` — live log subscription
- `usePermissionStream()` — live permission request + state subscription

### 3.2 IPC surface (`src/api.ts` + `electron/preload.ts`)

`window.occ.*` is the only renderer→main bridge. Categories:

- **Chat** `sendChat`, `cancelChat`
- **Providers / metrics** `getProvidersStatus`, `getMetrics`,
  `getHistory`, `resetProviders`
- **Settings (.env)** `getSettings`, `saveSettings`, `getEnvPath`,
  `isEnvLoaded`
- **Workdir + FS** `getWorkdir`, `setWorkdir`, `pickWorkdir`, `listFiles`,
  `readFile`, `saveFile`, `saveAll`, `onWorkdirChange`
- **Tools** `listTools`, `executeTool`
- **Permissions** `getPermissionState`, `setPermissionMode`,
  `respondPermission`, `clearPermissionAlways`, `onPermissionRequest`,
  `onPermissionStateChange`
- **Conversations** `loadConversations`, `saveConversations`,
  `upsertConversation`, `removeConversation`, `renameConversation`,
  `setActiveConversation`
- **Logs / misc** `onLog`, `clearLogs`, `openTranslator`, etc.

The on/off pattern: every `on*` method returns an `() => void` unsubscribe
that the renderer **must** call in cleanup to avoid leaking listeners.

### 3.3 UI tiers (top-down)

```
App.tsx
├── Sidebar.tsx                 [chat | editor | providers | logs | settings]
├── PermissionDialog.tsx        (modal, always mounted)
└── main pane
    ├── ConversationTabs.tsx    (only on chat screen — browser-style tabs)
    ├── Chat.tsx                (when screen=chat)
    │     ├── topbar: AgentPhaseIndicator + PermissionModePill + workdir + panel toggle
    │     ├── Bubble x N        (renders MsgPart[] including agent_step / tool_use / tool_result / file)
    │     │     └── ToolCard + AgentStepCard + FileCard
    │     └── input
    ├── Editor.tsx              (when screen=editor — multi-tab, dirty state, diff overlay)
    ├── Providers.tsx
    ├── Logs.tsx
    └── Settings.tsx            (.env editor + Workspace + Permissions sections)
└── FilesPanel.tsx              (right rail — Process / Files / Writing / Preview tabs)
```

### 3.4 Conversation tabs (`ConversationTabs.tsx`)

- Browser-style tab strip across the top of the chat screen.
- Each tab = one `Conversation`.
- Buttons: `+` (new), edit (rename), `×` (close).
- Closing the last tab auto-creates a fresh blank one (UX safety net).
- Persistence: every mutation triggers a debounced save via `store.ts`.

### 3.5 Permission system (renderer half)

Two surfaces:

1. **`PermissionDialog`** — modal that appears when main emits
   `permission:request`. Shows tool name, input JSON, risk tone (red /
   amber / blue / green based on whether the tool is read-only or
   mutating). Four actions: Allow once / Deny once / Always allow / Always
   deny. Always-* answers are persisted in main.
2. **`PermissionModePill`** — topbar pill that lets the user switch
   `default | plan | auto | bypass` without leaving the chat.

Settings.tsx mirrors the same controls and adds an "Always allow / Always
deny" list with click-to-remove chips.

### 3.6 Multi-tab editor (`Editor.tsx`)

- Tab strip with dirty-dot + AI-overlay indicator.
- Body switches between `BufferBody` (raw textarea + highlighted preview
  side-by-side) and `DiffBody` (AI overlay vs saved, with Accept / Reject
  buttons).
- Diff is computed by a tiny line-based heuristic (`buildDiff`) — good
  enough for human review of AI edits, not a true LCS.
- AI streaming wiring (in `Chat.tsx`):
  - `file_writing_chunk` appends to `editorTab.overlay` with
    `overlayStreaming: true` when the file is open in the editor
  - `file_writing_end` finalizes the overlay
  - User picks Accept (`actions.applyOverlay`) or Reject
    (`actions.clearOverlay`)

### 3.7 Agent visibility

- Bridge emits explicit `agent_step` events at four phases:
  `thinking | selecting_tool | executing | result`.
- Renderer has two surfaces:
  - **Topbar** — `AgentPhaseIndicator` (animated icon + phase label).
  - **Inline in bubble** — `AgentStepCard` rendered for each
    `agent_step` part of the assistant message.
- Each tool call also has `tool_call → tool_progress → tool_result`
  events. The bubble's `ToolCard` reflects awaiting-permission /
  running / done / error / denied states with a coloured dot.

## 4 · Subsystems (main / electron)

### 4.1 `electron/main.ts`

Composition root. Wires:
- App lifecycle (`app.on('ready')`, deep-link / single-instance handling)
- BrowserWindow creation + dev URL vs `dist/index.html`
- IPC handlers for every category in §3.2
- Provider config loaders (`config.ts`, `routingEngine.ts`)
- `bridge.ts` instance (the orchestrator)
- Permissions IPC (`registerPermissionIpc`)
- Conversations IPC (`registerConversationsIpc`)
- Tool IPC `tool:execute` → `toolRegistry.execute(name, input)`
- Workdir + FS sandbox helpers from `fsapi.ts` + `workdir.ts`

### 4.2 `electron/bridge.ts`

The agent loop / orchestrator. Responsibilities:
- Calls `routingEngine` to pick a provider for a given capability
- Streams `chat/completions` from OpenRouter (or Ollama / APIFree fallback)
- Parses streaming responses through `streamParser.ts` to detect
  file-writing patterns
- Handles tool calls round-trip:
  1. Emit `tool_call` event
  2. Call `permissions.ts#requestPermission(tool, input, sender)`
  3. If denied, emit `tool_result` with `denied: true`
  4. If allowed, emit `agent_step phase:executing` + `tool_progress` then
     `tool_registry.execute(...)` and emit `tool_result`
  5. Append `tool` role message and continue the loop
- Emits `agent_step` events at boundaries
  (`thinking` before token stream starts, `selecting_tool` when a tool
  call appears, `result` at end-of-turn).

Reads tunables from `req.model / req.temperature / req.max_tokens` —
these come from the renderer settings (`OCC_MODEL`, `OCC_TEMPERATURE`,
`OCC_MAX_TOKENS`).

### 4.3 `electron/permissions.ts`

- File-backed policy at `<userData>/permissions.json`:
  `{ version: 1, mode, alwaysAllow[], alwaysDeny[] }`.
- Modes:
  - `default` — every tool prompts the user.
  - `plan` — read-only tools auto-allowed (`Read | Glob | Grep | WebFetch
    | TaskList | TaskGet`); writes prompt.
  - `auto` — every tool auto-allowed.
  - `bypass` — yolo mode, no checks at all.
- Auto-decision precedence:
  1. Bypass mode → always `allow_once`.
  2. Always-deny list → `deny_once`.
  3. Always-allow list → `allow_once`.
  4. Mode policy (e.g. plan + read-only).
  5. Otherwise emit `permission:request` to renderer and `await`.
- IPC: `permission:get-state`, `permission:set-mode`,
  `permission:respond`, `permission:clear-always`, plus events
  `permission:request` and `permission:state-changed`.

### 4.4 `electron/conversations.ts`

- File-backed store at `<userData>/conversations.json`
  (`{ version: 1, activeId, items[] }`).
- Atomic writes via temp-file + rename to avoid partial corruption.
- IPC: `conversations:load|save|upsert|remove|rename|set-active`.

### 4.5 `electron/tools/`

- `registry.ts` — functional registry with `executeTool / listTools /
  getTool / registerTool` and the `Tool` + `ToolExecuteResult` types.
- `index.ts` — barrel that registers every built-in tool on import and
  exposes a `toolRegistry` facade `{ execute, list, get }` consumed by
  `main.ts`.
- Tools (each implements `Tool`): `Bash`, `FileRead`, `FileEdit`,
  `FileWrite`, `Glob`, `Grep`, `WebFetch`, plus `Task*` family.
- All file-touching tools call `safePath()` to enforce `OCC_WORKDIR`
  sandboxing — path traversal outside the workspace is rejected.

### 4.6 `electron/streamParser.ts`

- Detects file-writing patterns in token streams (e.g. fenced code blocks
  with explicit path headers) and emits `file_writing_*` events on top of
  the regular `token` stream.
- Owns `PROJECT_SYSTEM_PROMPT`.

### 4.7 Settings (.env)

`electron/main.ts` and `Settings.tsx` agree on the editable key list.
Notable additions in this revision:

- `OCC_MODEL` — overrides the provider's default model for the desktop
  chat (empty = use provider default).
- `OCC_TEMPERATURE` — number; passed straight to the chat completions
  request when set.
- `OCC_MAX_TOKENS` — number; caps the assistant's response length.
- `OCC_PERMISSION_MODE` — string mirror of the live permission mode,
  rehydrated on app start.

`saveSettings` writes to `.env` and reloads the routing engine; the
permission mode is also pushed to the live policy when changed.

## 5 · Event protocol (bridge → renderer)

`ChatChunk` shapes (see `src/types.ts`):

| `type`               | meaning                                                     |
| -------------------- | ----------------------------------------------------------- |
| `stream_start`       | model + provider info before any tokens                     |
| `token`              | streaming text token                                        |
| `provider_change`    | mid-turn provider switch                                    |
| `file_writing_start` | streamParser detected a file write opening                  |
| `file_writing_chunk` | partial file content                                        |
| `file_writing_end`   | full final file content + duration + partial flag           |
| `tool_call`          | model wants to call a tool (awaits permission)              |
| `tool_progress`      | permission granted, tool now running                        |
| `tool_result`        | tool finished (or `denied: true`, or `tool_error: string`)  |
| `agent_step`         | phase change (`thinking | selecting_tool | executing | result`) |
| `info`               | loose process-log message                                   |
| `error`              | recoverable error                                           |
| `done`               | turn finished                                               |

## 6 · Run / build / test

- `bun install`
- `bun run dev` — vite + electron, hot-reloads renderer
- `bun run build:electron` — bundles `electron/main.ts` + `electron/preload.ts`
- `bun run build` — full app build (renderer + electron)
- `bun run typecheck` — runs both `tsc --noEmit` (renderer) and
  `tsc --noEmit -p electron/tsconfig.json` (main)
- There is no test runner wired up yet.

## 7 · Known constraints / gotchas

- **The Codex snapshot at the repo root is unrelated** to this app. Don't
  assume shared code.
- Vite serves on `5173` in dev — change in `vite.config.ts` if needed.
- `OCC_WORKDIR` is set by main from the user's selected workspace; tools
  that read or write files reject anything outside this base.
- Permission persistence lives in Electron's `app.getPath('userData')`,
  **not** the workspace; it's per-user, not per-project.
- `conversations.json` is also per-user — switching workspaces does not
  reset chat history.
- The streaming editor diff is a heuristic (line-based equality + nextMatch
  lookup), not a true LCS. Acceptable for review, not for merging.
- The renderer copies the active permission mode into draft `OCC_PERMISSION_MODE`
  whenever the user clicks a mode pill, so the next `Save` persists it to
  `.env`. Conversely, saving `.env` with a new `OCC_PERMISSION_MODE` also
  pushes it to the live policy.

## 8 · Recent significant additions (this revision)

- **Multi-conversation persistence** — `electron/conversations.ts`,
  store rewrite, `ConversationTabs.tsx`.
- **Permission system end-to-end** — `electron/permissions.ts`, mode pill,
  `PermissionDialog.tsx`, Settings.tsx integration.
- **Agent visibility** — `agent_step` event in bridge,
  `AgentPhaseIndicator` + `AgentStepCard`.
- **Multi-tab editor with AI overlay diff** — `src/components/Editor.tsx`,
  editor slice in `store.ts`, FilesPanel→Editor wiring, streaming overlay
  pushed from `Chat.tsx`'s `file_writing_*` handlers.
- **Extended .env keys** — `OCC_MODEL`, `OCC_TEMPERATURE`,
  `OCC_MAX_TOKENS`, `OCC_PERMISSION_MODE` are now first-class settings;
  Settings.tsx renders them as a "Model & Tunables" group with proper
  number inputs.
- **Pre-existing tool typecheck bugs fixed** — `Tool` /
  `ToolExecuteResult` imports added across `electron/tools/*.ts` and
  `toolRegistry` exported as a real `{ execute, list, get }` facade
  instead of a raw `Map`.
