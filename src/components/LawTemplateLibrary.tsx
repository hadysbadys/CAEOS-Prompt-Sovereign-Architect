import React, { useState } from "react";
import { X, Plus, Check, Library, Search } from "lucide-react";

interface LawTemplate {
  id: string;
  category: "security" | "quality" | "architecture" | "governance";
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  tags: string[];
}

interface Props {
  locale?: string;
  onAddLaw: (law: Omit<LawTemplate, "id" | "tags">) => void;
  onClose: () => void;
  addToast: (type: string, msg: string) => void;
}

const LAW_TEMPLATES: LawTemplate[] = [
  // Security
  { id: "gdpr", category: "security", titleEn: "GDPR Compliance", titleAr: "الامتثال لـ GDPR",
    bodyEn: "All personal data must be encrypted at rest and in transit. User consent must be explicit before data collection. Data retention must not exceed 90 days without active consent.",
    bodyAr: "يجب تشفير جميع البيانات الشخصية في حالة الراحة وأثناء النقل. يجب الحصول على موافقة صريحة قبل جمع البيانات.", tags: ["privacy", "eu", "data"] },
  { id: "zero-trust", category: "security", titleEn: "Zero-Trust Architecture", titleAr: "معمارية الثقة الصفرية",
    bodyEn: "No component trusts another by default. Every inter-service call must be authenticated and authorized. Implement mutual TLS for all service-to-service communication.",
    bodyAr: "لا يثق أي مكون بمكون آخر افتراضياً. يجب مصادقة وتفويض كل اتصال بين الخدمات.", tags: ["zero-trust", "auth", "mtls"] },
  { id: "owasp", category: "security", titleEn: "OWASP Top 10 Prevention", titleAr: "منع OWASP Top 10",
    bodyEn: "All API inputs must be validated and sanitized. SQL queries must use parameterized statements only. XSS protection via Content-Security-Policy headers is mandatory.",
    bodyAr: "يجب التحقق من صحة جميع مدخلات API وتعقيمها. استخدام استعلامات SQL المُعلَّمة فقط.", tags: ["owasp", "sql", "xss"] },
  { id: "secrets", category: "security", titleEn: "Secrets Management", titleAr: "إدارة الأسرار",
    bodyEn: "No secrets, API keys, or passwords may be committed to version control. All secrets must be loaded from environment variables or a secrets manager.",
    bodyAr: "يُحظر تخزين أي أسرار أو مفاتيح API في مستودع الكود. يجب تحميلها من متغيرات البيئة.", tags: ["secrets", "env", "vault"] },

  // Quality
  { id: "clean-code", category: "quality", titleEn: "Clean Code Principles", titleAr: "مبادئ الكود النظيف",
    bodyEn: "Functions must do one thing only and be under 50 lines. Variable names must be descriptive and self-documenting. No commented-out code in production.",
    bodyAr: "يجب أن تؤدي كل دالة وظيفة واحدة فقط وتكون تحت 50 سطر. أسماء المتغيرات وصفية.", tags: ["clean-code", "readability"] },
  { id: "test-coverage", category: "quality", titleEn: "Test Coverage Mandate", titleAr: "إلزامية تغطية الاختبارات",
    bodyEn: "Minimum 80% test coverage for all business logic. Critical paths must have 100% coverage. Integration tests required for all API endpoints.",
    bodyAr: "الحد الأدنى 80% تغطية اختبارات لجميع منطق الأعمال. المسارات الحرجة تحتاج 100%.", tags: ["testing", "coverage", "ci"] },
  { id: "solid", category: "quality", titleEn: "SOLID Principles", titleAr: "مبادئ SOLID",
    bodyEn: "Classes must follow Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion principles.",
    bodyAr: "يجب على الفئات اتباع مبادئ SOLID الخمسة: المسؤولية الفردية، الانفتاح/الإغلاق، استبدال Liskov.", tags: ["solid", "oop", "design"] },
  { id: "dry", category: "quality", titleEn: "DRY — Don't Repeat Yourself", titleAr: "لا تكرار في الكود",
    bodyEn: "Every piece of knowledge must have a single, unambiguous, authoritative representation. Code duplication is prohibited — extract shared logic into reusable modules.",
    bodyAr: "لا يجوز تكرار أي منطق برمجي. استخرج الكود المشترك إلى وحدات قابلة لإعادة الاستخدام.", tags: ["dry", "refactor", "modules"] },

  // Architecture
  { id: "ddd", category: "architecture", titleEn: "Domain-Driven Design", titleAr: "التصميم المبني على النطاق",
    bodyEn: "Business logic must be organized around domain entities and bounded contexts. Infrastructure concerns must not leak into domain models.",
    bodyAr: "يجب تنظيم منطق الأعمال حول كيانات النطاق والسياقات المحددة. لا تسرب مخاوف البنية للنماذج.", tags: ["ddd", "domain", "bounded-context"] },
  { id: "event-driven", category: "architecture", titleEn: "Event-Driven Architecture", titleAr: "المعمارية المبنية على الأحداث",
    bodyEn: "Services communicate via immutable domain events only. No direct database access across service boundaries. Event schema changes require backward compatibility.",
    bodyAr: "تتواصل الخدمات عبر أحداث النطاق غير القابلة للتغيير فقط. لا وصول مباشر لقواعد البيانات عبر حدود الخدمات.", tags: ["events", "microservices", "kafka"] },
  { id: "api-first", category: "architecture", titleEn: "API-First Design", titleAr: "تصميم API أولاً",
    bodyEn: "All interfaces must be designed as APIs before implementation. OpenAPI/Swagger documentation is mandatory. Breaking API changes require a major version bump.",
    bodyAr: "يجب تصميم جميع الواجهات كـ APIs قبل التنفيذ. توثيق OpenAPI إلزامي.", tags: ["api", "swagger", "versioning"] },
  { id: "hexagonal", category: "architecture", titleEn: "Hexagonal Architecture", titleAr: "المعمارية السداسية",
    bodyEn: "Core business logic must be isolated from external dependencies via ports and adapters. Database, UI, and external services are adapters.",
    bodyAr: "يجب عزل منطق الأعمال الأساسي عن التبعيات الخارجية عبر المنافذ والمحولات.", tags: ["hexagonal", "ports", "adapters"] },

  // Governance
  { id: "semver", category: "governance", titleEn: "Semantic Versioning", titleAr: "الإصدار الدلالي",
    bodyEn: "All releases must follow SemVer (MAJOR.MINOR.PATCH). Breaking changes require a MAJOR version bump. CHANGELOG.md must be updated with every release.",
    bodyAr: "يجب أن تتبع جميع الإصدارات SemVer. التغييرات المتكسِّرة تتطلب رفع رقم MAJOR.", tags: ["semver", "versioning", "changelog"] },
  { id: "pr-review", category: "governance", titleEn: "Mandatory Code Review", titleAr: "مراجعة الكود الإلزامية",
    bodyEn: "All code changes require at least 2 reviewers before merging. Architecture changes require principal engineer sign-off. No direct commits to main/master.",
    bodyAr: "يتطلب كل تغيير كودي مراجعة متراجعَين على الأقل. لا commits مباشرة على main.", tags: ["pr", "review", "governance"] },
  { id: "observability", category: "governance", titleEn: "Observability Mandate", titleAr: "إلزامية قابلية الملاحظة",
    bodyEn: "All services must emit structured logs, metrics, and traces. P99 latency must be tracked. Alerts must be configured for error rate > 1% and P99 > 500ms.",
    bodyAr: "يجب على كل خدمة إصدار سجلات منظمة ومقاييس وتتبع. مراقبة زمن الاستجابة P99 إلزامية.", tags: ["logs", "metrics", "tracing"] },
  { id: "documentation", category: "governance", titleEn: "Living Documentation", titleAr: "التوثيق الحي",
    bodyEn: "All public APIs must be documented. README must be updated with every feature addition. Architecture decisions must be recorded as ADRs.",
    bodyAr: "يجب توثيق جميع APIs العامة. تحديث README مع كل إضافة. تسجيل قرارات المعمارية كـ ADRs.", tags: ["docs", "readme", "adr"] },
  { id: "ci-cd", category: "governance", titleEn: "CI/CD Pipeline Mandate", titleAr: "خط بناء ونشر مستمر",
    bodyEn: "All deployments must go through automated CI/CD pipeline. No manual deployments to production. Deployment must include health checks and automatic rollback.",
    bodyAr: "يجب أن تمر جميع عمليات النشر عبر خط بناء ونشر آلي. لا نشر يدوي للإنتاج.", tags: ["ci", "cd", "deployment"] },
];

