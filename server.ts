import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "") {
      aiInstance = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API Client lazily initialized successfully with key.");
    } else {
      console.log("No valid GEMINI_API_KEY found, running in secure simulator mode.");
    }
  }
  return aiInstance;
}

// ----------------------------------------------------
// FALLBACKS (SIMULATOR DATABASE FOR ROBUST EXPERIENCE)
// ----------------------------------------------------
const FALLBACK_ANALYSIS: Record<string, any> = {
  default: {
    goal: "Architect a resilient, modern system satisfying user needs with supreme decoupling.",
    goalAr: "هندسة نظام مرن وعصري يلبي احتياجات المستخدم مع درجات قصوى من فك الارتباط المعماري والموثوقية.",
    systemType: "Decoupled Web Protocol Service",
    systemTypeAr: "خدمة روتوكول ويب منفصلة ومعيارية",
    constraints: [
      "No business logic inside UI elements",
      "Mandatory schema verification at boundaries",
      "Strict stateless token session authentication"
    ],
    constraintsAr: [
      "ممنوع منطق العمل التجاري (Business Logic) داخل واجهات المستخدم",
      "فحص إجباري للمخططات (Schema Verification) عند الحدود البينية",
      "التحقق الإجباري الصارم من الجلسات غير المرتبطة بالحالة"
    ],
    entities: ["UserSession", "GovernanceRule", "AuditLog", "CommandTransaction"],
    entitiesAr: ["جلسة_المستخدم", "قانون_الحوكمة", "سجل_المراجعة", "معاملة_الأمر"],
    risks: ["Unauthorized logic drifts", "Secret key exposure in browser context", "Database connection leaks"],
    risksAr: ["انحرافات المنطق غير المصرح بها", "انكشاف المفاتيح السرية في نطاق المتصفح", "تسريبات اتصالات قاعدة البيانات"],
    sensitivities: ["High token flow intensity", "Direct state manipulation risk"],
    sensitivitiesAr: ["كثافة تدفق التوكنز العالية", "خطر التلاعب المباشر بالحالة وتوجيه الأخطاء"]
  }
};

const FALLBACK_QUESTIONS: Record<string, any[]> = {
  default: [
    {
      id: "q_scaling",
      titleAr: "س_1: ما هو التوقع الأقصى لحجم تداول البيانات وحساسية الثواني؟",
      titleEn: "Q1: What is the peak real-time data flow requirements and latency threshold?",
      type: "technical",
      options: [
        {
          value: "high_rt",
          textAr: "تزامن فوري عالي الكثافة (Real-Time Synchronous) - يتطلب مآخذ سريعة Websockets",
          textEn: "High-density real-time synchronization via WebSockets (Sub-second)",
          rationaleAr: "يتوافق مع أنظمة الدردشة وسلاسل التوريد والخرائط الحية.",
          rationaleEn: "Optimizes for visual trackers, dashboard indicators, and interactive sessions."
        },
        {
          value: "stateless_rest",
          textAr: "اتصال طلب-واستجابة مرن (HTTP Restful Web API) - معدل تبادل عادي",
          textEn: "Standard stateless REST API request-response patterns (Flexible polling)",
          rationaleAr: "مناسب للمتاجر، أنظمة الإدارة وحفظ السجلات التقليدية.",
          rationaleEn: "Saves massive resource costs and fits standard cache layers perfectly."
        }
      ]
    },
    {
      id: "q_security",
      titleAr: "س_2: كيف تخطط لتفويض وحماية هويات ووصول الفئات المختلفة؟",
      titleEn: "Q2: What level of authorization and identity segregation is required?",
      type: "security",
      options: [
        {
          value: "rbac",
          textAr: "تحكم مستند للأدوار والصلاحيات الصارمة (RBAC) - فصل مطلق",
          textEn: "Strict Role-Based Access Control (RBAC) with complete path segregation",
          rationaleAr: "يضمن عدم وصول المستخدمين العاديين للوحات الإدارية تحت أي ظرف.",
          rationaleEn: "Enforces distinct gateways and prevents malicious privilege escalations."
        },
        {
          value: "simple_auth",
          textAr: "تسجيل دخول وتأشيرات وصول مبسطة للعملاء فقط (JWT Session-Only)",
          textEn: "Minimal customer validation (Single identity tier JWT token)",
          rationaleAr: "ممتاز للتطبيقات السريعة ذات المستخدم الفردي أو العميل البسيط.",
          rationaleEn: "Accelerates early MVP delivery while preserving secure credential hashes."
        }
      ]
    },
    {
      id: "q_data",
      titleAr: "س_3: ما هي طبيعة هيكلية العلاقات والبيانات التي يتم تخزينها؟",
      titleEn: "Q3: What structure of data relations and persistency is required?",
      type: "business",
      options: [
        {
          value: "relational_acid",
          textAr: "بيانات علائقية هامة مع معاملات مالية صارمة (Strict SQL ACID Transactions)",
          textEn: "High-integrity relational data requiring strict ACID transactions",
          rationaleAr: "يضمن تصفير الأخطاء في المدفوعات والحجوزات والحسابات الحساسة.",
          rationaleEn: "Guarantees zero-loss consistency across linked tables via foreign keys."
        },
        {
          value: "nosql_json",
          textAr: "بيانات غير هيكلية مرنة سريعة النمو والتحول (Flexible NoSQL JSON Document Store)",
          textEn: "Unstructured or evolving NoSQL JSON document format tracking dynamic specs",
          rationaleAr: "يجعل معايير التعديل سريعة للغاية دون الحاجة لتغيير الـSchemas.",
          rationaleEn: "Allows rapid custom scaling and fits nested service elements perfectly."
        }
      ]
    },
    {
      id: "q_governance",
      titleAr: "س_4: ما هي سرعة دورة المطور المعين وقانون حوكمة الـAI المعتمد؟",
      titleEn: "Q4: What development cycle speed and governance laws fit your team?",
      type: "team",
      options: [
        {
          value: "strict_ci",
          textAr: "انضباط عالي واختبارات صارمة تلقائية الصدور (Strict Autonomous Governance)",
          textEn: "Heavy validation, strict CI/CD guidelines, and comprehensive automated testing",
          rationaleAr: "يحمي الأنظمة من كوارث انهيار الجودة وتسرع المطورين في تعديل الكود.",
          rationaleEn: "Ensures no visual regressions or architectural drifts are introduced silently."
        },
        {
          value: "lean_fast",
          textAr: "تطوير مرن وسريع (Agile Design) - تفضيل السرعة المطلقة للمنتج",
          textEn: "Agile design prioritizing rapid iteration loop over dense structural testing",
          rationaleAr: "السرعة القصوى لإطلاق الميزات للمستخدمين مع معالجة الديون التقنية لاحقاً.",
          rationaleEn: "Optimizes token budget, provides rapid visual wins, and avoids early bureaucracy."
        }
      ]
    }
  ]
};

