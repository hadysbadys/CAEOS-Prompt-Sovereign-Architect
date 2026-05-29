# 📘 التقرير الشامل والكامل: Open Claude Code - الصلاحيات، الأدوات، والأيجينتات

> **تاريخ التقرير:** 2026-04-26  
> **المسار:** `F:\Projects-app\open-claude-code-main-main\src`  
> **النموذج:** Claude (عبر OpenRouter/Anthropic API)  
> **بيئة التشغيل:** Windows 11 Pro / Bun Runtime

---

## 🔐 أولاً: صلاحيات النموذج (Model Permissions) في هذا المشروع

### 1. نظام أوضاع الصلاحية (Permission Modes)

يتم التحكم في صلاحيات النموذج عبر نظام أوضاع (Modes) محدد مسبقاً. يتم تعريف هذه الأوضاع في:
- **الملف:** `src/utils/permissions/PermissionMode.ts`
- **الأنواع:** `PermissionMode` (معرّفة في `src/types/permissions.ts`)

#### الأوضاع المتاحة:

| الوضع (Mode) | الوصف | الرمز | اللون | السلوك |
|---------------|-------|-------|--------|---------|
| **default** | الوضع الافتراضي | (فارغ) | text | يطلب تأكيد المستخدم لكل عملية خطيرة |
| **plan** | وضع الخطة | ⏸ | planMode | يوقف التنفيذ ويطلب الموافقة على الخطة أولاً |
| **acceptEdits** | قبول التعديلات | ⏵⏵ | autoAccept | يقبل تعديلات الملفات تلقائياً |
| **bypassPermissions** | تجاوز الصلاحيات | ⏵⏵ | error | يتجاوز جميع الصلاحيات (خطير!) |
| **dontAsk** | لا تسأل | ⏵⏵ | error | لا يسأل عن أي إجراء |
| **auto** (ant-only) | الوضع التلقائي | ⏵⏵ | warning | يعتمد على المصنف التلقائي |

#### كيفية التحكم بالأوضاع:
```typescript
// من الملف: src/utils/permissions/PermissionMode.ts
type PermissionMode = 'default' | 'plan' | 'acceptEdits' | 'bypassPermissions' | 'dontAsk' | 'auto'

// التحويل إلى وضع خارجي (External)
function toExternalPermissionMode(mode: PermissionMode): ExternalPermissionMode {
  const config = PERMISSION_MODE_CONFIG[mode]
  return config ? config.external : 'default'
}
```

---

### 2. سياق صلاحيات الأدوات (Tool Permission Context)

يتم تخزين حالة الصلاحيات في كائن `ToolPermissionContext` المُعرّف في `src/Tool.ts`:

```typescript
// من الملف: src/Tool.ts (السطور 123-148)
export type ToolPermissionContext = {
  mode: PermissionMode
  additionalWorkingDirectories: Map<string, AdditionalWorkingDirectory>
  alwaysAllowRules: ToolPermissionRulesBySource  // قواعد السماح الدائم
  alwaysDenyRules: ToolPermissionRulesBySource   // قواعد المنع الدائم
  alwaysAskRules: ToolPermissionRulesBySource    // قواعد السؤال الدائم
  isBypassPermissionsModeAvailable: boolean
  isAutoModeAvailable?: boolean
  strippedDangerousRules?: ToolPermissionRulesBySource
  shouldAvoidPermissionPrompts?: boolean  // للأيجينتات الخلفية
  awaitAutomatedChecksBeforeDialog?: boolean  // للمنسقين (coordinators)
  prePlanMode?: PermissionMode  // استعادة الوضع قبل الدخول لوضع الخطة
}
```

---

### 3. أنواع قرارات الصلاحية (Permission Decisions)

مُعرّفة في `src/types/permissions.ts`:

```typescript
type PermissionResult = 
  | { behavior: 'allow'; updatedInput?: any; rule?: PermissionRule }
  | { behavior: 'deny'; rule?: PermissionRule; message?: string }
  | { behavior: 'ask'; rule?: PermissionRule }
```

**كيفية عمل نظام الصلاحيات:**
1. **التحقق من المدخلات:** `validateInput()` لكل أداة
2. **فحص القواعد:** مطابقة الأنماط (wildcard patterns) مثل `Bash(git *)`
3. **فحص الأدوات المسموحة/الممنوعة:** `alwaysAllowRules` vs `alwaysDenyRules`
4. **تنفيذ الـ hooks:** `PreToolUse` hooks قبل تنفيذ الأداة
5. **طلب موافقة المستخدم:** عبر واجهة المستخدم (REPL) أو آلياً حسب الوضع

---

## 🛠️ ثانياً: الأدوات (Tools) بالكامل - وصف دقيق وشامل

### ملف التسجيل الرئيسي: `src/tools.ts`

تُسجل جميع الأدوات في دالة `getAllBaseTools()` وتُفلتر حسب:
- الـ feature flags (مثل `feature('PROACTIVE')`)
- متغيرات البيئة (مثل `process.env.USER_TYPE`)
- قواعد المنع (deny rules)

---

### 1. أداة BashTool (تنفيذ أوامر Shell)

- **الملف:** `src/tools/BashTool/BashTool.tsx`
- **الاسم:** `bash` (ثابت: `BASH_TOOL_NAME`)
- **الصلاحيات:** تتطلب موافقة المستخدم افتراضياً، يمكن تجاوزها بقواعد مثل `Bash(git *)`
- **الوصف:** تنفيذ أوامر shell في بيئة المشروع
- **المدخلات (Input Schema):**
  - `command`: string — الأمر المراد تنفيذه
  - `timeout?: number` — مهلة التنفيذ (بالملي ثانية)
  - `description?: string` — وصف قصير للأمر
- **السلوك:**
  - يدعم مهام الخلفية (background tasks) بعد 15 ثانية
  - يتعامل مع مخرجات الصور (ImageOutput) ويقوم بتغيير حجمها
  - يتجنب أجهزة النظام الخطرة (مثل `/dev/zero`، `/dev/random`)
  - يدعم أوامر البحث (`grep`، `find`) والقراءة (`cat`، `head`) للعرض المضغوط
- **مثال:**
  ```bash
  # سيتم تنفيذه عبر الأداة:
  command: "ls -la | grep .ts"
  description: "List TypeScript files"
  ```

---

### 2. أداة FileReadTool (قراءة الملفات)