const CATEGORY_META: Record<string, { color: string; labelAr: string; labelEn: string }> = {
  security: { color: "text-red-400 bg-red-500/10 border-red-500/30", labelAr: "أمان", labelEn: "Security" },
  quality: { color: "text-blue-400 bg-blue-500/10 border-blue-500/30", labelAr: "جودة", labelEn: "Quality" },
  architecture: { color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", labelAr: "معمارية", labelEn: "Architecture" },
  governance: { color: "text-purple-400 bg-purple-500/10 border-purple-500/30", labelAr: "حوكمة", labelEn: "Governance" },
};

export default function LawTemplateLibrary({ locale, onAddLaw, onClose, addToast }: Props) {
  const isAr = locale === "ar";
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [added, setAdded] = useState<Set<string>>(new Set());

  const categories = ["all", "security", "quality", "architecture", "governance"];

  const filtered = LAW_TEMPLATES.filter(t => {
    const matchCat = filter === "all" || t.category === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || t.titleEn.toLowerCase().includes(q) || t.titleAr.includes(q) || t.tags.some(tag => tag.includes(q));
    return matchCat && matchSearch;
  });

  const addTemplate = (t: LawTemplate) => {
    onAddLaw({ category: t.category, titleAr: t.titleAr, titleEn: t.titleEn, bodyAr: t.bodyAr, bodyEn: t.bodyEn });
    setAdded(prev => new Set([...prev, t.id]));
    addToast("success", isAr ? `✅ تمت إضافة "${t.titleAr}"` : `✅ Added "${t.titleEn}"`);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#070f1d] border border-purple-900/50 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_60px_rgba(168,85,247,0.1)]"
        onClick={e => e.stopPropagation()}
        style={{ fontFamily: "Tajawal,sans-serif" }}
        dir={isAr ? "rtl" : "ltr"}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-purple-900/30 shrink-0">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Library className="h-4 w-4 text-purple-400" />
              {isAr ? "مكتبة قوالب القوانين الدستورية" : "Constitutional Law Template Library"}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {isAr ? `${LAW_TEMPLATES.length} قانون جاهز — أضف للدستور بنقرة واحدة` : `${LAW_TEMPLATES.length} ready laws — add to constitution with one click`}
            </p>
          </div>
          <button onClick={onClose} className="h-8 w-8 rounded-lg border border-purple-900/40 bg-purple-950/30 text-gray-400 hover:text-white flex items-center justify-center transition-all cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-purple-900/20 shrink-0 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-600" style={{ left: isAr ? "auto" : 12, right: isAr ? 12 : "auto" }} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={isAr ? "ابحث عن قانون…" : "Search laws…"}
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0d1827] border border-gray-800/50 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-purple-500/50"
              style={{ paddingLeft: isAr ? 12 : 32, paddingRight: isAr ? 32 : 12, textAlign: isAr ? "right" : "left" }}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => {
              const meta = cat === "all" ? null : CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                    filter === cat
                      ? (meta ? meta.color : "bg-purple-500/20 border-purple-500/40 text-purple-300")
                      : "bg-transparent border-gray-800/50 text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {cat === "all" ? (isAr ? "الكل" : "All") : (isAr ? meta?.labelAr : meta?.labelEn)} ({cat === "all" ? LAW_TEMPLATES.length : LAW_TEMPLATES.filter(t => t.category === cat).length})
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates grid */}
        <div className="overflow-y-auto flex-1 p-5">
          <div className="grid grid-cols-1 gap-3">
            {filtered.map(t => {
              const meta = CATEGORY_META[t.category];
              const isAdded = added.has(t.id);
              return (
                <div key={t.id} className={`p-4 rounded-xl border transition-all ${isAdded ? "border-emerald-900/40 bg-emerald-950/10" : "border-gray-800/50 bg-[#0d1827]/40 hover:border-purple-900/40"}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${meta.color}`}>
                          {isAr ? meta.labelAr : meta.labelEn}
                        </span>
                        <span className="text-sm font-bold text-white">{isAr ? t.titleAr : t.titleEn}</span>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-relaxed">{isAr ? t.bodyAr : t.bodyEn}</p>
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {t.tags.map(tag => (
                          <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-gray-800/50 text-gray-500 font-mono">#{tag}</span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => !isAdded && addTemplate(t)}
                      className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-all cursor-pointer border ${
                        isAdded
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 cursor-default"
                          : "bg-purple-500/10 border-purple-500/30 text-purple-400 hover:bg-purple-500/20"
                      }`}
                    >
                      {isAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-10 text-gray-600">
              {isAr ? "لا توجد قوالب مطابقة" : "No matching templates"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