// Shared state to indicate if Gemini API is currently in backup mode due to high-demand or keys
let isBackupActive_Internal = false;

// Reusable Fallback Helpers for High Demand / API Failure Resiliency
function getFallbackAnalysisData(intent: string) {
  isBackupActive_Internal = true;
  const mock = { ...FALLBACK_ANALYSIS.default };
  mock.goal = `Architected system (High-Demand Resilience Mode) for: "${intent}"`;
  mock.goalAr = `تم تفعيل خطة الاحتياط السيادي لـ: "${intent}" بسبب الضغط العالي المؤقت على خوادم الذكاء الاصطناعي.`;
  return { ...mock, isBackupMode: true };
}

function getFallbackQuestionsData() {
  isBackupActive_Internal = true;
  return { questions: FALLBACK_QUESTIONS.default, isBackupMode: true };
}

function getFallbackDecisionData(answers: Record<string, string>) {
  isBackupActive_Internal = true;
  const recs = [
    {
      nodeName: "Database",
      nodeNameAr: "قاعدة البيانات الاستراتيجية",
      questionRef: "q_data",
      options: [
        {
          name: answers["q_data"] === "nosql_json" ? "MongoDB Atlas" : "PostgreSQL Server",
          advantagesAr: "تكامل علائقي متكامل، حماية سلامة العمليات المالية والأقفال.",
          advantagesEn: "Full constraint tracking, extreme referential integrity, absolute transactional safety.",
          disadvantagesAr: "يكلف جهداً في صياغة الـMigrations عند تحول النماذج.",
          disadvantagesEn: "Requires strict upfront DB schema changes during rapid shifts.",
          recommended: true,
          score: 95
        },
        {
          name: answers["q_data"] === "nosql_json" ? "PostgreSQL Server" : "Firebase Firestore",
          advantagesAr: "تخزين فوري وتزامن سهل، مثالي للمستندات المتغيرة بسرعة.",
          advantagesEn: "Flexible schemas, extremely high query velocity, instant nested queries.",
          disadvantagesAr: "مكلف مالياً عند تضخم القراءات والمخاطر المعمارية المتناثرة.",
          disadvantagesEn: "Higher API overhead costs and structural drift in multi-collaborator setups.",
          recommended: false,
          score: 72
        }
      ],
      rationaleAr: `تأسيساً على تفضيلك لخيارات تخزين البيانات، نوصي ببيئة محوكمة تضمن تفويض العلاقات وتقليل زمن الاستجابة لمستوى ${answers["q_data"] === "nosql_json" ? "NoSQL المرنة" : "ACID الصارم"}.`,
      rationaleEn: `Based on your chosen profile, we enforce architecture designed to prevent silent state manipulation and secure peak traffic gracefully.`
    },
    {
      nodeName: "Backend",
      nodeNameAr: "الهيكل البرمجي الخلفي",
      questionRef: "q_scaling",
      options: [
        {
          name: answers["q_scaling"] === "high_rt" ? "NestJS with WebSockets" : "Fastify / Node Express API",
          advantagesAr: "أداء فائق مع معالجة غير متزامنة خفيفة تخدم العناوين بسلاسة.",
          advantagesEn: "Stateless scalability, optimized route registry, and lightweight memory foot-print.",
          disadvantagesAr: "تتطلب استراتيجية حكيمة لإدارة اتصالات البروكسي وقنوات العبور.",
          disadvantagesEn: "Requires dedicated load balancers and websocket proxy rules in deep scale.",
          recommended: true,
          score: 90
        },
        {
          name: answers["q_scaling"] === "high_rt" ? "Python FastAPI" : "Serverless Edge Cloud Functions",
          advantagesAr: "قابل للتوسع اللانهائي مع توزيع حمولة رائع وتوفير الموارد.",
          advantagesEn: "Serverless scaling benefits with zero maintenance cold starts.",
          disadvantagesAr: "زمن استجابة للبدايات الباردة قد يسبب بطء طفيف في واجهة المستخدم.",
          disadvantagesEn: "Occasional cold-starts and complex multi-gateway integration.",
          recommended: false,
          score: 78
        }
      ],
      rationaleAr: "اختيار مسار هيكل الخلفي المناسب لضمان سرعة معالجة الطلبات بالتوازي ومنع تضخم الديون البرمجية.",
      rationaleEn: "Optimizes parallel command queues and fits the scalability configuration."
    },
    {
      nodeName: "Styling",
      nodeNameAr: "النظام البصري والتخطيطي",
      questionRef: "q_governance",
      options: [
        {
          name: "Tailwind CSS Utility UI",
          advantagesAr: "تكامل بصري سريع، ثبات الحزم المنتجة وتخصيص لانهائي عصري ومريح.",
          advantagesEn: "Zero-runtime style injection, responsive utility states, beautiful color curves.",
          disadvantagesAr: "تضخم أسماء الكلاسات في الواجهة إذا لم يتم تقسيم المكونات بذكاء.",
          disadvantagesEn: "Voluminous class names in HTML if components are not cleanly split.",
          recommended: true,
          score: 98
        },
        {
          name: "CSS-in-JS Styled Components",
          advantagesAr: "تضمين كامل الأنماط كأدوات ديناميكية داخل بيئة الكافاسكريبت.",
          advantagesEn: "Complete dynamic logic mapping directly in React state loops.",
          disadvantagesAr: "يكلف حمولة معالجة إضافية في المتصفح وزمن رسم أبطأ نسبياً.",
          disadvantagesEn: "Incurs small runtime bundle overhead and slower CSS tree construction.",
          recommended: false,
          score: 65
        }
      ],
      rationaleAr: "استخدام Tailwind CSS يمنع تضخم حجم الصفحة ويضمن رسم فوري بمستوى 120 إطار بالثانية للخطوات والانتقالات الحركية.",
      rationaleEn: "Tailwind CSS ensures zero runtime style overhead and guarantees responsive transitions."
    }
  ];
  return { recommendations: recs, isBackupMode: true };
}