- **الملف:** `src/tools/FileReadTool/FileReadTool.ts`
- **الاسم:** `read` (ثابت: `FILE_READ_TOOL_NAME`)
- **الصلاحيات:** تتطلب صلاحية قراءة الملفات (checkReadPermissionForTool)
- **الوصف:** قراءة محتوى الملفات مع دعم PDF والصور والمفكرات (Notebooks)
- **المدخلات:**
  - `file_path`: string — مسار الملف
  - `offset?: number` — بداية القراءة (سطر)
  - `limit?: number` — عدد الأسطر
  - `pages?: string` — نطاق صفحات PDF (مثل "1-5")
- **السلوك:**
  - يدعم الملفات الثنائية (images) ويرسلها كـ base64
  - يدعم ملفات PDF (يستخرج النص والصفحات)
  - يدعم Jupyter Notebooks (يقرأ الخلايا)
  - يضيف أرقام الأسطر تلقائياً
- **مثال:**
  ```json
  {
    "file_path": "src/main.tsx",
    "offset": 0,
    "limit": 100
  }
  ```

---

### 3. أداة FileEditTool (تعديل الملفات)

- **الملف:** `src/tools/FileEditTool/FileEditTool.ts`
- **الاسم:** `edit` (ثابت: `FILE_EDIT_TOOL_NAME`)
- **الصلاحيات:** تتطلب صلاحية الكتابة (checkWritePermissionForTool) — **أداة مدمرة (Destructive)**
- **الوصف:** تعديل ملفات في مكانها (in-place) باستخدام البحث والاستبدال
- **المدخلات:**
  - `file_path`: string — مسار الملف
  - `old_string`: string — النص القديم (المراد استبداله)
  - `new_string`: string — النص الجديد
  - `replace_all?: boolean` — استبدال جميع التكرارات
- **السلوك:**
  - يتحقق من أن `old_string` فريد في الملف
  - يحفظ تاريخ التعديلات (fileHistory)
  - يولد diff لمخرجات الأداة
  - يدعم `preserveQuoteStyle` للحفاظ على نمط التنصيص
- **مثال:**
  ```json
  {
    "file_path": "src/config.ts",
    "old_string": "port: 3000",
    "new_string": "port: 8080",
    "replace_all": false
  }
  ```

---

### 4. أداة FileWriteTool (كتابة ملفات جديدة)

- **الملف:** `src/tools/FileWriteTool/FileWriteTool.ts`
- **الاسم:** `write`
- **الصلاحيات:** تتطلب صلاحية الكتابة — **أداة مدمرة**
- **الوصف:** إنشاء أو الكتابة فوق ملف بالكامل
- **المدخلات:**
  - `file_path`: string
  - `content`: string — المحتوى الجديد
- **السلوك:**
  - يتحقق من عدم تعديل الملف خارجياً أثناء الكتابة
  - يدعم الكتابة بترميزات مختلفة (UTF-8، إلخ)
  - يسجل عملية الكتابة للتحليلات (analytics)

---

### 5. أداة AgentTool (الأهم: تشغيل الأيجينتات الفرعية)

- **الملف:** `src/tools/AgentTool/AgentTool.tsx`
- **الاسم:** `agent` (ثابت: `AGENT_TOOL_NAME`)
- **الصلاحيات:** تعتمد على `subagent_type` والوضع المحدد (mode)
- **الوصف:** تشغيل وكلاء (Agents) متخصصين فرعيين لأداء مهام محددة
- **المدخلات:**
  - `description`: string — وصف المهمة (3-5 كلمات)
  - `prompt`: string — المهمة المطلوبة للأيجينت
  - `subagent_type?: string` — نوع الأيجينت (مثل `explore`، `plan`، `general-purpose`)
  - `model?: 'sonnet' | 'opus' | 'haiku'` — نموذج محدد
  - `run_in_background?: boolean` — تشغيل في الخلفية
  - `name?: string` — اسم للأيجينت (للتواصل عبر SendMessage)
  - `isolation?: 'worktree' | 'remote'` — عزل (عبر git worktree أو عن بُعد)
  - `cwd?: string` — مجلد العمل
- **السلوك:**
  - يمكنه تشغيل أيجينتات متعددة (multi-agent)
  - يدعم وضع الخلفية (background) مع الإشعارات
  - يدعم العزل عبر `worktree` (نسخة مؤقتة من الريبو)
  - يسجل التقدم (progress) ويرسل أحداث `tool_progress`
- **مثال:**
  ```json
  {
    "description": "Explore auth system",
    "prompt": "Analyze the authentication flow in src/auth/",
    "subagent_type": "explore",
    "model": "sonnet",
    "run_in_background": false
  }
  ```

---

### 6. أداة SkillTool (تنفيذ المهارات/المهام الجاهزة)

- **الملف:** `src/tools/SkillTool/SkillTool.ts`
- **الاسم:** `skill` (ثابت: `SKILL_TOOL_NAME`)
- **الصلاحيات:** تعتمد على الأمر المختار (command)
- **الوصف:** تنفيذ أوامر (slash commands) ومهارات (skills) مسجلة
- **المدخلات:**
  - `skill`: string — اسم المهارة أو الأمر (مثل `/commit`، `/review-pr`)
  - `args?: string` — وسائط إضافية
- **السلوك:**
  - يبحث في الأوامر المحلية، المدمجة (bundled)، ومهارات MCP
  - يدعم الـ frontmatter لتحميل أدوات ومهارات خاصة لكل مهارة
  - ي执行力 hooks الخاصة بالمهارة

---

### 7. أداة WebSearchTool (البحث في الويب)

- **الملف:** `src/tools/WebSearchTool/WebSearchTool.ts`
- **الاسم:** `web_search`
- **الصلاحيات:** عادة ما تكون مسموحة (أداة مفتوحة العالم - open world)
- **الوصف:** البحث في الإنترنت وإرجاع نتائج مع مصادر
- **المدخلات:**
  - `query`: string — استعلام البحث
  - `allowed_domains?: string[]` — السماح فقط بهذه النطاقات
  - `blocked_domains?: string[]` — حظر هذه النطاقات
- **السلوك:**
  - تستخدم Beta API من Anthropic (`BetaWebSearchTool20250305`)
  - تحد بـ 8 عمليات بحث كحد أقصى لكل استدعاء
  - تعيد النتائج مع العناوين والروابط

---

### 8. أداة WebFetchTool (جلب محتوى الويب)

