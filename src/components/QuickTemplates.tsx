import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const TEMPLATES = [
  {
    id: "fintech_lending",
    icon: "💰",
    color: "#00e5a0",
    systemType: "Fintech",
    nameAr: "منصة إقراض P2P ذكية",
    nameEn: "Smart P2P Lending Platform",
    descAr: "منصة تجمع أصحاب رأس المال بطالبي القروض الكبيرة والصغيرة ومتناهية الصغر",
    descEn: "P2P lending platform: microloans, mid-size & large loans, KYC/AML, credit scoring, escrow",
    intent: `A comprehensive Peer-to-Peer lending platform designed to connect capital owners (lenders/investors) with borrowers across three loan categories:

1. NANO/MICRO LOANS (500 EGP - 50,000 EGP): For individuals and micro-enterprises with fast approval (under 24 hours), minimal documentation, mobile-first application flow, and flexible weekly repayment schedules.

2. MID-SIZE LOANS (50,000 EGP - 2,000,000 EGP): For SMEs requiring business verification, financial statements analysis, guarantor system, and monthly installments over 12-60 months.

3. LARGE LOANS (2,000,000 EGP+): For corporations requiring full due diligence, collateral assessment, legal documentation, notarized contracts, and structured repayment.

CORE TECHNICAL REQUIREMENTS:
- Dual-sided marketplace: Lender dashboard with portfolio analytics + Borrower onboarding flow
- KYC/AML Compliance Engine: National ID verification (Egyptian NIDA), face liveness check, income verification, blacklist screening against CBE/FIU databases
- AI Credit Scoring System: Behavioral scoring (0-850 points) based on repayment history, income stability, social signals, and bank statement analysis
- Escrow Management: Multi-party escrow accounts, automated fund disbursement, and collection workflows
- Risk Assessment: Automated risk tiering (Green/Yellow/Red), dynamic interest rate calculation, and portfolio risk distribution
- Payment Gateway Integration: Fawry, Vodafone Cash, Etisalat Cash, InstaPay, bank transfers
- Regulatory Compliance: CBE (Central Bank of Egypt) lending regulations, FSA oversight, interest rate caps, reporting requirements
- Fraud Detection: Real-time transaction monitoring, device fingerprinting, velocity checks
- Legal Framework: Digital contract signing (DocuSign-compatible), loan agreement templates, collections escalation workflow
- Investor Features: Auto-invest algorithms, diversification rules, secondary market for loan trading, tax reporting
- Notification System: SMS + WhatsApp + Email for payment reminders, due dates, late payment escalation
- Admin Dashboard: Full operational control, manual review queues, compliance reporting, regulatory submission automation`,
  },
  {
    id: "marketplace",
    icon: "🛒",
    color: "#f59e0b",
    systemType: "Marketplace",
    nameAr: "منصة تجارية متكاملة",
    nameEn: "Multi-vendor Marketplace",
    descAr: "سوق إلكتروني يربط البائعين والمشترين مع نظام دفع وتقييمات",
    descEn: "E-commerce marketplace with multi-vendor support, payment splitting, and reviews",
    intent: "A multi-vendor e-commerce marketplace connecting sellers and buyers. Features: vendor onboarding, product catalog, dynamic pricing, split payments, escrow, dispute resolution, ratings and reviews, order tracking, and seller analytics dashboard.",
  },
  {
    id: "saas_erp",
    icon: "🏭",
    color: "#6366f1",
    systemType: "SaaS",
    nameAr: "نظام إدارة موارد المؤسسات",
    nameEn: "Enterprise ERP SaaS",
    descAr: "نظام ERP متكامل للشركات: مخازن، مالية، موارد بشرية",
    descEn: "Modular cloud ERP: inventory, accounting, HR, CRM, and reporting",
    intent: "A modular cloud-based ERP SaaS platform for SMEs covering: inventory management, double-entry accounting, payroll, HR management, CRM, purchase orders, multi-branch support, role-based access, and comprehensive financial reporting with audit trails.",
  },
  {
    id: "healthcare",
    icon: "🏥",
    color: "#10b981",
    systemType: "SaaS",
    nameAr: "منصة إدارة المستشفيات والعيادات",
    nameEn: "Healthcare Management System",
    descAr: "نظام إدارة المرضى والمواعيد والسجلات الطبية الإلكترونية",
    descEn: "Patient management, EMR, appointment booking, and telemedicine",
    intent: "A comprehensive healthcare platform for hospitals and clinics: patient registration, electronic medical records (EMR), appointment scheduling, prescription management, lab results, billing, insurance claims processing, telemedicine video consultations, and HIPAA/privacy compliance.",
  },
  {
    id: "realtime_logistics",
    icon: "🚚",
    color: "#f97316",
    systemType: "Marketplace",
    nameAr: "منصة لوجستيات وتتبع الشحنات",
    nameEn: "Real-Time Logistics Platform",
    descAr: "نظام إدارة الأسطول وتتبع الشحنات بخرائط تفاعلية حية",
    descEn: "Fleet management, live GPS tracking, route optimization, and delivery management",
    intent: "A real-time logistics platform with live GPS fleet tracking, dynamic route optimization, delivery order management, driver app, customer tracking portal, automated notifications, proof-of-delivery, warehouse management, and comprehensive analytics for delivery performance.",
  },
  {
    id: "edtech",
    icon: "🎓",
    color: "#8b5cf6",
    systemType: "SaaS",
    nameAr: "منصة تعليم إلكتروني تفاعلية",
    nameEn: "Interactive E-Learning Platform",
    descAr: "منصة تعليمية بمحتوى فيديو، اختبارات، وشهادات موثقة",
    descEn: "LMS with video courses, live sessions, quizzes, certifications, and progress tracking",
    intent: "A comprehensive e-learning management system with video course creation, live streaming sessions, interactive quizzes and assignments, progress tracking, certificate generation (blockchain-verified), gamification, peer discussion forums, instructor analytics, and subscription billing with cohort management.",
  },
  {
    id: "ai_platform",
    icon: "🤖",
    color: "#06b6d4",
    systemType: "AI System",
    nameAr: "منصة خدمات ذكاء اصطناعي",
    nameEn: "AI-as-a-Service Platform",
    descAr: "API للذكاء الاصطناعي: تحليل نصوص، صور، وتوليد محتوى",
    descEn: "Multi-model AI API platform with usage billing, rate limiting, and model routing",
    intent: "An AI-as-a-Service platform exposing multiple AI models via unified API: text generation, image analysis, document processing, and custom model fine-tuning. Features: usage-based billing, API key management, rate limiting, model routing, request/response logging, team workspaces, and a developer playground.",
  },
  {
    id: "prop_tech",
    icon: "🏘️",
    color: "#ec4899",
    systemType: "Marketplace",
    nameAr: "منصة عقارية ذكية",
    nameEn: "Smart Real Estate Platform",
    descAr: "منصة بيع وإيجار عقارات مع تقييم ذكي وجولات افتراضية",
    descEn: "Property listing, smart valuation, virtual tours, mortgage calculator, and agent CRM",
    intent: "A comprehensive real estate platform with property listings (buy/rent/sell), AI-powered property valuation, virtual 360° tours, mortgage calculator, agent CRM, lead management, contract management, payment escrow for transactions, neighborhood analytics, and integrated KYC for buyer verification.",
  },
];