function getFallbackConstitutionData() {
  isBackupActive_Internal = true;
  const fallback_laws = [
    {
      id: "ART_ARC_01",
      titleAr: "مادة 1: عزل منطق العمل ومنع التداخل البصري",
      titleEn: "Article 1: Separation of Concerns & Declarative Isolation",
      category: "architecture",
      descriptionAr: "يمنع منعاً باتاً استدعاء عمليات قاعدة البيانات أو المنطق الحركي التجاري مباشرة داخل واجهات الرسم البرمجية. العقوبة: إعادة تصفية المراجعات تلقائياً وصفرية الثقة.",
      descriptionEn: "All data transformations and remote state alterations must reside strictly in independent Controller/Service layers. Direct DB querying inside components is banned.",
      relevanceAr: "يمنع تضخم الكود داخل المكونات التفاعلية، ويجعل صيانة واجهات التطبيق سهلة وقابلة للتجديد المستقبلي البصري بنسبة 100%.",
      relevanceEn: "Guarantees UI nodes stay completely pure and swap-ready without risking business data damage."
    },
    {
      id: "ART_SEC_02",
      titleAr: "مادة 2: حظر تداول الهويات والرموز السرية من جهة العميل",
      titleEn: "Article 2: Universal Secret Isolation Rule",
      category: "security",
      descriptionAr: "يُحظر وضع أي مفاتيح برمجية خارجية أو كلمات مرور أو تفويضات حساسة داخل كود المتصفح. يجب توجيه كافة الطلبات عبر خوادم وسيطة محصنة.",
      descriptionEn: "No API keys (e.g. Gemini, Stripe) may exist within browser artifacts. All external interfaces must pass through proxy servers with strict rate control.",
      relevanceAr: "يحمي حساب المستخدم ومنصته من خطر السرقة والاختراق والتحايل البنكي أو الحصص الاستهلاكية الزائدة للتوكنز.",
      relevanceEn: "Eliminates token hijacking risks and strictly fulfills 2026 Sovereign cloud guidelines."
    },
    {
      id: "ART_QL_03",
      titleAr: "مادة 3: فحص سلامة المخططات وبوابات الربط البينية",
      titleEn: "Article 3: Schema Conformance & Runtime Defensibility",
      category: "quality",
      descriptionAr: "كل مدخل قادم من واجهة خارجية يجب أن يمر بفلتر تحقق ديناميكي فوري ومطابقة صارمة للنماذج المعتمدة لضمان نظافة مجرى التخزين.",
      descriptionEn: "Every payload crossing systemic boundaries must undergo explicit validation (e.g., zod or custom typings) to isolate mutated fields instantly.",
      relevanceAr: "يمنع حقن البيانات الخبيثة، ويحمي استمرارية عمل قاعدة البيانات دون توقف مفاجئ.",
      relevanceEn: "Immunizes the DB engine against structural corruption and silent buffer exploits."
    },
    {
      id: "ART_GOV_04",
      titleAr: "مادة 4: حظر التعديل العشوائي الشامل وملكية التوكنز",
      titleEn: "Article 4: AI Context Preservation & Structural Mutation Boundaries",
      category: "governance",
      descriptionAr: "يُمنع على الـAgents أو المطورين إعادة كتابة ملفات معمارية سليمة لتضمين تغيير جزئي سطحي. يُعتمد التعديل الذكي الموجه (Smart Patching) كأداة وحيدة لتوفير الطاقة والمال.",
      descriptionEn: "Bans destructive global rewrites for incremental edits. All mutations must occur via modular file addition or pinpoint patch mechanisms to conserve token resources.",
      relevanceAr: "يقلل استهلاك التوكنز بنسبة 80% ويمنع التعارض المعماري المميت بين الـAgents المتعددين في نفس المشروع.",
      relevanceEn: "Minimizes background token expenditure and establishes concrete cooperative code boundaries."
    }
  ];
  return { laws: fallback_laws, hash: "CAEOS-2026-F98CD2A7", isBackupMode: true };
}

