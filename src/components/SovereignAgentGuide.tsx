import React, { useState } from "react";
import { Sparkles, Terminal, Copy, Check, ArrowUpRight, HelpCircle, Shield, Sliders } from "lucide-react";

interface SovereignAgentGuideProps {
  locale: "ar" | "en";
}

interface AgentOption {
  name: string;
  url: string;
  type: string;
  descAr: string;
  descEn: string;
  workflowAr: string;
  workflowEn: string;
  badge: string;
  efficiencyScore: number;
}

export const SovereignAgentGuide: React.FC<SovereignAgentGuideProps> = ({ locale }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const agents: AgentOption[] = [
    {
      name: "Cursor AI",
      url: "https://www.cursor.com/",
      type: "Editor IDE",
      descAr: "محرر الأكواد الذكي الأكثر استقراراً وقوة للتطوير والمزامنة الكاملة للملفات.",
      descEn: "The premier AI-first code editor designed for smooth multi-file full-stack production synthesis.",
      workflowAr: "قم بحفظ ملف الـ SYSTEM_ARCH_PLAN.md داخل مجلد المشروع الرئيسي. عند طلب تعديل ميزات جديدة، استخدم الاختصار (Cmd+I) واكتب في المقدمة '@SYSTEM_ARCH_PLAN.md التزم بحدود الدستور والطبقات المعزولة دون أي انحراف عن المعمارية المعتمدة'.",
      workflowEn: "Place SYSTEM_ARCH_PLAN.md at your root workspace directory. Start Compose mode (Cmd+I), reference @SYSTEM_ARCH_PLAN.md, and instruct Cursor: 'Adhere 100% to this signed architecture. Do not skip the Safety Filter Gateway or initiate raw DB calls inside views.'",
      badge: "Highly Recommended for Full-Stack",
      efficiencyScore: 98
    },
    {
      name: "Cline / Roo Code",
      url: "https://github.com/cline/cline",
      type: "Local Agent VS-Code",
      descAr: "وكيل برمجي مفتوح المصدر داخل VS Code مع صلاحيات قراءة وتنفيذ أوامر تجميع حية بحصانة أمنية.",
      descEn: "Autonomous coding agent in VS Code providing strict execution, file editing, and local compiler tests.",
      workflowAr: "قم بنسخ محتوى ملف SOVEREIGN_MASTER_PROMPT.txt وضعه بالكامل داخل حقل 'Custom Instructions' الخاص بـ Cline لبرمجة سلوكه الداخلي ومنعه من التشتت أو كتابة أكواد عشوائية.",
      workflowEn: "Copy the entire SOVEREIGN_MASTER_PROMPT.txt content and paste it inside Cline's 'Custom Instructions' panel. This restricts its logic boundaries strictly to the signed constitution, preventing silent syntax drift.",
      badge: "Best for Local Direct Execution",
      efficiencyScore: 95
    },
    {
      name: "Windsurf Selector",
      url: "https://codeium.com/windsurf",
      type: "Flow-State IDE",
      descAr: "محرر متقدم يبني سياقاً حياً مستمراً للمشروع بالاعتماد على نموذج الفهم الإدراكي لتتبع العلاقات المعقدة.",
      descEn: "Agentic IDE focused on maintaining continuous, deep context over complex workspace relations dynamically.",
      workflowAr: "أطعم المحرك ملف الدستور المعماري وقوانينه الأربعة، وحُثّه على تشغيل بوابات الفحص والتصفية بشكل مسبق قبل بناء أي مسار API جديد.",
      workflowEn: "Inject the generated architectural laws directly into Windsurf's active context window to ensure it automatically routes new payload controllers safely through the certified SafetyGuard boundaries.",
      badge: "Best for Deep Context Reasoning",
      efficiencyScore: 92
    }
  ];

  const systemPromptTemplate = `[SYSTEM ARCHITECTURE RULE - IMPOSED BY CAEOS DESIGN SEALS]
You MUST inspect and strictly follow the architecture defined in SYSTEM_ARCH_PLAN.md.
1. Separation of Concerns: BANNED direct SQL, database queries, or domain logical rules inside React UI view files.
2. Safety Gateway proxy: Force all client requests through designated proxy logic (SafetyGuard / sanitizers).
3. Do NOT rewrite robust structured files for tiny single-line alterations (use point patches).
Violation of these restrictions voids the audit pipeline status. Ensure you maintain full ACID transactions integrity.`;

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(systemPromptTemplate);
    setCopiedIndex(99);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="bg-[#050812]/80 border border-emerald-950/40 rounded-xl p-5 space-y-6 shadow-2xl" id="sovereign_agent_guide_section">
      
      {/* Visual Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-emerald-950/20 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-bold text-white font-mono">
              {locale === "ar" ? "دليل التمكين والتنفيذ الفيزيائي عبر الوكلاء السياديين" : "Physical Realization & Sovereign Agent Deployment"}
            </h3>
          </div>
          <p className="text-[11px] text-gray-400 font-sans max-w-2xl leading-relaxed">
            {locale === "ar" 
              ? "لتفادي تخبط الكود البرمجي وعشوائية الذكاء الاصطناعي عند الاستعانة بعدة وكلاء مستقلين، نوصي باستخدام هذه النظم والوكلاء لإخراج الدستور الهندسي الحالي إلى نظام فيزيائي مكتمل المواصفات وبسرعة خارقة."
              : "By establishing strict compliance guidelines, you prevent divergent thinking and programming chaos when multiple AI models act on a single repo. Use these tools to instantly synthesize this constitution."
            }
          </p>
        </div>

        {/* Quick Config Clip */}
        <button
          onClick={handleCopyPrompt}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/20 hover:border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-[10px] font-mono transition-all active:scale-95 cursor-pointer ml-auto"
        >
          {copiedIndex === 99 ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{locale === "ar" ? "نسخ موجه التوجيه العام" : "Copy Global Agent Guard Prompt"}</span>
        </button>
      </div>

      {/* Grid of Recommended Agents */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {agents.map((agent, index) => (
          <div 
            key={index} 
            className="bg-black/45 border border-emerald-950/20 hover:border-emerald-500/25 p-4 rounded-xl flex flex-col justify-between space-y-4 transition-all hover:translate-y-[-2px] relative group"
          >
            {/* Top Row details */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[8px] uppercase tracking-wider font-mono text-gray-500 bg-[#090e19] px-2 py-0.5 rounded border border-emerald-950/45">
                  {agent.type}
                </span>
                <span className="text-[9px] text-emerald-400 font-bold bg-emerald-950/40 px-1.5 rounded font-mono">
                  {agent.badge}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white font-mono flex items-center gap-1.5">
                <span>{agent.name}</span>
                <a 
                  href={agent.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-block p-1 rounded hover:bg-zinc-950 text-gray-500 hover:text-emerald-400 transition-all"
                  title={locale === "ar" ? "رابط مباشر" : "Direct Site Link"}
                >
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </h4>

              <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                {locale === "ar" ? agent.descAr : agent.descEn}
              </p>
            </div>

            {/* Workflow steps specific */}
            <div className="pt-3 border-t border-emerald-950/15 space-y-1.5">
              <span className="text-[9px] text-emerald-500/60 font-mono uppercase tracking-widest block font-bold">
                {locale === "ar" ? "سير العمل الذهبي ومكان الحقن:" : "Golden Workflow & Insertion:"}
              </span>
              <p className="text-[11px] text-gray-300 font-sans leading-relaxed bg-[#03050a]/40 p-2.5 rounded border border-emerald-950/10">
                {locale === "ar" ? agent.workflowAr : agent.workflowEn}
              </p>
            </div>
            
            {/* Efficiency score index */}
            <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 pt-2">
              <span>EST. CONFORMANCE</span>
              <span className="text-emerald-400 font-bold">{agent.efficiencyScore}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Deep Scientific Analysis Box: Avoiding Multi-Agent Drift */}
      <div className="bg-emerald-950/5 border border-emerald-500/10 p-4 rounded-xl space-y-3">
        <h4 className="text-xs font-bold text-emerald-300 font-mono flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-400" />
          <span>{locale === "ar" ? "التحليل العلمي: صد تضارب الفلسفات البرمجية للـ Multi-Agents" : "Engineering Audit: Preventing Multi-Agent Philosophical Drift"}
          </span>
        </h4>
        <div className="text-[11px] text-gray-300 leading-relaxed font-sans space-y-2">
          <p>
            {locale === "ar"
              ? "المشكلة الكبرى في التطوير القائم على الذكاء الاصطناعي هي 'التشتت الفلسفي'. عندما يعمل وكيلان منفصلان على نفس المستودع، يعمد أحدهما إلى استيراد دوال معينة ثم يعيد الآخر هيكلتها بفلسفة مختلفة، مما يؤدي إلى تضخم حجم الأكواد وتعاطله تلقائيًا."
              : "The primary point of failure in multi-agent workflows is 'Philosophical Drift.' When independent agents write code consecutively, one will style with certain conventions while the next refactors elements blindly, ballooning bundle weights and introducing silent circular dependencies."
            }
          </p>
          <p>
            {locale === "ar"
              ? "الدستور الهندسي المولد اليوم (SYSTEM_ARCH_PLAN.md) هو 'سلطة القرار الموحدة'. إن إجبار الوكيل على فحص هذا الدستور يحول دوره من 'مصمم عشوائي يفرد فكرته' إلى 'منفذ مطيع ذي كفاءة خارقة'، محققاً أقصى سرعة مستهدفة مع أمان مطلق للأصول والحدود الهيكلية."
              : "Our compiled blueprint (SYSTEM_ARCH_PLAN.md) serves as the 'Single Source of Architectural Truth'. Forcing any agent to cross-verify mutations against this file transforms their role from an uncontrolled creative designer to a highly focused compliance compiler. This guarantees pristine code synthesis regardless of the tool used."
            }
          </p>
        </div>
      </div>
    </div>
  );
};