- **الملف:** `src/tools/WebFetchTool/WebFetchTool.ts`
- **الاسم:** `web_fetch`
- **الصلاحيات:** أداة مفتوحة العالم
- **الوصف:** جلب محتوى صفحة ويب ومعالجته عبر نموذج مختصر (summarization)
- **المدخلات:**
  - `url`: string — الرابط
  - `prompt?: string` — تعليمات لمعالجة المحتوى
- **السلوك:**
  - تحول HTML إلى Markdown
  - تستخدم `getSmallFastModel()` لمعالجة المحتوى
  - تدعم التخزين المؤقت (cache) للمحتوى

---

### 9. أداة GlobTool (البحث عن ملفات بأنماط)

- **الملف:** `src/tools/GlobTool/GlobTool.ts`
- **الاسم:** `glob`
- **الصلاحيات:** للقراءة فقط (read-only)
- **الوصف:** البحث عن ملفات باستخدام أنماط glob (مثل `**/*.ts`)
- **المدخلات:**
  - `pattern`: string — النمط (مثل `**/*.tsx`)
  - `path?: string` — مسار البداية
- **السلوك:**
  - يحد بـ `maxResults` (افتراضي 200 نتيجة)
  - يتجاهل المجلدات المخفية وأنماط `.*` إذا لم تُحدد صراحة

---

### 10. أداة GrepTool (البحث داخل الملفات)

- **الملف:** `src/tools/GrepTool/GrepTool.ts`
- **الاسم:** `grep`
- **الصلاحيات:** للقراءة فقط
- **الوصف:** البحث عن نص أو تعبير نمطي (regex) داخل الملفات
- **المدخلات:**
  - `pattern`: string — النمط (regex)
  - `path?: string` — مسار البداية
  - `glob?: string` — فلتر الملفات (مثل `*.ts`)
  - `-i?: boolean` — غير حساس لحالة الأحرف
  - `-C?: number` — سياق (أسطر قبل وبعد)
- **السلوك:**
  - يستخدم `ripgrep` (rg.exe) المدمج في Bun binary
  - يدعم البحث متعدد الأسطر (`multiline: true`)

---

### 11. أداة NotebookEditTool (تعديل مفكرات Jupyter)

- **الملف:** `src/tools/NotebookEditTool/NotebookEditTool.ts`
- **الاسم:** `notebook_edit`
- **الصلاحيات:** أداة مدمرة (تعديل الملفات)
- **الوصف:** إضافة/تعديل/حذف خلايا (cells) في ملفات `.ipynb`
- **المدخلات:**
  - `file_path`: string
  - `cell_id?: string` — معرف الخلية
  - `cell_type?: 'code' | 'markdown'` — نوع الخلية
  - `edit_mode?: 'replace' | 'insert' | 'delete'` — نوع التعديل
  - `new_source`: string — المصدر الجديد
- **السلوك:**
  - يحافظ على المعرفات (`cell_id`) عند الإمكان
  - يدعم إدراج خلايا جديدة في مواقع محددة

---

### 12. أداة TodoWriteTool / TaskCreateTool (إدارة المهام)

- **الملفات:** 
  - `src/tools/TodoWriteTool/TodoWriteTool.ts` (الإصدار القديم)
  - `src/tools/TaskCreateTool/TaskCreateTool.ts` (الإصدار الجديد V2)
- **الأسماء:** `todowrite` / `task_create`
- **الصلاحيات:** لا تتطلب صلاحيات خاصة (أداة داخلية)
- **الوصف:** إدارة قائمة المهام للجلسة
- **المدخلات (TaskCreateTool):**
  - `subject`: string — عنوان المهمة
  - `description`: string — الوصف
  - `activeForm?: string` — شكل المهمة أثناء التقدم (مثل "Running tests")
  - `metadata?: Record<string, unknown>` — بيانات وصفية
- **السلوك:**
  - يتكامل مع نظام المهام (`src/tasks/`)
  - ي执行力 hooks عند الإنشاء (`TaskCreated`)
  - يدعم الربط بين المهام (blockedBy/blocks)

---

### 13. أداة TaskListTool / TaskGetTool / TaskUpdateTool (إدارة المهام)

- **الملفات:**
  - `src/tools/TaskListTool/TaskListTool.ts`
  - `src/tools/TaskGetTool/TaskGetTool.ts`
  - `src/tools/TaskUpdateTool/TaskUpdateTool.ts`
- **الوصف:**
  - `TaskListTool`: عرض جميع المهام
  - `TaskGetTool`: جلب مهمة محددة بـ ID
  - `TaskUpdateTool`: تحديث حالة المهمة (in_progress/completed)

---

### 14. أداة AskUserQuestionTool (طرح أسئلة على المستخدم)

- **الملف:** `src/tools/AskUserQuestionTool/AskUserQuestionTool.ts`
- **الاسم:** `ask_user_question`
- **الصلاحيات:** تتطلب تفاعل المستخدم (requiresUserInteraction)
- **الوصف:** طرح أسئلة متعددة الخيارات على المستخدم وانتظار الإجابة
- **المدخلات:**
  - `questions`: array — الأسئلة (النص، الخيارات، multiSelect)
  - `metadata?: { source: string }` — مصدر السؤال (للتحليلات)
- **السلوك:**
  - يدعم الخيارات المتعددة (multiSelect)
  - يدعم المعاينات (previews) لكل خيار
  - ينتظر إجابة المستخدم قبل المتابعة

---

### 15. أداة EnterPlanModeTool / ExitPlanModeTool (إدارة وضع الخطة)

- **الملفات:**
  - `src/tools/EnterPlanModeTool/EnterPlanModeTool.ts`
  - `src/tools/ExitPlanModeTool/ExitPlanModeTool.ts`
- **الصلاحيات:** تغيير وضع الصلاحية (plan mode)
- **الوصف:**
  - `EnterPlanModeTool`: دخول وضع الخطة (يوقف التنفيذ ويطلب الموافقة)
  - `ExitPlanModeTool`: خروج من وضع الخطة واستئناف التنفيذ
- **السلوك:**
  - يحفظ الوضع السابق في `prePlanMode`
  - ي执行力 hooks عند الدخول والخروج

---

### 16. أداة EnterWorktreeTool / ExitWorktreeTool (إدارة الـ Worktree)

- **الملفات:**
  - `src/tools/EnterWorktreeTool/EnterWorktreeTool.ts`
  - `src/tools/ExitWorktreeTool/ExitWorktreeTool.ts`