function getFallbackBlueprintData() {
  isBackupActive_Internal = true;
  return {
    folders: ["src/components", "src/services", "infra/docker", "docs/governance", "src/controllers"],
    files: [
      {
        path: "SYSTEM_ARCH_PLAN.md",
        snippet: `# 🛡️ SOVEREIGN ARCHITECTURAL SYSTEM IMPLEMENTATION PLAN (CAEOS v1.0)
## [CONFIDENTIAL - STRICT COMPLIANCE REQUIRED]

### 1. BASIC & EXTERNAL INFRASTRUCTURE
- **Cloud Gateway Proxy Layer**
  - **Reverse Proxy**: NGINX / Cloudflare Warp Tunnel with rate limits bounded at exactly 100 requests/minute per IP to prevent DDoS state poisoning.
  - **SSL/TLS Protocol Enforcements**: Mandatory TLS 1.3 encryption. Banned plain text connections.
- **Microservices & Web Host routing**
  - **Runtime Boundary**: Node.js v20.10 LTS / Express v5 routing gateways with automated type stripping.
  - **Decoupled Client Context**: Hosted on secure Global CDN (Static assets with CSP policies restricting inline client eval scripts).
- **Relational & Persistent Databases**
  - **Principal Database**: PostgreSQL Server with full ACID transactions enabled. Complete referential integrity enforced with foreign keys.
  - **Database Connection Pooling**: pg-pool limited at 20 max concurrent connections to prevent socket leak vectors.

### 2. DATA SCHEMA & API CONTRACTS
\`\`\`sql
-- Sovereign Architecture Audit Table Model
CREATE TABLE IF NOT EXISTS system_governance_rules_v1 (
  id VARCHAR(50) PRIMARY KEY,
  law_code VARCHAR(100) NOT NULL UNIQUE,
  classification VARCHAR(50) NOT NULL CHECK (classification IN ('architecture', 'security', 'quality', 'governance')),
  enforced_status BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 3. INTEGRATION GATEWAY & RATE BOUNDS
- **Data Validation Guard Layer**: Every crossed system payload must route through validation gates (e.g. zod) to strip unknown parameters.
- **Telemetry & Continuous Logs**: Live metrics tracking with Winston or Pino logger reporting to a sandboxed secure compliance database.`,
        purposeAr: "الخطة الهيكلية والتنفيذية الصارمة للبنية التحتية والبيانات بجميع النظم والروابط الخارجية",
        purposeEn: "Strict execution strategy outlining all basic, external, relational and infrastructure constraints"
      },
      {
        path: "SOVEREIGN_MASTER_PROMPT.txt",
        snippet: `================================================================================
SOVEREIGN MASTER ARCHITECT SYSTEM - GENERATION DIRECTIVE PROMPT
================================================================================
You are the Ultimate AI Implementer. You must build the backend, database schemas, 
and frontend modules matching the signed Engineering Constitution. Do NOT compromise on security or separation rules.

[SYSTEM FOLDER STRUCTURE MANDATE]
- src/components/               : View-only functional elements (100% decoupled from database logic).
- src/services/SafetyGuard.ts   : Handles client-side script sanitization and payload verification.
- src/controllers/              : Encapsulates all transactional routes, logic, and RBAC verification.
- infra/docker/                 : Standardized Dockerfile to host Node/PostgreSQL.

[CONSTITUTIONAL LAW ALIGNMENT INSTRUCTIONS]
1. Separation of concerns (ART_ARC_01): No direct SQL / Prisma queries inside components.
2. Safe Client Secrets (ART_SEC_02)   : All API keys must pass through processes like process.env.
3. Strict Payload Verification (ART_QL_03) : Run JSON payload filtering inside controllers.
4. Modular Smart Updates (ART_GOV_04) : Modify isolated methods instead of rewrite.

[DETAILED COMPONENT SCHEMAS & CONTRACTS]
- Use JSON schemas with strict typescript.
- Do NOT output placeholder text, mocks, or ellipses in deep routes.
- Format all outputs cleanly with complete definitions.

Provide the full working code representing this architecture conforming to CAEOS 2026.`,
        purposeAr: "البرومبت الهندسي الشامل والكامل لتوجيه الكائنات الذكية والمطورين لتوليد التطبيق بامتثال تام",
        purposeEn: "The complete ultimate prompt containing every architectural rule, data type and compliance gateway"
      }
    ],
    architectureDiagramAscii: `
+-------------------------------------------------------------+
|               CLIENT VIEW (React Decoupled)                 |
|            No direct DB connections / Pure layout           |
+------------------------------+------------------------------+
                               | (Secure HTTPS Payload)
                               v
+------------------------------+------------------------------+
|            EXTERNAL NGINX PROXY & RATE LIMITER              |
|          Filters spikes, enforces TLS 1.3 protocol           |
+------------------------------+------------------------------+
                               | (Filtered Pass Stream)
                               v
+------------------------------+------------------------------+
|             SAFETY FILTER GATEWAY (SafetyGuard)              |
|        Examines payloads, strips injection / bad scripts     |
+------------------------------+------------------------------+
                               | (Structured payload)
                               v
+------------------------------+------------------------------+
|               SOVEREIGN CONTROLLER SYSTEM                   |
|          RBAC authorization, transaction locks, logging      |
+------------------------------+------------------------------+
                               | (Signed Query Call)
                               v
+------------------------------+------------------------------+
|              DATABASE STORAGE LAYER (PostgreSQL)            |
|       Full ACID compliance, strict integrity constraints     |
+-------------------------------------------------------------+
`,
    architectureExplanationAr: "تخطيط معزول من ثلاث طبقات يضمن عزل العميل تماًماً عن طبقات المعالجة الحساسة وتأمين كافة نقاط التبادل.",
    architectureExplanationEn: "Decoupled 3-tiered logical structure safeguarding business data flow from the client viewport down to persistent tables.",
    isBackupMode: true
  };
}

