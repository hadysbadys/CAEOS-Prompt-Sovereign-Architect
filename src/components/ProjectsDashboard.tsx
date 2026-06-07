import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Trash2, Download, FolderOpen, LayoutGrid, List,
  Calendar, Tag, FileText, Shield, Code2, BarChart3,
  Plus, ArrowRight, Clock, Database, ChevronDown, X
} from "lucide-react";

interface Project {
  id?: string;
  name: string;
  type: string;
  intent?: string;
  timestamp?: string;
  constitution?: any;
  blueprint?: any;
  forecast?: any;
}

interface ProjectsDashboardProps {
  projects: Project[];
  locale: "ar" | "en";
  onLoadProject: (proj: Project) => void;
  onDeleteProject: (id: string, name: string) => void;
  onClearAll: () => void;
  onNewProject: () => void;
}

const TYPE_COLORS: Record<string, string> = {
  Marketplace: "#f59e0b",
  SaaS: "#6366f1",
  "Mobile App": "#06b6d4",
  "Real-Time": "#10b981",
  Fintech: "#00e5a0",
  AI: "#a855f7",
  default: "#64748b",
};

const TYPE_ICONS: Record<string, string> = {
  Marketplace: "🛒", SaaS: "☁️", "Mobile App": "📱",
  "Real-Time": "⚡", Fintech: "💰", AI: "🤖",
  Healthcare: "🏥", Logistics: "🚚", EdTech: "🎓", default: "🏗️",
};