- **الوصف:**
  - `EnterWorktreeTool`: إنشاء عمل في git worktree معزول
  - `ExitWorktreeTool`: الخروج من الـ worktree (الإبقاء أو الحذف)
- **المدخلات (Enter):**
  - `name?: string` — اسم الـ worktree
- **السلوك:**
  - يعزل التغييرات عن المجلد الرئيسي
  - يستخدم `git worktree add` داخلياً

---

### 17. أداة ConfigTool (إدارة الإعدادات)

- **الملف:** `src/tools/ConfigTool/ConfigTool.ts`
- **الاسم:** `config`
- **الصلاحيات:** تتطلب صلاحية تعديل الإعدادات
- **الوصف:** قراءة/تعديل إعدادات المشروع (مثل API keys، نموذج، بيئة العمل)
- **المدخلات:**
  - `action`: 'get' | 'set' | 'reset'
  - `key?: string` — مفتاح الإعداد
  - `value?: any` — القيمة الجديدة
- **السلوك:**
  - يحدث `appState.settings`
  - ي执行力 hooks عند التغيير

---

### 18. أداة LSPTool (دعم Language Server Protocol)

- **الملف:** `src/tools/LSPTool/LSPTool.ts`
- **الاسم:** `lsp`
- **الصلاحيات:** للقراءة فقط (عادة)
- **الوصف:** تنفيذ أوامر LSP (مثل الانتقال إلى التعريف، العثور على المراجع)
- **المدخلات:**
  - `command`: string — أمر LSP
  - `file_path`: string
  - `line`: number
  - `column`: number
- **السلوك:**
  - يتصل بـ `getLspServerManager()` لإدارة خوادم LSP

---

### 19. أداة ListMcpResourcesTool / ReadMcpResourceTool (MCP Resources)

- **الملفات:**
  - `src/tools/ListMcpResourcesTool/ListMcpResourcesTool.ts`
  - `src/tools/ReadMcpResourceTool/ReadMcpResourceTool.ts`
- **الوصف:**
  - `ListMcpResourcesTool`: عرض موارد خوادم MCP المتصلة
  - `ReadMcpResourceTool`: قراءة محتوى مورد محدد من MCP

---

### 20. أداة ToolSearchTool (البحث عن أدوات)

- **الملف:** `src/tools/ToolSearchTool/ToolSearchTool.ts`
- **الاسم:** `tool_search`
- **الوصف:** البحث عن أدوات عبر كلمات مفتاحية (يستخدم قبل استدعاء أدوات مؤجلة - deferred)
- **المدخلات:**
  - `query`: string — كلمة البحث
- **السلوك:**
  - يبحث في `searchHint` لكل أداة
  - يرجع الأدوات المطابقة لتفعيلها في الجلسة

---

### 21. أداة WebBrowserTool (تصفح الويب - ميزة تجريبية)

- **الملف:** `src/tools/WebBrowserTool/WebBrowserTool.ts`
- **الوصف:** تصفح تفاعلي للويب (مثل自动化 الاختبار)
- **الصلاحيات:** مفتوحة العالم
- **الحالة:** `feature('WEB_BROWSER_TOOL')` — مفعلة فقط عبر feature flag

---

### 22. أداة SleepTool (الانتظار - للأيجينتات الاستباقية)

- **الملف:** `src/tools/SleepTool/SleepTool.ts`
- **الوصف:** انتظار لفترة محددة (بالثواني) قبل المتابعة
- **المدخلات:**
  - `seconds`: number
- **الحالة:** `feature('PROACTIVE') || feature('KAIROS')`

---

### 23. أداة WorkflowTool (تنفيذ سكربتات العمل)

- **الملف:** `src/tools/WorkflowTool/WorkflowTool.ts`
- **الوصف:** تنفيذ سكربتات عمل (workflows) مسجلة مسبقاً
- **الحالة:** `feature('WORKFLOW_SCRIPTS')`
- **السلوك:**
  - يهيئ workflow مدمج عبر `initBundledWorkflows()`
  - ي执行力 workflow بالاسم والمدخلات

---

### 24. أداة TerminalCaptureTool (التقاط الطرفية - ميزة تجريبية)

- **الملف:** `src/tools/TerminalCaptureTool/TerminalCaptureTool.ts`
- **الوصف:** التقاط مخرجات الطرفية وعرضها في واجهة المستخدم
- **الحالة:** `feature('TERMINAL_PANEL')`

---

### 25. أداة PowerShellTool (أوامر PowerShell - Windows)

- **الملف:** `src/tools/PowerShellTool/PowerShellTool.ts`
- **الوصف:** تنفيذ أوامر PowerShell (بديل لـ Bash على Windows)
- **الصلاحيات:** مثل BashTool
- **الحالة:** تُفعل عبر `isPowerShellToolEnabled()`

---

### 26. أداة SendMessageTool (إرسال رسائل للأيجينتات)

- **الملف:** `src/tools/SendMessageTool/SendMessageTool.ts`
- **الوصف:** إرسال رسالة لأيجينت فرعي يعمل حالياً (عبر الاسم)
- **المدخلات:**
  - `to`: string — اسم الأيجينت الهدف
  - `message`: string — الرسالة
- **السلوك:**
  - يستخدم لتنسيق العمل بين الأيجينتات المتعددة

---

### 27. أداة TeamCreateTool / TeamDeleteTool (إدارة فرق الأيجينتات)

- **الملفات:**
  - `src/tools/TeamCreateTool/TeamCreateTool.ts`
  - `src/tools/TeamDeleteTool/TeamDeleteTool.ts`
- **الوصف:**
  - `TeamCreateTool`: إنشاء فريق من الأيجينتات (swarm)
  - `TeamDeleteTool`: حذف الفريق
- **الحالة:** `isAgentSwarmsEnabled()`

---

### 28. أداة MonitorTool (المراقبة)

- **الملف:** `src/tools/MonitorTool/MonitorTool.ts`
- **الوصف:** مراقبة أحداث النظام أو المهام
- **الحالة:** `feature('MONITOR_TOOL')`

---

### 29. أداة PushNotificationTool (الإشعارات الدفع)

- **الملف:** `src/tools/PushNotificationTool/PushNotificationTool.ts`
- **الوصف:** إرسال إشعارات دفع (عبر KAIROS)
- **الحالة:** `feature('KAIROS') || feature('KAIROS_PUSH_NOTIFICATION')`