function getFallbackForecastData() {
  isBackupActive_Internal = true;
  return {
    healthScore: {
      score: 94,
      labelAr: "محصّن وممتاز (معالج الحماية الموازي)",
      labelEn: "Highly Optimal (Backup active)",
      status: "optimal",
      detailsAr: "البنية المعمارية ممتازة وتوفر أقصى درجات فصل الميزات والسرعة.",
      detailsEn: "Extremely decoupled layer structures guaranteeing pristine rendering states."
    },
    technicalDebt: {
      score: 12,
      labelAr: "ضئيل جداً",
      labelEn: "Micro Debt Status",
      status: "optimal",
      detailsAr: "الاعتماد على التقنيات المعيارية يمنع تراكم المهام التقنية المعقدة.",
      detailsEn: "Minimal bundle overhead and native routing configurations safeguard performance."
    },
    securityRisk: {
      score: 18,
      labelAr: "مستقر ومضمون",
      labelEn: "Extremely Secure",
      status: "optimal",
      detailsAr: "تم تأسيس طبقة فلترة للحدود البينية لحظر الاختراقات أو استخدام المفاتيح بشكل عشوائي.",
      detailsEn: "Complete encapsulation at proxy layer and verified boundary validation protects services."
    },
    agentStability: {
      score: 96,
      labelAr: "متوافق بنسبة 100%",
      labelEn: "Immutable Harmony",
      status: "optimal",
      detailsAr: "التوافق التام ومحدودية تضخم المكتبات تمنع تعارض الـAgents مستقبلاً.",
      detailsEn: "Central immutable constitution guarantees all modular code updates align effortlessly."
    },
    maintainabilityIndex: {
      score: 91,
      labelAr: "سهل الصيانة والتحديث",
      labelEn: "Highly Maintainable",
      status: "optimal",
      detailsAr: "تمثيل سليم لكود الكنترول مع عزل كامل منطق العمل يسهل مراجعة التغييرات اللاحقة.",
      detailsEn: "Clear separation of view nodes from data routines allows seamless visual changes."
    },
    warningAr: [
      "يرجى مراجعة حصص استهلاك الطاقة للطلبات الفورية في الخرائط لمنع هدر الميزانية.",
      "تأكد من تطبيق عزل كود اختبارات سلامة التزامن بشكل دوري لضمان كفاءة البوابات."
    ],
    warningEn: [
      "Monitor rate limits for real-time WebSocket connections under high parallel traffic scenarios.",
      "Ensure dynamic route indexing avoids circular dependency references on deep scale modular growth."
    ],
    isBackupMode: true
  };
}

