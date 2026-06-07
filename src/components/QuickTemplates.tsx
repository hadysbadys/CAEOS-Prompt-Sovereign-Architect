import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search } from "lucide-react";

// ─── 20 TEMPLATES IN 5 CATEGORIES ─────────────────────────────────────────────
const TEMPLATES = [
  // ── FINTECH ───────────────────────────────────────────────────────────────
  {
    id: "fintech_lending", icon: "💰", color: "#00e5a0", category: "Fintech",
    nameAr: "منصة إقراض P2P ذكية", nameEn: "Smart P2P Lending Platform",
    descAr: "منصة تجمع المقرضين بالمقترضين: قروض صغيرة وكبيرة مع KYC/AML وتسجيل ائتماني",
    descEn: "P2P lending: microloans, mid-size & large loans, KYC/AML, AI credit scoring, escrow",
    systemType: "Fintech",
    intent: `A comprehensive Peer-to-Peer lending platform connecting capital owners (lenders/investors) with borrowers across three loan tiers: (1) NANO/MICRO (up to 50,000 EGP) — fast 24h approval, minimal docs, mobile-first, weekly repayments; (2) MID-SIZE (50K-2M EGP) — SME verification, guarantor system, 12-60 month terms; (3) LARGE (2M+ EGP) — full due diligence, collateral, notarized contracts.

TECHNICAL CORE:
- KYC/AML Engine: National ID (NIDA), face liveness, income verification, CBE/FIU blacklist
- AI Credit Scoring (0-850): repayment history, income stability, bank statement analysis
- Escrow Management: multi-party accounts, automated disbursement, collections workflow
- Risk Tiering: Green/Yellow/Red automated assessment, dynamic interest rates
- Payment Gateways: Fawry, Vodafone Cash, InstaPay, bank transfer
- CBE Regulatory Compliance: interest caps, reporting, FSA oversight
- Fraud Detection: real-time monitoring, device fingerprinting, velocity checks
- Digital contracts, investor auto-invest, secondary market loan trading
- Notification: SMS + WhatsApp + Email for payment reminders and escalation`,
  },
  {
    id: "digital_wallet", icon: "💳", color: "#06b6d4", category: "Fintech",
    nameAr: "محفظة رقمية ونظام مدفوعات", nameEn: "Digital Wallet & Payment System",
    descAr: "محفظة رقمية بتحويلات فورية وفواتير ومتابعة مصروف مع تشفير AES-256",
    descEn: "Digital wallet with instant transfers, bill pay, FX, AES-256 encryption, PCI-DSS",
    systemType: "SaaS",
    intent: "A FinTech digital wallet platform supporting peer-to-peer transfers, bill payment, FX trading. ACID transactions with double-entry ledger, KYC identity verification, immutable audit trail, customizable daily limits per tier, AES-256 encryption, PCI-DSS compliance, real-time fraud detection, multi-currency support, and instant notifications.",
  },
  {
    id: "insurance_platform", icon: "🛡️", color: "#8b5cf6", category: "Fintech",
    nameAr: "منصة تأمين رقمي ذكي", nameEn: "Smart Digital Insurance Platform",
    descAr: "منصة تأمين بحساب قسط ذكي ومطالبات إلكترونية وإعادة تأمين",
    descEn: "Digital insurance: AI premium calculation, e-claims, reinsurance, regulatory compliance",
    systemType: "SaaS",
    intent: "A digital insurance platform with AI-powered premium calculation engine, policy management, electronic claims processing with document OCR, reinsurance integration, actuarial analytics dashboard, payment automation, fraud detection for claims, regulatory compliance module, and broker/agent portal with commission tracking.",
  },
  {
    id: "investment_platform", icon: "📈", color: "#f59e0b", category: "Fintech",
    nameAr: "منصة استثمار وإدارة محافظ مالية", nameEn: "Investment & Portfolio Management",
    descAr: "منصة استثمار بمحافظ متنوعة وتحليل مخاطر وتقارير ضريبية",
    descEn: "Investment platform with portfolio diversification, risk analysis, robo-advisor, tax reporting",
    systemType: "SaaS",
    intent: "An investment and wealth management platform with multi-asset portfolio tracking, robo-advisor for auto-rebalancing, risk tolerance assessment, regulatory KYC/AML, tax report generation, market data feeds integration, transaction history with audit trail, and client-advisor portal with communication tools.",
  },
  // ── E-COMMERCE ────────────────────────────────────────────────────────────
  {
    id: "marketplace", icon: "🛒", color: "#f97316", category: "E-Commerce",
    nameAr: "منصة سوق متعدد البائعين", nameEn: "Multi-Vendor Marketplace",
    descAr: "سوق إلكتروني بنظام بائعين متعدد وتقسيم مدفوعات ونظام تقييمات",
    descEn: "Multi-vendor e-commerce with split payments, escrow, dispute resolution, seller analytics",
    systemType: "Marketplace",
    intent: "A multi-vendor e-commerce marketplace with vendor onboarding and verification, product catalog with variants, dynamic pricing engine, Stripe split payments with escrow, automated commission calculation, dispute resolution workflow, buyer/seller ratings, order tracking, inventory alerts, SEO optimization, and comprehensive analytics dashboard.",
  },
  {
    id: "dropshipping", icon: "📦", color: "#ec4899", category: "E-Commerce",
    nameAr: "منصة دروبشيبينج ذكية", nameEn: "AI-Powered Dropshipping Platform",
    descAr: "منصة دروبشيبينج بربط موردين تلقائي وتتبع شحنات وتسعير ديناميكي",
    descEn: "Dropshipping platform with supplier sync, dynamic pricing, automated order routing",
    systemType: "E-Commerce",
    intent: "A dropshipping platform with automated supplier catalog sync (AliExpress/local), AI-powered dynamic pricing, automated order routing to suppliers, real-time shipment tracking, profit margin calculator, store builder, Facebook/TikTok ads integration, inventory alerts, and returns management system.",
  },
  {
    id: "food_delivery", icon: "🍕", color: "#ef4444", category: "E-Commerce",
    nameAr: "منصة توصيل طعام ذكية", nameEn: "Smart Food Delivery Platform",
    descAr: "منصة توصيل طعام بتتبع GPS وجداول وقت فعلي وتكامل مطاعم",
    descEn: "Food delivery with live GPS, real-time order management, restaurant integration, driver app",
    systemType: "Marketplace",
    intent: "A food delivery platform with restaurant onboarding and menu management, real-time GPS order tracking for customers, dynamic delivery routing algorithm, driver mobile app, smart order batching, estimated delivery time engine, surge pricing, restaurant analytics, loyalty points system, and multi-zone city operations.",
  },
  // ── HEALTHCARE ────────────────────────────────────────────────────────────
  {
    id: "hospital_mgmt", icon: "🏥", color: "#10b981", category: "Healthcare",
    nameAr: "نظام إدارة مستشفيات شامل", nameEn: "Comprehensive Hospital Management",
    descAr: "نظام مستشفى: سجلات طبية إلكترونية، مواعيد، مخزون أدوية، HIPAA",
    descEn: "Full HMS: EMR, appointments, pharmacy inventory, billing, HIPAA compliance, audit trails",
    systemType: "Internal Tool",
    intent: "Comprehensive hospital management system with electronic health records (full patient history), appointment scheduling with doctor conflict detection, pharmaceutical inventory with expiry alerts, billing and insurance claims integration, strict RBAC (Doctor/Nurse/Admin/Patient), HIPAA-compliant encryption, audit trails for every medical action, lab results integration, and statistical KPI dashboard.",
  },
  {
    id: "telemedicine", icon: "📱", color: "#06b6d4", category: "Healthcare",
    nameAr: "منصة طب عن بُعد وتشاور طبي", nameEn: "Telemedicine & Remote Consultation",
    descAr: "منصة تطبيب عن بُعد بمكالمات فيديو مشفرة ووصفات إلكترونية وملف مريض",
    descEn: "Telemedicine with encrypted video, e-prescriptions, patient records, doctor scheduling",
    systemType: "SaaS",
    intent: "A telemedicine platform with encrypted video/audio consultations (WebRTC), doctor availability scheduling, digital prescription generation, patient health records (PHR), insurance verification, appointment booking with queue management, multi-specialty support, follow-up care tracking, emergency escalation protocol, and compliance with healthcare privacy regulations.",
  },
  // ── GOVTECH ───────────────────────────────────────────────────────────────
  {
    id: "gov_portal", icon: "🏛️", color: "#a855f7", category: "GovTech",
    nameAr: "بوابة خدمات حكومية إلكترونية", nameEn: "E-Government Services Portal",
    descAr: "بوابة حكومية بخدمات موحدة ومصادقة وطنية وتتبع طلبات وأرشفة",
    descEn: "E-gov portal with national ID auth, unified services, request tracking, digital archiving",
    systemType: "Internal Tool",
    intent: "An e-government services portal with national identity authentication (digital ID), unified service catalog (permits, licenses, certificates), application tracking with status notifications, document digital archiving with tamper-proof audit log, citizen feedback system, multi-channel support (web/mobile/kiosk), multi-department integration via APIs, SLA monitoring dashboard, and accessibility compliance.",
  },
  {
    id: "procurement", icon: "📋", color: "#14b8a6", category: "GovTech",
    nameAr: "نظام مناقصات وعطاءات حكومية", nameEn: "Government Procurement & Tenders",
    descAr: "نظام مناقصات بعروض مشفرة وتقييم آلي وشفافية كاملة",
    descEn: "Procurement system with sealed bids, automated scoring, conflict-of-interest checks",
    systemType: "Internal Tool",
    intent: "A government procurement and tendering system with digitally sealed bid submission (time-stamped and encrypted), automated eligibility screening, multi-criteria scoring engine, conflict-of-interest detection, vendor prequalification database, procurement audit trail, published results transparency module, supplier portal, and integration with national treasury systems.",
  },
  // ── STARTUP / SAAS ────────────────────────────────────────────────────────
  {
    id: "saas_erp", icon: "🏭", color: "#6366f1", category: "SaaS/Startup",
    nameAr: "نظام ERP سحابي للشركات", nameEn: "Cloud ERP for SMEs",
    descAr: "ERP متكامل: مخازن، محاسبة، موارد بشرية، CRM بنظام multi-tenant",
    descEn: "Modular cloud ERP: inventory, accounting, HR, CRM, multi-tenant, role-based access",
    systemType: "SaaS",
    intent: "A modular cloud-based ERP SaaS for SMEs with multi-tenant architecture: inventory management with barcode scanning, double-entry accounting with automated reconciliation, payroll and HR management, CRM with pipeline tracking, purchase order workflow, multi-branch support, role-based access control, white-label customization per tenant, and comprehensive financial reporting with export to Excel/PDF.",
  },
  {
    id: "ai_saas", icon: "🤖", color: "#06b6d4", category: "SaaS/Startup",
    nameAr: "منصة AI كخدمة (AIaaS)", nameEn: "AI-as-a-Service Platform",
    descAr: "منصة AI بـ APIs متعددة النماذج وفوترة الاستخدام ولوحة تحكم المطور",
    descEn: "Multi-model AI API platform with usage billing, rate limiting, playground, model routing",
    systemType: "AI System",
    intent: "An AI-as-a-Service platform exposing multiple AI models via unified API: text generation, image analysis, document processing, and custom model fine-tuning. Features: usage-based billing per token/request, API key management with scopes, intelligent rate limiting, request/response logging, model routing based on task type, team workspaces with spending limits, and a developer playground with streaming support.",
  },
  {
    id: "edtech", icon: "🎓", color: "#f59e0b", category: "SaaS/Startup",
    nameAr: "منصة تعليم إلكتروني وإدارة تعلّم", nameEn: "LMS & E-Learning Platform",
    descAr: "منصة LMS بدورات فيديو وشهادات بلوكشين واشتراكات وتحليلات",
    descEn: "LMS: video courses, blockchain certificates, live sessions, gamification, subscription billing",
    systemType: "SaaS",
    intent: "A comprehensive e-learning management system with video course creation, live streaming sessions, interactive quizzes with auto-grading, progress tracking per lesson, verifiable digital certificates (QR + blockchain hash), gamification (points, badges, leaderboard), peer discussion forums, instructor analytics, cohort management, Stripe subscription billing (monthly/annual), and DRM content protection.",
  },
  {
    id: "prop_tech", icon: "🏘️", color: "#ec4899", category: "SaaS/Startup",
    nameAr: "منصة عقارية ذكية بتقييم AI", nameEn: "Smart Real Estate Platform",
    descAr: "منصة عقارات بتقييم ذكي وجولات افتراضية 360° وإدارة عقود",
    descEn: "Real estate platform with AI valuation, 360° virtual tours, mortgage calculator, KYC",
    systemType: "Marketplace",
    intent: "A comprehensive real estate platform with property listings (buy/rent/sell), AI-powered property valuation model, 360° virtual tour integration, mortgage calculator with bank comparison, agent CRM and lead management, digital contract management with e-signature, payment escrow for transactions, neighborhood analytics, KYC for buyer verification, and developer project microsite builder.",
  },
  {
    id: "logistics", icon: "🚚", color: "#f97316", category: "SaaS/Startup",
    nameAr: "منصة لوجستيات وتتبع شحنات حي", nameEn: "Real-Time Logistics & Fleet",
    descAr: "منصة لوجستية بتتبع GPS حي وتحسين مسارات وإدارة أسطول",
    descEn: "Logistics platform: live GPS tracking, route optimization, driver app, proof-of-delivery",
    systemType: "Marketplace",
    intent: "A real-time logistics platform with live GPS fleet tracking, dynamic route optimization using Dijkstra/Google Maps API, delivery order management from multiple clients, driver mobile app with navigation, customer tracking portal, automated SMS/push notifications, proof-of-delivery (photo + signature), warehouse management module, SLA monitoring, and comprehensive delivery analytics.",
  },
  {
    id: "hr_platform", icon: "👥", color: "#14b8a6", category: "SaaS/Startup",
    nameAr: "نظام إدارة الموارد البشرية والرواتب", nameEn: "HR & Payroll Management System",
    descAr: "نظام HR شامل بمسيرة رواتب وإجازات وتقييم أداء وتوظيف",
    descEn: "Full HR platform: payroll automation, leave management, performance reviews, recruitment",
    systemType: "Internal Tool",
    intent: "A comprehensive HR and payroll management system with employee onboarding workflow, automated payroll calculation (deductions, taxes, allowances), leave and attendance management with biometric integration, performance review cycles (360-degree), recruitment ATS with job posting to LinkedIn/Bayt, training management, org chart builder, HR analytics, and multi-currency support for international teams.",
  },
  {
    id: "crm_platform", icon: "🎯", color: "#a855f7", category: "SaaS/Startup",
    nameAr: "نظام CRM وإدارة علاقات العملاء", nameEn: "CRM & Sales Pipeline Platform",
    descAr: "CRM بإدارة خطوط المبيعات والعملاء المتوقعين والتحليلات والأتمتة",
    descEn: "CRM with sales pipeline, lead scoring, email automation, analytics, team collaboration",
    systemType: "SaaS",
    intent: "A CRM and sales management platform with visual pipeline (Kanban), AI-powered lead scoring, email/SMS campaign automation, contact and company management, deal tracking with forecasting, task management and calendar, team performance analytics, integration with WhatsApp Business / email providers, custom fields and forms, and API for third-party integrations.",
  },
  {
    id: "enterprise_collab", icon: "🔐", color: "#ef4444", category: "SaaS/Startup",
    nameAr: "بوابة التعاون المؤسسي المشفر", nameEn: "Encrypted Enterprise Collaboration",
    descAr: "نظام تعاون داخلي بمراسلة مشفرة E2E وصلاحيات صارمة وتكامل Active Directory",
    descEn: "Enterprise collaboration: E2E encrypted messaging, file sharing, RBAC, AD/LDAP, 2FA",
    systemType: "Internal Tool",
    intent: "Enterprise internal collaboration system with end-to-end encrypted messaging (Signal Protocol), file sharing with automatic malware scanning, permission-gated discussion rooms, complete activity audit log, Active Directory/LDAP integration, mandatory 2FA (TOTP), granular RBAC (Super Admin/Admin/Manager/User/Guest), automatic session expiry, data residency compliance, and on-premise deployment option.",
  },
  {
    id: "iot_platform", icon: "🌐", color: "#00e5a0", category: "SaaS/Startup",
    nameAr: "منصة إنترنت الأشياء وإدارة الأجهزة", nameEn: "IoT Device Management Platform",
    descAr: "منصة IoT بإدارة أجهزة وبيانات حية وتنبيهات ذكية وأتمتة",
    descEn: "IoT platform: device fleet management, real-time telemetry, MQTT, alerts, OTA updates",
    systemType: "API Platform",
    intent: "An IoT device management platform supporting thousands of connected devices: MQTT/WebSocket message broker, real-time telemetry data pipeline, device registry with fleet management, OTA firmware update system, intelligent alerting with anomaly detection, time-series data storage, REST and GraphQL APIs for device commands, role-based access per device group, data export, and interactive monitoring dashboard.",
  },
];