---

### 30. أداة SendUserFileTool (إرسال ملفات للمستخدم)

- **الملف:** `src/tools/SendUserFileTool/SendUserFileTool.ts`
- **الوصف:** إرسال ملف للمستخدم عبر نظام KAIROS
- **الحالة:** `feature('KAIROS')`

---

### 31. أداة TaskStopTool (إيقاف المهام)

- **الملف:** `src/tools/TaskStopTool/TaskStopTool.ts`
- **الوصف:** إيقاف مهمة خلفية (background task) قيد التشغيل
- **المدخلات:**
  - `task_id`: string
  - `block?: boolean` — الانتظار حتى التوقف

---

### 32. أداة BriefTool (ملخص الجلسة)

- **الملف:** `src/tools/BriefTool/BriefTool.ts`
- **الوصف:** إنشاء ملخص موجز للجلسة الحالية
- **الحالة:** دائماً مفعلة

---

### 33. أداة VerifyPlanExecutionTool (التحقق من تنفيذ الخطة)

- **الملف:** `src/tools/VerifyPlanExecutionTool/VerifyPlanExecutionTool.ts`
- **الوصف:** التحقق من أن الخطة نُفذت بشكل صحيح
- **الحالة:** `process.env.CLAUDE_CODE_VERIFY_PLAN === 'true'`

---

### 34. أداة SnipTool (اقتطاع الجلسة)

- **الملف:** `src/tools/SnipTool/SnipTool.ts`
- **الوصف:** اقتطاع تاريخ الجلسة (للتخزين المؤقت)
- **الحالة:** `feature('HISTORY_SNIP')`

---

### 35. أداة SubscribePRTool (الاشتراك في PRs)

- **الملف:** `src/tools/SubscribePRTool/SubscribePRTool.ts`
- **الوصف:** الاشتراك في طلبات السحب (Pull Requests) عبر GitHub webhooks
- **الحالة:** `feature('KAIROS_GITHUB_WEBHOOKS')`

---

### 36. أداة RemoteTriggerTool (التشغيل عن بُعد)

- **الملف:** `src/tools/RemoteTriggerTool/RemoteTriggerTool.ts`
- **الوصف:** تشغيل أداة عن بُعد عبر نظام CCR
- **الحالة:** `feature('AGENT_TRIGGERS_REMOTE')`

---

### 37. أداة ScheduleCronTool / CronCreateTool / CronDeleteTool / CronListTool (المهام المجدولة)

- **الملفات:**
  - `src/tools/ScheduleCronTool/CronCreateTool.ts`
  - `src/tools/ScheduleCronTool/CronDeleteTool.ts`
  - `src/tools/ScheduleCronTool/CronListTool.ts`
- **الوصف:** إنشاء/حذف/عرض مهام مجدولة (cron jobs)
- **الحالة:** `feature('AGENT_TRIGGERS')`

---

### 38. أداة TungstenTool (أداة خاصة - ant only)

- **الملف:** `src/tools/TungstenTool/TungstenTool.ts`
- **الوصف:** أداة داخلية لنظام Tungsten (خاص بـ ant user type)
- **الحالة:** `process.env.USER_TYPE === 'ant'`

---

### 39. أداة REPLTool (بيئة البرمجة التفاعلية)

- **الملف:** `src/tools/REPLTool/REPLTool.ts`
- **الوصف:** تشغيل أوامر في بيئة تفاعلية (VM) تدعم Bash/Read/Edit وغيرها
- **الحالة:** `isReplModeEnabled() && REPLTool`
- **السلوك:**
  - يخفي الأدوات الأولية (Bash، Read، Edit) عند تفعيله
  - يوفر بيئة آمنة لتنفيذ الأوامر

---

### 40. أداة OverflowTestTool (للاختبار)

- **الملف:** `src/tools/OverflowTestTool/OverflowTestTool.ts`
- **الوصف:** أداة للتحقق من تجاوز حدود النص (overflow)
- **الحالة:** `feature('OVERFLOW_TEST_TOOL')` — للاختبار فقط

---

### 41. أداة CtxInspectTool (فحص السياق)

- **الملف:** `src/tools/CtxInspectTool/CtxInspectTool.ts`
- **الوصف:** فحص تقلص السياق (context collapse)
- **الحالة:** `feature('CONTEXT_COLLAPSE')`

---

### 42. أداة ListPeersTool (عرض الأقران)

- **الملف:** `src/tools/ListPeersTool/ListPeersTool.ts`
- **الوصف:** عرض الأقران (peers) المتصلين عبر UDS inbox
- **الحالة:** `feature('UDS_INBOX')`

---

## 🤖 ثالثاً: كيفية بناء الأيجينتات (Agents) - الأنواع والأمثلة

### 1. هيكل تعريف الأيجينت (AgentDefinition)

مُعرّف في `src/tools/AgentTool/loadAgentsDir.ts` (السطور 106-133):

```typescript
type BaseAgentDefinition = {
  agentType: string              // نوع الأيجينت (مثل "explore"، "plan")
  whenToUse: string              // متى يُستخدم هذا الأيجينت
  tools?: string[]               // الأدوات المسموحة (مثل ["Bash", "Read"])
  disallowedTools?: string[]      // الأدوات الممنوعة
  skills?: string[]              // المهارات المحملة مسبقاً
  mcpServers?: AgentMcpServerSpec[]  // خوادم MCP الخاصة
  hooks?: HooksSettings           // الـ hooks الخاصة بالجلسة
  color?: AgentColorName         // اللون في واجهة المستخدم
  model?: string                 // النموذج (أو "inherit")
  effort?: EffortValue           // مستوى الجهد (low/medium/high)
  permissionMode?: PermissionMode // وضع الصلاحية
  maxTurns?: number              // أقصى عدد لولبات المحادثة
  memory?: 'user' | 'project' | 'local'  // نطاق الذاكرة
  background?: boolean           // تشغيل كمهمة خلفية دائماً
  isolation?: 'worktree' | 'remote'  // العزل
  initialPrompt?: string         // مُلحق بأول رسالة مستخدم
  omitClaudeMd?: boolean         // حذف CLAUDE.md من السياق
}
```

---

### 2. الأيجينتات المدمجة (Built-In Agents)

مُعرّفة في `src/tools/AgentTool/builtInAgents.ts` وتُحمل عبر `getBuiltInAgents()`:

#### أ. General Purpose Agent (الأيجينت العام)