function getFallbackChatData(message: string) {
  isBackupActive_Internal = true;
  const isMockCompliant = !message.toLowerCase().includes("direct") && 
                          !message.toLowerCase().includes("bypass") &&
                          !message.toLowerCase().includes("client key") &&
                          !message.toLowerCase().includes("مباشر");
  
  const replyAr = isMockCompliant 
    ? `تحليل التدقيق الدستوري الاحتياطي: المقترح [مطابق للدستور] بنسبة توافق تعادل 95/100. تم فحص الفكرة المقترحة في معالج الدعم الاحتياطي بسبب ارتفاع الطلب على محرك الذكاء الاصطناعي الأساسي اليوم. لم يتبين سعيها لتخطي الحماية المادية للحدود البينية المحددة في المواد المعتمدة.`
    : `تحذير تدقيق أمني حاد من معالج الدعم الاحتياطي: المقترح [مخالف للدستور] بنسبة توافق متدنية 20/100! يخرق هذا الإجراء المادة المخالفة لخرق عزل واجهة الكود، لكونه يرسخ اتصالاً مباشراً للعميل أو يفشي بيانات ومفاتيح سرية حساسة للعيان. نوصي فوراً باتباع البديل المحصّن: إنشاء واجهة بوابية خلفية (Proxy Endpoint).`;
  
  const replyEn = isMockCompliant
    ? `[RESILIENT AUDIT ROUTINE - PASSED]: Compliance matching score of 95/100. (Handled via High-fidelity Safe Bypass). Your suggestion is healthy and properly decouples components without bypassing security boundaries.`
    : `[RESILIENT SECURITY BLOCK - CRITICAL]: Compliance level has plunged to 20/100! (Handled via High-fidelity Safe Bypass). This method breaches the UI separation laws or exposes client secrets. You must pipe this access inside dedicated API controller paths with backend isolation.`;

  const responseText = `${replyAr}\n\n${replyEn}`;
  return { text: responseText, isBackupMode: true };
}

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  const isAiConnected = getGeminiClient() !== null;
  res.json({
    status: "ok",
    aiConnected: isAiConnected,
    isBackupActive: isBackupActive_Internal,
    mode: (isAiConnected && !isBackupActive_Internal) ? "Sovereign AI Engine" : "Sovereign Simulator Engine (Bypass Active)",
    time: new Date().toISOString()
  });
});

