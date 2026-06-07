# 🛠️ CAEOS — خطة التطوير v7.0
## المسار: 93/100 → 100/100 في 8 أسابيع

---

## 📌 المبدأ التوجيهي

CAEOS v2.2 وصل لنضج الأدوات. الـ 7 نقاط المتبقية تتطلب:
1. **تحول اجتماعي** (Collaboration + Authentication)
2. **تحول تقني** (WebContainer + GitHub Integration)
3. **تميّز تسويقي** (Podcast + Certificate)

---

## 🗓️ Phase 28 — AI Podcast Generator (93→94.5)
**المدة:** 3 أيام | **الأثر:** تميّز عالمي فريد

### المهام:
```
server.ts:
- POST /api/ai/podcast-script
  • يأخذ: constitution + blueprint + projectName + locale
  • يولّد: script نصي مقسّم لـ "مضيف" و"ضيف"
  • طول: 800-1200 كلمة (5-8 دقائق صوت)
  • TTS cascade لكل "chunk" من الـ script

- POST /api/ai/podcast-audio
  • يدمج الـ chunks في تسلسل صوتي
  • يُعيد URL للملف الصوتي

src/components/PodcastPlayer.tsx (جديد):
- Player control (play/pause/seek)
- Waveform visualization (canvas)
- Download MP3 button
- Share link
- Loading progress (chunk by chunk)

App.tsx:
- زر "🎙 اسمع المشروع" في قسم Final Report
- Modal يفتح PodcastPlayer
```

### API Response:
```typescript
interface PodcastScript {
  title: string;
  duration_estimate: number; // seconds
  chunks: Array<{
    speaker: "host" | "expert";
    text: string;
    voice_id: string; // ElevenLabs voice
    audioUrl?: string;
  }>;
}
```

---

## 🗓️ Phase 29 — Authentication System (94.5→96)
**المدة:** 5 أيام | **الأثر:** ضروري للـ SaaS

### المهام:
```
npm install @clerk/clerk-react clerk

server.ts:
- GET /api/me → معلومات المستخدم الحالي
- POST /api/projects يحتاج user_id
- جداول DB: users table
- Rate limiting per user_id
- Middleware: verifyClerkSession

src/components/AuthWrapper.tsx (جديد):
- SignIn / SignUp pages (Clerk prebuilt)
- Protected routes
- User profile header

App.tsx:
- ClerkProvider wrapper
- useUser() hook
- Conditional rendering بناءً على auth
- Projects مرتبطة بالـ user

DB Schema:
ALTER TABLE projects ADD COLUMN user_id TEXT;
CREATE INDEX idx_projects_user_id ON projects(user_id);
```

---

## 🗓️ Phase 30 — GitHub PR Constitutional Review (96→97.5)
**المدة:** 4 أيام | **الأثر:** دمج في workflow المطورين

### المهام:
```
GitHub App Setup:
- Webhook: pull_request events
- Review Constitution hash from PR body
- Fetch changed files from GitHub API
- Run /api/ai/judge on each changed file
- Post review comments via GitHub Reviews API

server.ts:
- POST /api/webhooks/github → handles PR webhook
- POST /api/github/review → manual review trigger
- GET /api/github/status/:owner/:repo → PR status

src/components/GitHubIntegration.tsx (جديد):
- Connect GitHub App button
- Repository selector
- PR review history
- Constitutional compliance badge for repo

App.tsx:
- زر "GitHub Integration" في الهيدر
- Setup wizard
```

---

## 🗓️ Phase 31 — WebContainer Preview (97.5→98.5)
**المدة:** 4 أيام | **الأثر:** ثورة في Live Preview

### المهام:
```
npm install @webcontainer/api

src/components/WebContainerPreview.tsx (جديد):
- Mounts generated files into WebContainer
- Installs dependencies (npm install)
- Runs dev server
- Embeds in iframe with port forwarding
- Terminal output panel
- Hot reload on file change

AutonomousBuilder.tsx:
- زر "▶ Run" في toolbar
- Toggle بين "Preview" و"Terminal" و"Browser"

SECURITY HEADERS:
vite.config.ts:
- headers: { 'Cross-Origin-Opener-Policy': 'same-origin' }
- headers: { 'Cross-Origin-Embedder-Policy': 'require-corp' }
```