```typescript
// من الملف: src/tools/AgentTool/built-in/generalPurposeAgent.ts
GENERAL_PURPOSE_AGENT = {
  agentType: 'general-purpose',
  source: 'built-in',
  whenToUse: 'General tasks that require multiple capabilities',
  // لا يحدد أدوات → يرث كافة الأدوات المتاحة
  // يستخدم getSystemPrompt() الخاص به
}
```

#### ب. Explore Agent (أيجينت الاستكشاف)

```typescript
// من الملف: src/tools/AgentTool/built-in/exploreAgent.ts
EXPLORE_AGENT = {
  agentType: 'explore',
  source: 'built-in',
  whenToUse: 'When you need to explore a codebase or understand structure',
  // أدوات محدودة (للقراءة فقط عادة)
  omitClaudeMd: true,  // يحذف CLAUDE.md لتوفير التوكنات
}
```

#### ج. Plan Agent (أيجينت التخطيط)

```typescript
// من الملف: src/tools/AgentTool/built-in/planAgent.ts
PLAN_AGENT = {
  agentType: 'plan',
  source: 'built-in',
  whenToUse: 'When you need to create a detailed plan before implementation',
  permissionMode: 'plan',  // يدخل وضع الخطة تلقائياً
}
```

#### د. Verification Agent (أيجينت التحقق)

```typescript
// من الملف: src/tools/AgentTool/built-in/verificationAgent.ts
VERIFICATION_AGENT = {
  agentType: 'verify',
  source: 'built-in',
  whenToUse: 'When you need to verify that a plan was executed correctly',
  // يُستدعى تلقائياً عند إغلاق قائمة المهام (3+ عناصر)
}
```

#### هـ. Claude Code Guide Agent (دليل Claude Code)

```typescript
// من الملف: src/tools/AgentTool/built-in/claudeCodeGuideAgent.ts
CLAUDE_CODE_GUIDE_AGENT = {
  agentType: 'claude-code-guide',
  source: 'built-in',
  whenToUse: 'When you need help with Claude Code itself (usage, features, etc.)',
}
```

#### و. Statusline Setup Agent

```typescript
STATUSLINE_SETUP_AGENT = {
  agentType: 'statusline-setup',
  source: 'built-in',
  whenToUse: 'Setting up the statusline feature',
}
```

---

### 3. الأيجينتات المخصصة (Custom Agents)

يمكنك إنشاء أيجينتات مخصصة عبر ملفات Markdown في المسارات التالية:
- `~/.claude/agents/` (مستخدم)
- `.claude/agents/` (مشروع)
- `managedSettings.agents` (سياسة المنظمة)

**مثال لملف أيجينت مخصص (`my-agent.md`):**

```markdown
---
description: My custom agent for API testing
tools: ["Bash", "Read", "WebFetch"]
disallowedTools: ["Write", "Edit"]
model: sonnet
effort: high
permissionMode: default
maxTurns: 10
memory: project
isolation: worktree
---

You are a specialized API testing agent. Your job is to:
1. Find API endpoints in the codebase
2. Write test cases for each endpoint
3. Run the tests and report results
```

يتم تحميلها عبر `loadAgentsDir()` التي تقرأ ملفات `.md` وتحلل الـ frontmatter.

---

### 4. سكربتات الأيجينتات (Agent Scripts)

لا يوجد "سكربتات" بالمعنى التقليدي، بل **أوامر (prompts)** تُمرر عبر `AgentTool`. الأيجينتات تعمل كالتالي:

```
1. الأيجينت الأب (Parent Agent) يستدعي AgentTool
2. يحدد `subagent_type` و `prompt`
3. يتم تشغيل `runAgent()` (من runAgent.ts)
4. يتم تجهيز السياق (MCP servers، أدوات، مهارات)
5. يتم استدعاء `query()` (من query.ts) للبدء في المحادثة
6. الأيجينت الفرعي ينفذ ويعيد النتيجة للأب
```

**مثال لسكربت (كأمر):**

```typescript
// استدعاء أيجينت فرعي عبر AgentTool
const result = await AgentTool.call({
  description: "Analyze auth flow",
  prompt: `Analyze the authentication system in ${getCwd()}/src/auth.
            Find all login endpoints, middleware, and session management.
            Report security issues if any.`,
  subagent_type: "explore",
  model: "sonnet",
  run_in_background: false
}, context, canUseTool, parentMessage)
```

---

### 5. كيفية التحكم بالأيجينتات بالكامل

#### أ. عبر `subagent_type`:
```typescript
// تحديد نوع الأيجينت
subagent_type: "explore" | "plan" | "general-purpose" | "verify" | "claude-code-guide" | "statusline-setup" | <custom-type>
```

#### ب. عبر `model`:
```typescript
// تحديد النموذج
model: "sonnet" | "opus" | "haiku" | "inherit" (يرث من الأب)
```

#### ج. عبر `permissionMode` في تعريف الأيجينت:
```typescript
// في ملف الأيجينت أو عبر مدخلات AgentTool
permissionMode: "default" | "plan" | "acceptEdits" | "bypassPermissions"
```

#### د. عبر `tools` / `disallowedTools`:
```typescript
// تقييد الأدوات المتاحة للأيجينت
tools: ["Bash", "Read", "Glob", "Grep"],  // فقط هذه
disallowedTools: ["Write", "Edit", "Agent"],  // يمنع هذه حتى لو كانت في الأصل
```

#### هـ. عبر `isolation`:
```typescript
// عزل الأيجينت
isolation: "worktree"  // يعمل في نسخة منفصلة من الريبو (git worktree)
isolation: "remote"    // يعمل عن بُعد (ant-only)
```

#### و. عبر `background`:
```typescript
// تشغيل الأيجينت في الخلفية
run_in_background: true  // سيعود فوراً مع agentId ومسار المخرجات
```

#### ز. عبر `maxTurns`:
```typescript
// تحديد أقصى عدد لولبات (turns)
maxTurns: 5  // يتوقف بعد 5 لولبات حتى لو لم ينه المهمة
```

#### ح. عبر `memory`:
```typescript
// نطاق الذاكرة
memory: "user"    // ذاكرة المستخدم العامة
memory: "project" // ذاكرة المشروع (CLAUDE.md)
memory: "local"   // ذاكرة محلية للأيجينت
```

#### ط. عبر `hooks`:
```typescript
// إضافة hooks خاصة بالأيجينت
hooks: {
  PreToolUse: [{ matcher: "Bash", hooks: [...] }],
  PostToolUse: [...]
}
```