const CATEGORIES = ["الكل/All", "Fintech", "E-Commerce", "Healthcare", "GovTech", "SaaS/Startup"];

interface QuickTemplatesProps {
  locale: "ar" | "en";
  onSelect: (template: { name: string; systemType: string; intent: string }) => void;
  onClose: () => void;
}

export function QuickTemplates({ locale, onSelect, onClose }: QuickTemplatesProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("الكل/All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return TEMPLATES.filter(t => {
      const matchCat = activeCategory === "الكل/All" || t.category === activeCategory;
      if (!q) return matchCat;
      const matchSearch = [t.nameAr, t.nameEn, t.descAr, t.descEn, t.category].some(s => s.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [activeCategory, search]);

  const handleSelect = (t: typeof TEMPLATES[0]) => {
    setSelected(t.id);
    setTimeout(() => {
      onSelect({ name: locale === "ar" ? t.nameAr : t.nameEn, systemType: t.systemType, intent: t.intent });
      onClose();
    }, 280);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: "rgba(0,0,0,0.78)", backdropFilter: "blur(8px)" }}
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
          className="relative w-full mx-4 rounded-2xl overflow-hidden flex flex-col"
          style={{ maxWidth: 880, maxHeight: "90vh", background: "linear-gradient(145deg,#0e1422 0%,#080c14 100%)", border: "1px solid rgba(0,229,160,0.18)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 shrink-0" style={{ borderBottom: "1px solid rgba(0,229,160,0.1)" }}>
            <div>
              <h2 style={{ color: "#00e5a0", fontSize: 18, fontWeight: 800, fontFamily: "Tajawal,sans-serif" }}>
                {locale === "ar" ? "🌌 مكتبة القوالب — 20 قالباً في 5 فئات" : "🌌 Template Galaxy — 20 Templates in 5 Categories"}
              </h2>
              <p style={{ color: "#4a7c6b", fontSize: 11, marginTop: 2, fontFamily: "Tajawal,sans-serif" }}>
                {locale === "ar" ? "اختر قالباً لبدء خط الأنابيب الدستوري فوراً" : "Choose a template to launch the constitutional pipeline instantly"}
              </p>
            </div>
            <button
              onClick={onClose}
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, width: 32, height: 32, cursor: "pointer", color: "#888", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Search + Category Filters */}
          <div className="px-6 py-3 shrink-0 space-y-3" style={{ borderBottom: "1px solid rgba(0,229,160,0.06)" }}>
            {/* Search */}
            <div style={{ position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#4a7c6b", pointerEvents: "none" }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={locale === "ar" ? "ابحث في القوالب..." : "Search templates..."}
                style={{
                  width: "100%", padding: "8px 12px 8px 34px", background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(0,229,160,0.15)", borderRadius: 8, color: "#e2e8f0",
                  fontSize: 12, fontFamily: "Tajawal,sans-serif", outline: "none", boxSizing: "border-box",
                  direction: locale === "ar" ? "rtl" : "ltr",
                }}
              />
            </div>
            {/* Category pills */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {CATEGORIES.map(cat => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    style={{
                      padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                      cursor: "pointer", transition: "all 0.2s",
                      background: active ? "rgba(0,229,160,0.15)" : "rgba(255,255,255,0.04)",
                      border: active ? "1px solid rgba(0,229,160,0.4)" : "1px solid rgba(255,255,255,0.08)",
                      color: active ? "#00e5a0" : "#6b8c7a",
                      fontFamily: "Tajawal,sans-serif",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
              <span style={{ marginRight: "auto", color: "#3a5a4a", fontSize: 11, alignSelf: "center", fontFamily: "monospace" }}>
                {filtered.length} {locale === "ar" ? "قالب" : "templates"}
              </span>
            </div>
          </div>

          {/* Grid */}
          <div style={{ overflowY: "auto", flex: 1, padding: "16px 24px 24px" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory + search}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 10 }}
              >
                {filtered.map(t => (
                  <motion.button
                    key={t.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleSelect(t)}
                    onMouseEnter={() => setHovered(t.id)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      background: selected === t.id
                        ? `linear-gradient(135deg,${t.color}22,${t.color}10)`
                        : hovered === t.id ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.028)",
                      border: `1px solid ${selected === t.id || hovered === t.id ? t.color + "55" : "rgba(255,255,255,0.07)"}`,
                      borderRadius: 12, padding: "13px 15px", cursor: "pointer",
                      textAlign: locale === "ar" ? "right" : "left",
                      transition: "all 0.18s ease", position: "relative", overflow: "hidden",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                      <span style={{ fontSize: 26, lineHeight: 1, flexShrink: 0 }}>{t.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 4 }}>
                          <span style={{ color: t.color, fontSize: 12, fontWeight: 700, fontFamily: "Tajawal,sans-serif", textAlign: "right" }}>
                            {locale === "ar" ? t.nameAr : t.nameEn}
                          </span>
                          <span style={{ background: t.color + "22", color: t.color, fontSize: 9, padding: "2px 6px", borderRadius: 4, fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0 }}>
                            {t.systemType}
                          </span>
                        </div>
                        <p style={{ color: "#7a9a8a", fontSize: 11, lineHeight: 1.5, margin: 0, fontFamily: "Tajawal,sans-serif" }}>
                          {locale === "ar" ? t.descAr : t.descEn}
                        </p>
                      </div>
                    </div>
                    {selected === t.id && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{ position: "absolute", inset: 0, background: `${t.color}12`, borderRadius: 12 }}
                      />
                    )}
                  </motion.button>
                ))}
                {filtered.length === 0 && (
                  <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "40px 20px", color: "#3a5a4a" }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
                    <p style={{ fontFamily: "Tajawal,sans-serif", fontSize: 14 }}>
                      {locale === "ar" ? "لا توجد نتائج — جرب كلمة بحث مختلفة" : "No results — try a different search term"}
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