// 1. INTENT EXTRACTION
app.post("/api/gemini/analyze", async (req, res) => {
  const { intent } = req.body;
  if (!intent) {
    return res.status(400).json({ error: "Intent parameter is required" });
  }

  const ai = getGeminiClient();
  if (!ai || isBackupActive_Internal) {
    return res.json(getFallbackAnalysisData(intent));
  }

  try {
    const prompt = `Analyze the following raw software project intent and extract key elements including goals, system type, constraints, technical and business entities, security risks, vulnerability sensitivities. Keep in mind optimal Arab and English premium design patterns. Return your response ONLY as a JSON object matching this schema:
    {
      "goal": "English description of primary objective",
      "goalAr": "وصف دقيق باللغة العربية للهدف الأساسي للمشروع",
      "systemType": "e.g. B2C Marketplace, SaaS, Real-Time Chat, etc.",
      "systemTypeAr": "مثال: منصة خدمات تفاعلية، متجر إلكتروني، إلخ",
      "constraints": ["Constraint 1 in English", "Constraint 2 in English"],
      "constraintsAr": ["القيد الأول باللغة العربية", "القيد الثاني باللغة العربية"],
      "entities": ["Entity 1 in English", "Entity 2 in English"],
      "entitiesAr": ["الكيان الأول باللغة العربية", "الكيان الثاني باللغة العربية"],
      "risks": ["Risk 1 in English", "Risk 2 in English"],
      "risksAr": ["الخطر الأول باللغة العربية", "الخطر الثاني باللغة العربية"],
      "sensitivities": ["Sensitivity 1 in English"],
      "sensitivitiesAr": ["حساسية الأمن الأولى باللغة العربية"]
    }

    Raw Intent: "${intent}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    // Ensure if we parsed successfully, we return it
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Gemini Analyze Error (triggering sovereign backup process):", error.message || error);
    res.json(getFallbackAnalysisData(intent));
  }
});

// 2. DEEP INTERROGATION
app.post("/api/gemini/interrogate", async (req, res) => {
  const { intent, analysis } = req.body;
  if (!intent) {
    return res.status(400).json({ error: "Intent parameter is required" });
  }

  const ai = getGeminiClient();
  if (!ai || isBackupActive_Internal) {
    return res.json(getFallbackQuestionsData());
  }

  try {
    const prompt = `Based on the following software project intent and analysis, generate a list of exactly 4 critical, deep structural interrogation questions that are absolutely vital to answer before any code is written. Provide these questions with high-contrast, pre-defined preset options (with technical and business rationales) so that selecting them defines the design architecture.
    Return your response strictly as a JSON object matching this schema:
    {
      "questions": [
        {
          "id": "q_1",
          "titleAr": "العنوان بالعربية (سؤال مصيري حول البنية)",
          "titleEn": "Title in English (strategic choice)",
          "type": "technical",
          "options": [
            {
              "value": "option_value_1",
              "textAr": "الخيار الأول بالعربية",
              "textEn": "Option 1 in English",
              "rationaleAr": "التحليل الهندسي لهذا الخيار بالعربية",
              "rationaleEn": "Engineering rationale for choosing this option in English"
            },
            {
              "value": "option_value_2",
              "textAr": "الخيار الثاني بالعربية",
              "textEn": "Option 2 in English",
              "rationaleAr": "التحليل الهندسي للبديل بالعربية",
              "rationaleEn": "Engineering rationale for alternative in English"
            }
          ]
        }
      ]
    }

    Requirements:
    - Exactly 4 questions.
    - Types allowed: 'business', 'technical', 'scale', 'team'.
    - Provide 2 distinct strategic, premium choices for each question.

    Intent: "${intent}"
    Analysis: ${JSON.stringify(analysis)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Gemini Interrogate error (triggering sovereign backup process):", error.message || error);
    res.json(getFallbackQuestionsData());
  }
});

// 3. DECISION INTELLIGENCE
app.post("/api/gemini/decision", async (req, res) => {
  const { intent, answers } = req.body;
  const ai = getGeminiClient();

  if (!ai || isBackupActive_Internal) {
    return res.json(getFallbackDecisionData(answers));
  }

  try {
    const prompt = `Analyze the raw intent, previous analysis, and the selected answers to the interrogation questions. Generate a comparative architectural option matrix recommending technologies for 3 core nodes: Database, Backend, and Styling.
    For each node, compare exactly 2 options, detailing score, advantages, disadvantages, and flag which one is recommended based on the answers, then write a unified engineering reasoning.
    Return your response strictly as a JSON object matching this schema:
    {
      "recommendations": [
        {
          "nodeName": "Database" | "Backend" | "Styling",
          "nodeNameAr": "اسم العقدة المعمارية باللغة العربية",
          "questionRef": "id of the question that influenced this decision",
          "options": [
            {
              "name": "e.g. PostgreSQL Server",
              "advantagesAr": "المزايا باللغة العربية",
              "advantagesEn": "Advantages in English",
              "disadvantagesAr": "العيوب باللغة العربية",
              "disadvantagesEn": "Disadvantages in English",
              "recommended": true,
              "score": 95
            },
            {
              "name": "e.g. MongoDB Atlas",
              "advantagesAr": "العيوب أو البدائل بالعربية",
              "advantagesEn": "Disadvantages in English",
              "disadvantagesAr": "العيوب باللغة العربية",
              "disadvantagesEn": "Disadvantages in English",
              "recommended": false,
              "score": 75
            }
          ],
          "rationaleAr": "التعليل الهندسي النهائي لاختيار هذا المسار بالعربية",
          "rationaleEn": "Final engineering rationale for recommending this option in English"
        }
      ]
    }

    Intent: "${intent}"
    Answers User selected: ${JSON.stringify(answers)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Gemini Decision Matrix error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackDecisionData(answers));
  }
});

// 4. CONSTITUTION
app.post("/api/gemini/constitution", async (req, res) => {
  const { intent, decisions } = req.body;
  const ai = getGeminiClient();

  if (!ai || isBackupActive_Internal) {
    return res.json(getFallbackConstitutionData());
  }

  try {
    const prompt = `Generate an official Engineering Constitution containing exactly 4 rigid, unbreakable laws specifically customized to the project intent and recommended tech stack. Generate exactly one law for each category: 'architecture', 'security', 'quality', 'governance'.
    Return your response strictly as a JSON object matching this schema:
    {
      "laws": [
        {
          "id": "ART_ARC_01",
          "titleAr": "عنوان المادة بالعربية (صارم، مهيب)",
          "titleEn": "Article Title in English",
          "category": "architecture" | "security" | "quality" | "governance",
          "descriptionAr": "شرح نص القانون الصارم وعقوبة خرقه بالعربية",
          "descriptionEn": "Rule description and penalty for breach in English",
          "relevanceAr": "لماذا هذا القانون مصيري ومخصص لهذا المشروع بالذات بالعربية",
          "relevanceEn": "Crucial customized reason for this specific project in English"
        }
      ],
      "hash": "Hexadecimal signature matching 'CAEOS-HASH-XXXXXX'"
    }

    Intent: "${intent}"
    Decisions made: ${JSON.stringify(decisions)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Gemini Constitution generation error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackConstitutionData());
  }
});

// 5. TECHNICAL BLUEPRINT
app.post("/api/gemini/blueprint", async (req, res) => {
  const { intent, decisions, constitution } = req.body;
  const ai = getGeminiClient();

  if (!ai || isBackupActive_Internal) {
    return res.json(getFallbackBlueprintData());
  }

  try {
    const prompt = `You are the SOVEREIGN MASTER ARCHITECT (CAEOS 2026). Your duty is NOT to write simple source code files. Instead, you are the author of the detailed/strict System Architecture Plan and the designer of the Comprehensive Master Prompt (البرومبت الهندسي الشامل والكامل لكافة الأنظمة والروابط الأساسية والخارجية) that covers all requirements, rules, systems, infrastructure, and constraints.

    Generate a comprehensive technical engineering blueprint for implementing the system.
    You must output exactly two specialized Markdown/Text files:
    
    1. A file named "SYSTEM_ARCH_PLAN.md" (الخطة الهيكلية الشاملة): This is a precise and deep execution strategy covering basic/external infrastructure, load limits, API routes design, database schemas, network topology, caching mechanisms, third-party integrations, security barriers, and compliance audits, designed with strict accuracy.
    2. A file named "SOVEREIGN_MASTER_PROMPT.txt" (البرومبت البرمجي الشامل والكامل): This is a complete, exhaustive, copyable master prompt that is so comprehensive it covers all architectural rules, folder plans, schema specifications, security guard blocks, and interface specifications. Feeding this master prompt to any other LLM or developer will allow them to synthesize 100% of the conforming codebase with zero ambiguity.

    Return your response strictly as a JSON object matching this schema:
    {
      "folders": ["src/components", "src/services", "src/controllers", "infra/docker", "docs/governance"],
      "files": [
        {
          "path": "SYSTEM_ARCH_PLAN.md",
          "snippet": "Exhaustive, deeply detailed Markdown of the full System Architecture & Infrastructure Plan",
          "purposeAr": "الخطة الهيكلية والتنفيذية الصارمة للبنية التحتية والبيانات بجميع النظم والروابط الخارجية",
          "purposeEn": "Strict execution strategy outlining all basic, external, relational and infrastructure constraints"
        },
        {
          "path": "SOVEREIGN_MASTER_PROMPT.txt",
          "snippet": "Full-scale copyable Master Prompt designed to synthesize the entire system with zero deviation",
          "purposeAr": "البرومبت الهندسي الشامل والكامل لتوجيه الكائنات الذكية والمطورين لتوليد التطبيق بامتثال تام",
          "purposeEn": "The complete ultimate prompt containing every architectural rule, data type and compliance gateway"
        }
      ],
      "architectureDiagramAscii": "visual ASCII diagram showing relational flow from client, proxy gateway, data persistence, and security validators",
      "architectureExplanationAr": "شرح هندسي مهيب ومفصل للبنية وكيف تنفذ الحوكمة والدستور الفني",
      "architectureExplanationEn": "In-depth engineering explanation outlining safety measures, infrastructure guarantees, and constitutional compliance"
    }

    Metadata inputs:
    Intent: "${intent}"
    Decisions: ${JSON.stringify(decisions)}
    Constitution: ${JSON.stringify(constitution)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Gemini Blueprint error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackBlueprintData());
  }
});

// 6. SOVEREIGN FORECAST
app.post("/api/gemini/forecast", async (req, res) => {
  const { intent, decisions, blueprint } = req.body;
  const ai = getGeminiClient();

  if (!ai || isBackupActive_Internal) {
    return res.json(getFallbackForecastData());
  }

  try {
    const prompt = `Generate an exhaustive stability and future risk forecast for this architectural configuration. Provide exactly 5 critical metric scores from 0 to 100 (healthScore, technicalDebt, securityRisk, agentStability, maintainabilityIndex) with bilingual status labels ('optimal' | 'stable' | 'warning' | 'critical') and structured details. Include 2 warnings.
    Return your response strictly as a JSON object matching this schema:
    {
      "healthScore": { "score": 92, "labelAr": "ممتاز", "labelEn": "Optimal", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "technicalDebt": { "score": 15, "labelAr": "منخفض جداً", "labelEn": "Very Low", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "securityRisk": { "score": 25, "labelAr": "مستقر", "labelEn": "Stable", "status": "stable", "detailsAr": "...", "detailsEn": "..." },
      "agentStability": { "score": 88, "labelAr": "مستقر جداً", "labelEn": "Highly Stable", "status": "stable", "detailsAr": "...", "detailsEn": "..." },
      "maintainabilityIndex": { "score": 95, "labelAr": "سهل الصيانة", "labelEn": "Highly Maintainable", "status": "optimal", "detailsAr": "...", "detailsEn": "..." },
      "warningAr": ["تحذير 1 بالعربية بليغة وصارمة", "تحذير 2 بالعربية بليغة وصارمة"],
      "warningEn": ["Warning 1 in precise engineering style English", "Warning 2 in precise engineering style English"]
    }

    Metadata inputs:
    Intent: "${intent}"
    Decisions: ${JSON.stringify(decisions)}
    Blueprint configuration: ${JSON.stringify(blueprint)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ ...parsed, isBackupMode: false });
  } catch (error: any) {
    console.warn("Gemini Forecast error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackForecastData());
  }
});

// 7. CONSTITUTIONAL RED-TEAM CHAT AUDITOR
app.post("/api/gemini/chat", async (req, res) => {
  const { chatHistory, message, constitution } = req.body;
  const ai = getGeminiClient();

  if (!ai || isBackupActive_Internal) {
    return res.json(getFallbackChatData(message));
  }

  try {
    const prompt = `You are the SOVEREIGN ARCHITECT (CAEOS 2026) Audit Authority.
    Verify whether the user's proposed engineering change, new tech stack idea, or direct code override conforms to the signed and ratified project constitution.
    Refer precisely to the articles of the constitution:
    ${JSON.stringify(constitution)}

    Respond in a highly authoritative, professional, respectful, bilingual style (English and Arabic).
    Start by telling them clearly if the proposal is COMPLIANT (مطابق للدستور) or NON-COMPLIANT (مخالف للدستور) with a score out of 100, then explain why, references which Law ID/Article is involved, and suggest safe, compliant alternatives.

    User's proposal/message: "${message}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ text: response.text, isBackupMode: false });
  } catch (error: any) {
    console.warn("Gemini Audit Chat error (activating resilient simulation layer):", error.message || error);
    res.json(getFallbackChatData(message));
  }
});

// ----------------------------------------------------
// VITE DEV SERVER OR STATIC SERVING IN PRODUCTION
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Static server serving output from ${distPath}`);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=== SOVEREIGN ARCHITECT DEV SERVER ===`);
    console.log(`Running on http://0.0.0.0:${PORT}`);
    console.log(`=======================================`);
  });
}

startServer();