#### ي. عبر `mcpServers`:
```typescript
// إضافة خوادم MCP خاصة بالأيجينت
mcpServers: [
  "slack",  // مرجع باسم الخادم
  { myServer: { command: "npx", args: ["-y", "@modelcontextprotocol/server-filesystem"] } }
]
```

---

## 🎛️ رابعاً: كيفية التحكم بهم بالكامل (الصلاحيات + الأدوات + الأيجينتات)

### 1. التحكم عبر متغيرات البيئة (.env):

```bash
# تحديد نوع المستخدم (يؤثر على الأدوات المتاحة)
USER_TYPE=ant

# تعطيل مهام الخلفية
CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=true

# تفعيل وضع البساطة (أدوات محدودة)
CLAUDE_CODE_SIMPLE=true

# تعطيل الأيجينتات المدمجة (لـ SDK)
CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS=true

# تفعيل التحقق من تنفيذ الخطة
CLAUDE_CODE_VERIFY_PLAN=true

# وضع REPL
CLAUDE_CODE_REPL=true
```

### 2. التحكم عبر سطر الأوامر (CLI flags):

```bash
# تحديد الأدوات المسموحة
bun run dev --tools "Bash,Read,Edit,Glob,Grep"

# وضع الخطة
bun run dev --plan

# تجاوز الصلاحيات
bun run dev --dangerously-skip-permissions

# تحديد نموذج الأيجينت
bun run dev --model sonnet

# وضع العمل المتعدد (coordinator mode)
CLAUDE_CODE_COORDINATOR_MODE=true bun run dev
```

### 3. التحكم عبر إعدادات المشروع (settings.json):

```json
{
  "permissions": {
    "mode": "default",
    "alwaysAllow": ["Bash(git *)", "Read"],
    "alwaysDeny": ["Write", "Edit"],
    "alwaysAsk": ["Bash(npm *)"]
  },
  "agents": {
    "my-custom-agent": {
      "description": "My agent",
      "tools": ["Bash", "Read"],
      "model": "sonnet"
    }
  },
  "tools": {
    "defer": ["WebSearch", "WebFetch"]
  }
}
```

### 4. التحكم عبر الـ Feature Flags (للمطورين):

في الكود، استخدم `feature('FEATURE_NAME')` لتفعيل/تعطيل ميزات:
- `COORDINATOR_MODE` — وضع المنسق (multi-agent)
- `AGENT_TRIGGERS` — المهام المجدولة
- `VERIFICATION_AGENT` — أيجينت التحقق
- `WEB_BROWSER_TOOL` — أداة التصفح
- `WORKFLOW_SCRIPTS` — سكربتات العمل
- `TERMINAL_PANEL` — لوحة الطرفية

---

## 📊 خامساً: ملخص الأدوات حسب الصلاحيات

| الفئة | الأدوات | الصلاحية المطلوبة |
|-------|---------|-------------------|
| **الصدفة والملفات** | BashTool، PowerShellTool | `default` (تطلب موافقة) أو `bypassPermissions` |
| **القراءة** | FileReadTool، GlobTool، GrepTool | `default` أو `acceptEdits` |
| **التعديل** | FileEditTool، FileWriteTool، NotebookEditTool | `acceptEdits` أو `bypassPermissions` (مدمرة) |
| **الأيجينتات** | AgentTool | حسب `subagent_type` و `permissionMode` |
| **الويب** | WebSearchTool، WebFetchTool، WebBrowserTool | مفتوحة العالم (open world) |
| **المهام** | TodoWriteTool، TaskCreateTool، TaskUpdateTool | داخلية (لا تطلب موافقة) |
| **MCP** | MCPTool، ListMcpResourcesTool، ReadMcpResourceTool | حسب تعريف خادم MCP |
| **الإعدادات** | ConfigTool، EnterPlanModeTool، ExitPlanModeTool | تتطلب صلاحيات خاصة |
| **العمل** | WorkflowTool، SleepTool، ScheduleCronTool | حسب الـ feature flags |

---

## 🧩 سادساً: بنية تشغيل الأيجينتات (Agent Execution Flow)

```
┌─────────────────────────────────────────────────────┐
│                  QueryEngine.ts                      │
│  (يدير جلسة المحادثة والرسائل والأدوات)              │
└───────────────────┬─────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────┐
│                   query.ts                          │
│  (ينفذ استعلام النموذج ويستلم الرد)                  │
└───────────────────┬─────────────────────────────────┘
                    │
                    ▼ (عند استدعاء AgentTool)
┌─────────────────────────────────────────────────────┐
│              AgentTool.runAgent.ts                   │
│  1. تحميل تعريف الأيجينت (built-in أو custom)       │
│  2. تجهيز الأدوات (assembleToolPool)                │
│  3. تجهيز خوادم MCP (initializeAgentMcpServers)     │
│  4. تجهيز السياق (createSubagentContext)             │
│  5. تشغيل `query()` الخاص بالأيجينت الفرعي          │
└───────────────────┬─────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────┐
│           الأيجينت الفرعي (Subagent)                 │
│  - ينفذ المهام في عزلة (worktree أو remote)         │
│  - يستخدم أدواته المحددة                           │
│  - يرسل progress events (tool_progress)             │
│  - يعيد النتيجة للأب                                │
└─────────────────────────────────────────────────────┘
```

---

## 🛡️ سابعاً: نظام الصلاحيات المفصل (Permission System Deep Dive)

### خطوات اتخاذ قرار الصلاحية (من `src/utils/permissions/permissions.ts`):

1. **مرحلة التحقق من المدخلات:**
   ```typescript
   tool.validateInput(input, context) // يتحقق من صحة المعطيات
   ```

2. **مرحلة فحص القواعد المطلقة (Deny Rules):**
   ```typescript
   // إذا وجد قاعدة منع بدون محتوى → الأداة محظورة تماماً
   const denyRule = getDenyRuleForTool(permissionContext, tool)
   if (denyRule && !denyRule.ruleContent) return { behavior: 'deny' }
   ```

3. **مرحلة فحص القواعد المسموحة (Allow Rules):**
   ```typescript
   // إذا وجد قاعدة سماح تطابق المدخل → السماح فوراً
   const allowRule = matchingRuleForInput(permissionContext.alwaysAllowRules, tool, input)
   if (allowRule) return { behavior: 'allow', rule: allowRule }
   ```