export function ProjectsDashboard({
  projects, locale, onLoadProject, onDeleteProject, onClearAll, onNewProject
}: ProjectsDashboardProps) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "az">("newest");
  const [filterType, setFilterType] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const types = useMemo(() => {
    const all = Array.from(new Set(projects.map(p => p.type).filter(Boolean)));
    return ["all", ...all];
  }, [projects]);

  const filtered = useMemo(() => {
    let list = [...projects];
    if (search) list = list.filter(p =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.type?.toLowerCase().includes(search.toLowerCase()) ||
      p.intent?.toLowerCase().includes(search.toLowerCase())
    );
    if (filterType !== "all") list = list.filter(p => p.type === filterType);
    if (sortBy === "az") list.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    else if (sortBy === "oldest") list.reverse();
    return list;
  }, [projects, search, filterType, sortBy]);

  const stats = useMemo(() => ({
    total: projects.length,
    withConstitution: projects.filter(p => p.constitution).length,
    withBlueprint: projects.filter(p => p.blueprint).length,
    types: new Set(projects.map(p => p.type)).size,
  }), [projects]);

  const exportAll = () => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `caeos-projects-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getColor = (type: string) =>
    TYPE_COLORS[type] || TYPE_COLORS[Object.keys(TYPE_COLORS).find(k => type?.includes(k)) || "default"] || "#64748b";
  const getIcon = (type: string) =>
    TYPE_ICONS[type] || TYPE_ICONS[Object.keys(TYPE_ICONS).find(k => type?.includes(k)) || "default"] || "🏗️";

  return (
    <div className="space-y-6" style={{ fontFamily: "Tajawal, sans-serif" }}>
      {/* ── Stats Row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
        {[
          { label: locale === "ar" ? "إجمالي المشاريع" : "Total Projects", value: stats.total, icon: <Database size={16} />, color: "#00e5a0" },
          { label: locale === "ar" ? "لديها دستور" : "With Constitution", value: stats.withConstitution, icon: <Shield size={16} />, color: "#6366f1" },
          { label: locale === "ar" ? "لديها بلوبرنت" : "With Blueprint", value: stats.withBlueprint, icon: <Code2 size={16} />, color: "#f59e0b" },
          { label: locale === "ar" ? "أنواع مختلفة" : "System Types", value: stats.types, icon: <BarChart3 size={16} />, color: "#06b6d4" },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            style={{
              background: `linear-gradient(135deg, ${s.color}15, ${s.color}08)`,
              border: `1px solid ${s.color}30`,
              borderRadius: 12, padding: "14px 16px",
            }}
          >
            <div style={{ color: s.color, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#6b8c7c", marginTop: 4 }}>{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* ── Controls Row ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        {/* Search */}
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={13} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#4a7c6b", pointerEvents: "none" }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={locale === "ar" ? "ابحث في مشاريعك..." : "Search projects..."}
            dir="auto"
            style={{
              width: "100%", background: "#040710", border: "1px solid #1a3a2a",
              borderRadius: 10, padding: "8px 32px 8px 12px", fontSize: 12,
              color: "#e2e8f0", outline: "none", fontFamily: "Tajawal, sans-serif",
              boxSizing: "border-box",
            }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#4a7c6b" }}>
              <X size={11} />
            </button>
          )}
        </div>

        {/* Type Filter */}
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          style={{ background: "#040710", border: "1px solid #1a3a2a", borderRadius: 10, padding: "8px 12px", fontSize: 11, color: "#9ca3af", outline: "none", cursor: "pointer" }}
        >
          {types.map(t => (
            <option key={t} value={t}>{t === "all" ? (locale === "ar" ? "كل الأنواع" : "All Types") : t}</option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          style={{ background: "#040710", border: "1px solid #1a3a2a", borderRadius: 10, padding: "8px 12px", fontSize: 11, color: "#9ca3af", outline: "none", cursor: "pointer" }}
        >
          <option value="newest">{locale === "ar" ? "الأحدث" : "Newest"}</option>
          <option value="oldest">{locale === "ar" ? "الأقدم" : "Oldest"}</option>
          <option value="az">{locale === "ar" ? "أبجدي" : "A → Z"}</option>
        </select>

        {/* View Toggle */}
        <div style={{ display: "flex", border: "1px solid #1a3a2a", borderRadius: 10, overflow: "hidden" }}>
          {(["grid", "list"] as const).map(v => (
            <button key={v} onClick={() => setViewMode(v)} style={{
              background: viewMode === v ? "#00e5a020" : "transparent",
              border: "none", padding: "8px 12px", cursor: "pointer",
              color: viewMode === v ? "#00e5a0" : "#4a7c6b",
            }}>
              {v === "grid" ? <LayoutGrid size={13} /> : <List size={13} />}
            </button>
          ))}
        </div>

        {/* Export All */}
        {projects.length > 0 && (
          <button onClick={exportAll} style={{
            background: "#040710", border: "1px solid #1a3a2a", borderRadius: 10,
            padding: "8px 14px", fontSize: 11, color: "#6b8c7c", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <Download size={12} />
            {locale === "ar" ? "تصدير الكل" : "Export All"}
          </button>
        )}
      </div>

      {/* ── Empty State ── */}
      {projects.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: "center", padding: "60px 20px" }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏗️</div>
          <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
            {locale === "ar" ? "لا توجد مشاريع بعد" : "No projects yet"}
          </h3>
          <p style={{ color: "#4a7c6b", fontSize: 13, marginBottom: 24, maxWidth: 300, margin: "0 auto 24px" }}>
            {locale === "ar" ? "ابدأ بتحليل أول نية هندسية لك وسيُحفظ مشروعك تلقائياً هنا" : "Analyze your first engineering intent and your project will auto-save here"}
          </p>
          <button
            onClick={onNewProject}
            style={{
              background: "linear-gradient(135deg,#00e5a0,#00bfff)", border: "none",
              borderRadius: 12, padding: "12px 24px", color: "#000", fontWeight: 700,
              fontSize: 13, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8,
            }}
          >
            <Plus size={15} />
            {locale === "ar" ? "ابدأ مشروعك الأول" : "Start Your First Project"}
          </button>
        </motion.div>
      )}

      {/* ── No Search Results ── */}
      {projects.length > 0 && filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
          <p style={{ color: "#4a7c6b", fontSize: 13 }}>
            {locale === "ar" ? "لا نتائج تطابق بحثك" : "No results match your search"}
          </p>
        </div>
      )}

      {/* ── Projects Grid / List ── */}
      <AnimatePresence mode="popLayout">
        <div style={{
          display: viewMode === "grid" ? "grid" : "flex",
          gridTemplateColumns: viewMode === "grid" ? "repeat(auto-fill,minmax(280px,1fr))" : undefined,
          flexDirection: viewMode === "list" ? "column" : undefined,
          gap: 12,
        }}>
          {filtered.map((proj, idx) => {
            const color = getColor(proj.type);
            const icon = getIcon(proj.type);
            const isConfirming = confirmDelete === (proj.id || proj.name);
            return (
              <motion.div
                key={proj.id || idx}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.04 }}
                style={{
                  background: "linear-gradient(135deg,#0e1422,#0a0d14)",
                  border: `1px solid ${color}25`,
                  borderRadius: 14,
                  padding: viewMode === "grid" ? 16 : "12px 16px",
                  display: viewMode === "list" ? "flex" : "block",
                  alignItems: viewMode === "list" ? "center" : undefined,
                  gap: viewMode === "list" ? 12 : undefined,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Color accent */}
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: 2,
                  background: `linear-gradient(90deg,${color},${color}55,transparent)`,
                  borderRadius: "14px 14px 0 0",
                }} />

                {/* Icon + Type */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: viewMode === "grid" ? 10 : 0, flex: viewMode === "list" ? "0 0 auto" : undefined }}>
                  <span style={{ fontSize: viewMode === "grid" ? 24 : 20 }}>{icon}</span>
                  <span style={{ background: color + "20", color, fontSize: 10, padding: "2px 6px", borderRadius: 4, fontWeight: 700, fontFamily: "monospace" }}>
                    {proj.type}
                  </span>
                </div>

                {/* Name */}
                <div style={{ flex: viewMode === "list" ? 1 : undefined, minWidth: 0 }}>
                  <h4 style={{ color: "#fff", fontSize: viewMode === "grid" ? 13 : 12, fontWeight: 700, marginBottom: 4, whiteSpace: viewMode === "list" ? "nowrap" : undefined, overflow: "hidden", textOverflow: "ellipsis" }}>
                    {proj.name}
                  </h4>
                  {proj.intent && viewMode === "grid" && (
                    <p style={{ color: "#4a7c6b", fontSize: 11, lineHeight: 1.4, marginBottom: 8, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {proj.intent.slice(0, 120)}...
                    </p>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 10, color: "#374151" }}>
                    {proj.constitution && <span style={{ color: "#6366f1" }}>📜 {locale === "ar" ? "دستور" : "Constitution"}</span>}
                    {proj.blueprint && <span style={{ color: "#f59e0b" }}>🏗️ {locale === "ar" ? "بلوبرنت" : "Blueprint"}</span>}
                    {proj.timestamp && <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Clock size={9} />{proj.timestamp}</span>}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 6, marginTop: viewMode === "grid" ? 12 : 0, flexShrink: 0 }}>
                  {isConfirming ? (
                    <>
                      <button
                        onClick={() => { onDeleteProject(proj.id || proj.name, proj.name); setConfirmDelete(null); }}
                        style={{ background: "#ef444420", border: "1px solid #ef444440", borderRadius: 8, padding: "5px 10px", fontSize: 10, color: "#ef4444", cursor: "pointer", fontWeight: 700 }}
                      >
                        {locale === "ar" ? "تأكيد الحذف" : "Confirm"}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        style={{ background: "transparent", border: "1px solid #1a3a2a", borderRadius: 8, padding: "5px 10px", fontSize: 10, color: "#6b8c7c", cursor: "pointer" }}
                      >
                        {locale === "ar" ? "إلغاء" : "Cancel"}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => onLoadProject(proj)}
                        style={{
                          background: `linear-gradient(135deg,${color}20,${color}10)`,
                          border: `1px solid ${color}40`, borderRadius: 8,
                          padding: "5px 12px", fontSize: 11, color, cursor: "pointer",
                          display: "flex", alignItems: "center", gap: 4, fontWeight: 600,
                        }}
                      >
                        <FolderOpen size={11} />
                        {locale === "ar" ? "فتح" : "Open"}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(proj.id || proj.name)}
                        style={{ background: "transparent", border: "1px solid #1a3a2a", borderRadius: 8, padding: "5px 8px", fontSize: 11, color: "#374151", cursor: "pointer", display: "flex", alignItems: "center" }}
                      >
                        <Trash2 size={11} />
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </AnimatePresence>

      {/* ── Footer Actions ── */}
      {projects.length > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 8, borderTop: "1px solid #0f2318" }}>
          <span style={{ fontSize: 11, color: "#374151", fontFamily: "monospace" }}>
            {filtered.length} / {projects.length} {locale === "ar" ? "مشروع" : "projects"}
          </span>
          <button
            onClick={() => { if (confirm(locale === "ar" ? "حذف جميع المشاريع المحفوظة؟" : "Clear all saved projects?")) onClearAll(); }}
            style={{ background: "none", border: "none", fontSize: 11, color: "#6b392a", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
          >
            <Trash2 size={11} />
            {locale === "ar" ? "حذف الكل" : "Clear All"}
          </button>
        </div>
      )}
    </div>
  );
}