---

## 🗓️ Phase 32 — Real-Time Collaboration (98.5→99.5)
**المدة:** 5 أيام | **الأثر:** منصة فريق حقيقية

### المهام:
```
npm install yjs y-websocket

server.ts:
- WebSocket handler لـ Yjs protocol (/ws/collab)
- Room management بـ project_id
- Presence broadcast (cursor positions)
- Conflict resolution (CRDT)

src/hooks/useCollaboration.ts (جديد):
- initYjs(projectId, userId)
- shared constitutional laws (YArray)
- shared decisions (YMap)
- cursor presence (awareness)

src/components/CollabPanel.tsx (جديد):
- Active users avatars
- Real-time cursor indicators
- Comment threads on laws
- Amendment voting (live)
- Chat sidebar

App.tsx:
- CollabProvider wrapper
- "Share Project" button → invite link
```

---

## 🗓️ Phase 33 — Certificate & Analytics (99.5→100)
**المدة:** 3 أيام | **الأثر:** قيمة تسويقية

### المهام:
```
server.ts:
- GET /api/certificate/:hash → PDF certificate
  • يستخدم html-pdf أو Puppeteer
  • يتضمن: project name, date, hash, constitutional score
  • QR code يشير لـ /api/badge/:hash
  • تصميم احترافي

src/components/CertificateModal.tsx (جديد):
- Preview للشهادة
- Download PDF / PNG
- Share on LinkedIn
- Copy badge markdown

Analytics Dashboard (موجود — يحتاج تحسين):
- Timeline view للمشاريع
- Complexity trends chart
- Constitutional law frequency
- Team velocity metrics
- Export to CSV
```

---

## 📊 جدول النقاط

| Phase | الميزة | النقاط | الأسبوع |
|-------|--------|--------|---------|
| 28 | AI Podcast | +1.5 | 1 |
| 29 | Authentication | +1.5 | 2-3 |
| 30 | GitHub PR Review | +1.5 | 4 |
| 31 | WebContainer | +1.0 | 5 |
| 32 | Real-Time Collab | +1.0 | 6-7 |
| 33 | Certificate + Analytics | +0.5 | 8 |
| **الإجمالي** | | **+7** | **8 أسابيع** |

---

## ✅ ما تم إنجازه في v2.2

| المرحلة | الميزة | الحالة |
|---------|--------|--------|
| Phase 25 | Multi-language Blueprint (TS/Py/Go/Rust) | ✅ |
| Phase 25 | Constitutional Complexity Gauge | ✅ |
| Phase 26 | AI Migration Assistant | ✅ |
| Phase 26 | AI Team Meeting Generator | ✅ |
| Phase 27 | Constitutional Badge SVG (/api/badge/:hash) | ✅ |
| Phase 27 | File Quality Badge in Tree | ✅ |
| Phase 27 | /api/complexity-score endpoint | ✅ |

---

## 🔑 قرارات تقنية مُوثَّقة

### Decision: Clerk vs Auth0 vs Custom
**الاختيار:** Clerk.dev
**السبب:** أسرع integration في React، UI جاهز، GitHub OAuth مُدمج، مجاني حتى 5000 user

### Decision: Yjs vs ShareDB vs Gun.js
**الاختيار:** Yjs
**السبب:** الأكثر نضجاً، CRDT مُثبت، يدعم offline-first، cursor presence مُدمج

### Decision: WebContainer vs iframe sandbox vs CodeSandbox API
**الاختيار:** @webcontainer/api
**السبب:** يشغّل Node.js في المتصفح فعلاً، لا يحتاج backend، مجاني لـ open-source

---

## 🎯 الهدف النهائي: CAEOS كـ SaaS منافس

عند اكتمال Phase 28-33:
- **CAEOS تنافس:** Cursor + Linear + Figma + GitHub Copilot في آن واحد
- **السوق المستهدف:** Engineering teams 5-50 شخص
- **نموذج الأسعار المقترح:**
  - Free: 3 مشاريع، لا collaboration
  - Pro ($29/mo): مشاريع unlimited، GitHub integration
  - Team ($99/mo): Collaboration، WebContainer، Analytics
  - Enterprise: Self-hosted، Custom laws