interface QuickTemplatesProps {
  locale: "ar" | "en";
  onSelect: (template: { name: string; systemType: string; intent: string }) => void;
  onClose: () => void;
}

export function QuickTemplates({ locale, onSelect, onClose }: QuickTemplatesProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (t: typeof TEMPLATES[0]) => {
    setSelected(t.id);
    setTimeout(() => {
      onSelect({
        name: locale === "ar" ? t.nameAr : t.nameEn,
        systemType: t.systemType,
        intent: t.intent,
      });
      onClose();
    }, 300);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)" }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative w-full max-w-4xl mx-4 rounded-2xl overflow-hidden"
          style={{ background: "linear-gradient(135deg,#0e1422 0%,#0a0d14 100%)", border: "1px solid rgba(0,229,160,0.18)", maxHeight: "90vh" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid rgba(0,229,160,0.1)" }}>
            <div>
              <h2 style={{ color: "#00e5a0", fontSize: 18, fontWeight: 700, fontFamily: "Tajawal,sans-serif" }}>
                {locale === "ar" ? "⚡ قوالب سريعة" : "⚡ Quick Templates"}
              </h2>
              <p style={{ color: "#4a7c6b", fontSize: 12, marginTop: 2, fontFamily: "Tajawal,sans-serif" }}>
                {locale === "ar" ? "اختر قالباً لبدء المشروع فوراً" : "Select a template to start instantly"}
              </p>
            </div>
            <button
              onClick={onClose}
              style={{ background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", color: "#aaa", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Grid */}
          <div style={{ overflowY: "auto", maxHeight: "calc(90vh - 80px)", padding: "20px 24px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 12 }}>
              {TEMPLATES.map((t) => (
                <motion.button
                  key={t.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelect(t)}
                  onMouseEnter={() => setHovered(t.id)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    background: selected === t.id
                      ? `linear-gradient(135deg,${t.color}22,${t.color}11)`
                      : hovered === t.id
                        ? "rgba(255,255,255,0.06)"
                        : "rgba(255,255,255,0.03)",
                    border: `1px solid ${selected === t.id || hovered === t.id ? t.color + "55" : "rgba(255,255,255,0.07)"}`,
                    borderRadius: 12,
                    padding: "14px 16px",
                    cursor: "pointer",
                    textAlign: locale === "ar" ? "right" : "left",
                    transition: "all 0.2s ease",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {selected === t.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      style={{ position: "absolute", inset: 0, background: `${t.color}15`, borderRadius: 12 }}
                    />
                  )}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <span style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>{t.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ color: t.color, fontSize: 13, fontWeight: 700, fontFamily: "Tajawal,sans-serif" }}>
                          {locale === "ar" ? t.nameAr : t.nameEn}
                        </span>
                        <span style={{ background: t.color + "22", color: t.color, fontSize: 10, padding: "2px 6px", borderRadius: 4, fontWeight: 600 }}>
                          {t.systemType}
                        </span>
                      </div>
                      <p style={{ color: "#8ca89c", fontSize: 11, lineHeight: 1.5, margin: 0, fontFamily: "Tajawal,sans-serif" }}>
                        {locale === "ar" ? t.descAr : t.descEn}
                      </p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