4. **مرحلة فحص القواعد الاستفهامية (Ask Rules):**
   ```typescript
   // إذا وجد قاعدة استفهام → اسأل المستخدم
   const askRule = matchingRuleForInput(permissionContext.alwaysAskRules, tool, input)
   if (askRule) return { behavior: 'ask', rule: askRule }
   ```

5. **مرحلة التحقق الخاص بالأداة:**
   ```typescript
   tool.checkPermissions(input, context) // منطق خاص (مثل checkReadPermissionForTool)
   ```

6. **مرحلة تنفيذ Hooks:**
   ```typescript
   // PreToolUse hooks قد تسمح أو تمنع أو تعدل المدخل
   executePreToolUseHooks(toolName, input) 
   ```

7. **مرحلة قرار المستخدم (إذا وصلنا لهنا):**
   - في وضع `default`: عرض حوار للمستخدم (Allow/Deny/Always Allow)
   - في وضع `plan`: إيقاف التنفيذ وعرض الخطة
   - في وضع `acceptEdits`: السماح بتعديلات الملفات
   - في وضع `bypassPermissions`: السماح بكل شيء

---

## 📝 ثامناً: أمثلة عملية لبناء وتشغيل الأيجينتات

### المثال 1: أيجينت استكشاف بسيط
```typescript
// استدعاء من الأيجينت الأب (عبر AgentTool)
await AgentTool.call({
  description: "Explore project structure",
  prompt: "Explore the src/ directory and create a summary of the codebase architecture",
  subagent_type: "explore",
  model: "haiku"  // أسرع نموذج للاستكشاف
}, context, canUseTool, parentMessage)

// النتيجة ستحتوي على:
// - status: "completed"
// - prompt: "The codebase is structured as follows..."
```

### المثال 2: أيجينت تخطيط مع وضع الخطة
```typescript
await AgentTool.call({
  description: "Plan auth refactor",
  prompt: `Create a detailed plan to refactor the authentication system.
            Requirements:
            1. Use JWT tokens
            2. Add refresh token rotation
            3. Implement session management`,
  subagent_type: "plan",
  // سيستخدم plan mode تلقائياً (محدد في تعريف PLAN_AGENT)
}, context, canUseTool, parentMessage)
```

### المثال 3: أيجينت خلفي (Background Agent)
```typescript
await AgentTool.call({
  description: "Run test suite",
  prompt: "Run all tests in the project and report results",
  subagent_type: "general-purpose",
  run_in_background: true,
  model: "sonnet"
}, context, canUseTool, parentMessage)

// النتيجة ستحتوي على:
// - status: "async_launched"
// - agentId: "agent_12345"
// - outputFile: "/path/to/output.json"
// - يمكنك استخدام TaskOutputTool للتحقق من التقدم
```

### المثال 4: أيجينت معزول (Isolated Agent)
```typescript
await AgentTool.call({
  description: "Experiment with new feature",
  prompt: "Try implementing a new caching layer in src/cache/",
  subagent_type: "general-purpose",
  isolation: "worktree",  // سيعمل في git worktree منفصل
  // التغييرات لن تؤثر على المجلد الرئيسي
}, context, canUseTool, parentMessage)
```

### المثال 5: سكربت عمل (Workflow)
```typescript
// أولاً: تسجيل workflow (في src/tools/WorkflowTool/bundled/)
// ثانياً: استدعاؤه عبر WorkflowTool
await WorkflowTool.call({
  workflow: "lint-and-test",
  args: { fix: true }
}, context, canUseTool, parentMessage)

// أو عبر AgentTool مع مهارة (skill) تحتوي على workflow
await SkillTool.call({
  skill: "verify",
  args: "--fix"
}, context, canUseTool, parentMessage)
```

---

## 🔚 تاسعاً: استنتاجات وتوصيات

### 1. الصلاحيات (Permissions):
- النظام **مرن جداً** ويسمح بالتحكم الدقيق عبر القواعد (rules) والأوضاع (modes)
- الوضع الافتراضي (`default`) هو الأكثر أماناً
- أوضاع مثل `bypassPermissions` **خطيرة** ويجب استخدامها بحذر
- الأيجينتات الفرعية ترث صلاحيات الأب إلا إذا حددت `permissionMode` خاص بها

### 2. الأدوات (Tools):
- النظام يحتوي على **أكثر من 40 أداة** مختلفة
- كل أداة مُعرّفة بـ Zod schema (للمدخلات) و `buildTool()` wrapper
- الأدوات يمكن تأجيلها (deferred) عبر `shouldDefer: true` لتقليل استخدام التوكنات
- أدوات MCP تُدمج بسلاسة عبر `assembleToolPool()`

### 3. الأيجينتات (Agents):
- النظام يدعم **multi-agent architecture** بالكامل
- الأيجينتات المدمجة تغطي معظم الحالات الشائعة (استكشاف، تخطيط، تحقق)
- يمكن بناء أيجينتات مخصصة عبر ملفات Markdown بسيطة
- العزل (`isolation`) يحمي المجلد الرئيسي من التغييرات غير المرغوبة

### 4. التحكم الكامل:
- **متغيرات البيئة** للتحكم العام
- **إعدادات المشروع** للتحكم الخاص بالمشروع
- **سطر الأوامر** للتحكم المؤقت
- **الكود** (feature flags) للتحكم في الميزات التجريبية

---

## 📦 الملفات المرجعية الأساسية (للمزيد من التفاصيل)

1. `src/Tool.ts` — تعريف نوع الأداة (Tool) وسياق الصلاحيات
2. `src/tools.ts` — سجل كافة الأدوات (getAllBaseTools)
3. `src/tools/AgentTool/AgentTool.tsx` — الأداة الأهم للأيجينتات
4. `src/tools/AgentTool/loadAgentsDir.ts` — تحميل وتعريف الأيجينتات
5. `src/tools/AgentTool/builtInAgents.ts` — الأيجينتات المدمجة
6. `src/tools/AgentTool/runAgent.ts` — تنفيذ الأيجينتات
7. `src/QueryEngine.ts` — محرك المحادثة والجلسات
8. `src/query.ts` — مسار تنفيذ الاستعلام
9. `src/utils/permissions/PermissionMode.ts` — أوضاع الصلاحية
10. `src/utils/permissions/permissions.ts` — منطق الصلاحيات

---

**نهاية التقرير الشامل** 🎉
