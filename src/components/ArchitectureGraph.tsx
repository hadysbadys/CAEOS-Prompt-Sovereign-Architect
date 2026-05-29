import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { ZoomIn, ZoomOut, RefreshCw, Layers, FolderTree, Info, Eye } from "lucide-react";

interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: "layer" | "folder" | "file" | "database" | "external";
  descriptionAr: string;
  descriptionEn: string;
  category: "infrastructure" | "directory" | "both";
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode;
  target: string | GraphNode;
  labelAr?: string;
  labelEn?: string;
  animated?: boolean;
}

interface TechnicalBlueprint {
  folders: string[];
  files: {
    path: string;
    snippet: string;
    purposeAr: string;
    purposeEn: string;
  }[];
  architectureDiagramAscii: string;
  architectureExplanationAr: string;
  architectureExplanationEn: string;
}

interface ArchitectureGraphProps {
  blueprint: TechnicalBlueprint;
  locale: "ar" | "en";
}

export const ArchitectureGraph: React.FC<ArchitectureGraphProps> = ({ blueprint, locale }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [viewMode, setViewMode] = useState<"all" | "infra" | "directory">("all");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const zoomBehaviorRef = useRef<any>(null);
  const rafIdRef = useRef<number | null>(null);
  const initializedRef = useRef<boolean>(false);

  // Parse nodes and links based on the blueprint
  const getGraphData = () => {
    // 1. Static Infrastructure Core Layers
    const infraNodes: GraphNode[] = [
      {
        id: "nginx_proxy",
        label: "NGINX Proxy & TLS Gate",
        type: "external",
        category: "infrastructure",
        descriptionAr: "بوابة عكسية ومحدد معدل استدعاء مع تشفير TLS 1.3 لحظر الهجمات وسوء الاستخدام.",
        descriptionEn: "Reverse proxy & rate limiter with TLS 1.3 encryption to defend against traffic floods."
      },
      {
        id: "client_viewport",
        label: "Client Viewport (pure UI)",
        type: "layer",
        category: "infrastructure",
        descriptionAr: "المكونات الرسومية المعزولة تماماً عن قواعد البيانات والمسؤولة فقط عن عرض البيانات.",
        descriptionEn: "Pure UI elements, fully decoupled from DB layer, communicating solely via secure fetch."
      },
      {
        id: "safety_gate",
        label: "Safety Filter Gateway",
        type: "layer",
        category: "infrastructure",
        descriptionAr: "طبقة تصفية المدخلات والتحقق من المخططات الأمنية لمنع ثغرات الحقن الخبيث.",
        descriptionEn: "Payload sanitation and schema validation gate restricting parameter corruption."
      },
      {
        id: "controller_layer",
        label: "Sovereign Controller Server",
        type: "layer",
        category: "infrastructure",
        descriptionAr: "خادم إدارة القوانين والحوكمة والعمليات الحساسة وإعداد سجل التدقيق وتتبع التعديلات.",
        descriptionEn: "Handles backend routing logic, transaction auditing, and strict user capability validations."
      },
      {
        id: "persistent_db",
        label: "Database Layer (PostgreSQL)",
        type: "database",
        category: "infrastructure",
        descriptionAr: "قاعدة البيانات المهيكلة الصارمة لضمان موثوقية العلاقات وسلامة البيانات (ACID Compliant).",
        descriptionEn: "Strictly relational ACID-compliant database preserving relational references and indexes."
      }
    ];

    const infraLinks: GraphLink[] = [
      { source: "nginx_proxy", target: "client_viewport", labelAr: "تمرير الأصول الثابتة", labelEn: "Serves Static Assets", animated: false },
      { source: "client_viewport", target: "nginx_proxy", labelAr: "التواصل الأمني (HTTPS)", labelEn: "HTTPS Secure Req", animated: true },
      { source: "nginx_proxy", target: "safety_gate", labelAr: "تمرير البيانات المفلترة", labelEn: "Filtered Proxy Pass", animated: true },
      { source: "safety_gate", target: "controller_layer", labelAr: "بيانات نظيفة ومقننة", labelEn: "Sanitized Actions", animated: true },
      { source: "controller_layer", target: "persistent_db", labelAr: "كتابة واقتطاع (SQL/ACID)", labelEn: "ACID Queries", animated: true }
    ];

    // 2. Dynamic Directory Structure Nodes from Blueprint
    const directoryNodes: GraphNode[] = [];
    const directoryLinks: GraphLink[] = [];

    // Folder structures
    blueprint.folders.forEach(folder => {
      directoryNodes.push({
        id: `folder_${folder}`,
        label: folder,
        type: "folder",
        category: "directory",
        descriptionAr: `مجلد معتمد ومفهرس بالدستور لتثبيت هيكلية الملفات لـ: ${folder}`,
        descriptionEn: `Ratified blueprint directory structure for housing: ${folder}`
      });
    });

    // File structures
    blueprint.files.forEach(file => {
      directoryNodes.push({
        id: `file_${file.path}`,
        label: file.path.split("/").pop() || file.path,
        type: "file",
        category: "directory",
        descriptionAr: file.purposeAr,
        descriptionEn: file.purposeEn
      });

      // Find best folder to link file to
      const matchedFolder = blueprint.folders.find(f => file.path.startsWith(f));
      if (matchedFolder) {
        directoryLinks.push({
          source: `folder_${matchedFolder}`,
          target: `file_${file.path}`,
          labelAr: "ملف هيكلي تحت",
          labelEn: "Contained in",
          animated: false
        });
      }

      // Logical mapping between Directory files and Infrastructure layers for visualization flow
      if (file.path.includes("SafetyGuard") || file.path.includes("Verification") || file.path.includes("PROMPT")) {
        directoryLinks.push({
          source: `file_${file.path}`,
          target: "safety_gate",
          labelAr: "تغذية الحماية",
          labelEn: "Enforces Rules",
          animated: false
        });
      } else if (file.path.includes("Controller") || file.path.includes("PLAN")) {
        directoryLinks.push({
          source: `file_${file.path}`,
          target: "controller_layer",
          labelAr: "يحكم المتحكم",
          labelEn: "Governs Controller",
          animated: false
        });
      } else if (file.path.includes("components") || file.path.includes("views")) {
        directoryLinks.push({
          source: `file_${file.path}`,
          target: "client_viewport",
          labelAr: "مكون واجهة رسومية",
          labelEn: "UI Component Node",
          animated: false
        });
      }
    });

    // Cross-link some directory folders if applicable
    const componentsFolder = blueprint.folders.find(f => f.includes("components"));
    const controllersFolder = blueprint.folders.find(f => f.includes("controllers"));
    if (componentsFolder && controllersFolder) {
      directoryLinks.push({
        source: `folder_${componentsFolder}`,
        target: `folder_${controllersFolder}`,
        labelAr: "تخاطب البوابة",
        labelEn: "Queries Controller",
        animated: false
      });
    }

    // Filter nodes and links based on selected view mode
    let nodes = [...infraNodes, ...directoryNodes];
    let links = [...infraLinks, ...directoryLinks];

    if (viewMode === "infra") {
      nodes = infraNodes;
      links = infraLinks;
    } else if (viewMode === "directory") {
      nodes = directoryNodes;
      links = directoryLinks;
    }

    // Dynamic Safe Filtering: Guarantee D3 never binds links to missing nodes
    const nodeIds = new Set(nodes.map(n => n.id));
    links = links.filter(l => {
      const srcId = typeof l.source === "string" ? l.source : (l.source as any).id;
      const tgtId = typeof l.target === "string" ? l.target : (l.target as any).id;
      return nodeIds.has(srcId) && nodeIds.has(tgtId);
    });

    return { nodes, links };
  };

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const { nodes, links } = getGraphData();
    const width = containerRef.current.clientWidth || 800;
    const height = 450;

    // Clear old elements
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", "100%")
      .attr("height", height)
      .style("background-color", "#040712")
      .style("border-radius", "0.75rem");

    // Container for zoom/pan
    const g = svg.append("g").attr("class", "graph-content");

    // Add arrowhead marker definition for links
    svg.append("defs").append("marker")
      .attr("id", "arrowhead")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 25) // Offset to sit right at node boundary
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#112a42");

    svg.append("defs").append("marker")
      .attr("id", "arrowhead-animated")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 25)
      .attr("refY", 0)
      .attr("markerWidth", 8)
      .attr("markerHeight", 8)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#10b981");

    // ── Layer banding background (infra view only) ─────────────────
    const LAYER_BANDS = [
      { label: "GATEWAY",  labelAr: "البوابة",       color: "#4f46e5", bg: "#1e1b4b", yRatio: 0.10, nodeId: "nginx_proxy" },
      { label: "CLIENT",   labelAr: "العميل",         color: "#0ea5e9", bg: "#0c253f", yRatio: 0.28, nodeId: "client_viewport" },
      { label: "SECURITY", labelAr: "الحماية",        color: "#f59e0b", bg: "#2a1800", yRatio: 0.48, nodeId: "safety_gate" },
      { label: "BACKEND",  labelAr: "الخادم",         color: "#10b981", bg: "#032918", yRatio: 0.67, nodeId: "controller_layer" },
      { label: "DATABASE", labelAr: "قاعدة البيانات", color: "#d97706", bg: "#1c0f00", yRatio: 0.87, nodeId: "persistent_db" },
    ];

    if (viewMode === "infra") {
      const bandH = height / LAYER_BANDS.length;
      LAYER_BANDS.forEach((band, i) => {
        // Background rect
        g.insert("rect", ":first-child")
          .attr("x", 0).attr("y", i * bandH)
          .attr("width", width).attr("height", bandH)
          .attr("fill", band.bg).attr("opacity", 0.55);
        // Border line
        if (i > 0) {
          g.insert("line", ":first-child")
            .attr("x1", 0).attr("y1", i * bandH)
            .attr("x2", width).attr("y2", i * bandH)
            .attr("stroke", band.color).attr("stroke-width", 0.5).attr("opacity", 0.25);
        }
        // Layer label
        g.append("text")
          .attr("x", 12).attr("y", i * bandH + 16)
          .attr("fill", band.color).attr("font-size", "8px")
          .attr("font-family", "JetBrains Mono, monospace")
          .attr("font-weight", "700").attr("opacity", 0.6)
          .attr("letter-spacing", "1.5")
          .text(locale === "ar" ? band.labelAr : band.label);
      });
      // Fix y positions for infra nodes to sit in their bands
      nodes.forEach(n => {
        const band = LAYER_BANDS.find(b => b.nodeId === n.id);
        if (band) { n.fy = band.yRatio * height; }
      });
    }

    // Simulation
    const simulation = d3.forceSimulation<GraphNode>(nodes)
      .force("link", d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(viewMode === "infra" ? 200 : 130))
      .force("charge", d3.forceManyBody().strength(viewMode === "infra" ? -200 : -300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(40))
      .force("x", viewMode === "infra" ? d3.forceX(width / 2).strength(0.08) : null as any);

    // Handle zoom
    const zoom = d3.zoom()
      .scaleExtent([0.5, 3])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
        setZoomLevel(event.transform.k);
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom as any);

    // Initial scale & center adjustment
    svg.call(zoom.transform as any, d3.zoomIdentity.translate(0, 0).scale(1));

    // Links drawing
    const linkGroup = g.append("g")
      .attr("class", "links");

    const link = linkGroup.selectAll<SVGLineElement, GraphLink>("line")
      .data(links)
      .enter().append("line")
      .attr("stroke", d => d.animated ? "#059669" : "#112035")
      .attr("stroke-width", d => d.animated ? 2 : 1.5)
      .attr("stroke-dasharray", d => d.animated ? "4 4" : "none")
      .attr("marker-end", d => d.animated ? "url(#arrowhead-animated)" : "url(#arrowhead)");

    // Animate moving dashes for flows — cancel previous rAF before starting new one
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    const animatedLinks = link.filter(d => !!d.animated);
    let offset = 0;
    function animateDashes() {
      offset = (offset - 0.5) % 12;
      animatedLinks.attr("stroke-dashoffset", offset);
      rafIdRef.current = requestAnimationFrame(animateDashes);
    }
    if (animatedLinks.size() > 0) {
      animateDashes();
    }

    // Link Text Labels
    const linkLabels = g.append("g")
      .attr("class", "link-labels")
      .selectAll("text")
      .data(links)
      .enter().append("text")
      .attr("fill", "#4b5563")
      .attr("font-size", "8px")
      .attr("font-family", "JetBrains Mono, SFMono-Regular, monospace")
      .attr("text-anchor", "middle")
      .text(d => (locale === "ar" ? d.labelAr : d.labelEn) || "");

    // Nodes construction
    const nodeGroup = g.append("g")
      .attr("class", "nodes");

    const node = nodeGroup.selectAll<SVGGElement, GraphNode>("g")
      .data(nodes)
      .enter().append("g")
      .attr("cursor", "pointer")
      .call(d3.drag<SVGGElement, GraphNode>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended) as any)
      .on("click", (event, d) => {
        setSelectedNode(d);
        event.stopPropagation();
      });

    // Assign color palettes based on node roles matching the design
    const getNodeColor = (type: string) => {
      switch (type) {
        case "external":
          return { fill: "#1e1b4b", stroke: "#4f46e5", glow: "rgba(79, 70, 229, 0.4)" }; // Indigo/Deep
        case "layer":
          return { fill: "#0c253f", stroke: "#0ea5e9", glow: "rgba(14, 165, 233, 0.4)" }; // Cyan
        case "database":
          return { fill: "#271c0c", stroke: "#d97706", glow: "rgba(217, 119, 6, 0.4)" }; // Orange/Amber
        case "folder":
          return { fill: "#032918", stroke: "#10b981", glow: "rgba(16, 185, 129, 0.3)" }; // Custom Emerald
        case "file":
          return { fill: "#08131e", stroke: "#22c55e", glow: "rgba(34, 197, 94, 0.2)" }; // Active Mint
        default:
          return { fill: "#111827", stroke: "#374151", glow: "rgba(55, 65, 81, 0.1)" };
      }
    };

    // Draw background outer circles for glowing effect on active elements
    node.append("circle")
      .attr("r", d => d.type === "layer" || d.type === "database" || d.type === "external" ? 22 : 16)
      .attr("fill", d => getNodeColor(d.type).glow)
      .style("filter", "blur(1px)")
      .attr("opacity", 0.65);

    // Node body circle
    node.append("circle")
      .attr("r", d => d.type === "layer" || d.type === "database" || d.type === "external" ? 18 : 12)
      .attr("fill", d => getNodeColor(d.type).fill)
      .attr("stroke", d => getNodeColor(d.type).stroke)
      .attr("stroke-width", d => selectedNode?.id === d.id ? 3.5 : 2.0)
      .style("filter", d => selectedNode?.id === d.id ? "brightness(1.2)" : "none")
      .style("transition", "stroke-width 0.2s, stroke 0.2s");

    // Add Icon/Indicator Label inside nodes
    node.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", ".3em")
      .attr("font-family", "system-ui")
      .attr("font-size", d => d.type === "layer" || d.type === "database" || d.type === "external" ? "10px" : "8px")
      .attr("fill", d => getNodeColor(d.type).stroke)
      .attr("font-weight", "bold")
      .text(d => {
        if (d.type === "database") return "🖳";
        if (d.type === "external") return "🛜";
        if (d.type === "folder") return "📁";
        if (d.type === "file") return "📄";
        return "⚙";
      });

    // Node Outer labels
    node.append("text")
      .attr("text-anchor", "middle")
      .attr("y", d => d.type === "layer" || d.type === "database" || d.type === "external" ? 34 : 28)
      .attr("fill", "#f3f4f6")
      .attr("font-weight", "600")
      .attr("font-size", "9px")
      .attr("font-family", "Space Grotesk, Inter, sans-serif")
      .text(d => d.label);

    // Node secondary types subtitles
    node.append("text")
      .attr("text-anchor", "middle")
      .attr("y", d => d.type === "layer" || d.type === "database" || d.type === "external" ? 42 : 36)
      .attr("fill", "#51667d")
      .attr("font-size", "7px")
      .attr("font-family", "JetBrains Mono, monospace")
      .text(d => d.type.toUpperCase());

    // Update simulation
    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as any).x)
        .attr("y1", d => (d.source as any).y)
        .attr("x2", d => (d.target as any).x)
        .attr("y2", d => (d.target as any).y);

      linkLabels
        .attr("x", d => ((d.source as any).x + (d.target as any).x) / 2)
        .attr("y", d => ((d.source as any).y + (d.target as any).y) / 2 - 5);

      node
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    // Drag helper callbacks
    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Auto-select the first node only once on first init — avoids re-render loop
    if (nodes.length > 0 && !initializedRef.current) {
      initializedRef.current = true;
      setSelectedNode(nodes[0]);
    }

    // Cleanup simulation and animation frame on unmount / re-render
    return () => {
      simulation.stop();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [blueprint, viewMode, locale]); // removed selectedNode — it caused infinite re-init loop

  // Command handlers
  const handleZoom = (zoomIn: boolean) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const svg = d3.select(svgRef.current);
    const amount = zoomIn ? 1.3 : 1 / 1.3;
    svg.transition().duration(250).call(zoomBehaviorRef.current.scaleBy as any, amount);
  };

  const handleReset = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(400).call(zoomBehaviorRef.current.transform as any, d3.zoomIdentity);
  };

  return (
    <div className="space-y-4" id="d3_topology_explorer_wrapper">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#050812]/70 border border-emerald-950/30 p-4 rounded-xl">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-emerald-400" />
          <div>
            <h4 className="text-sm font-bold text-white font-mono">
              {locale === "ar" ? "مستكشف المعمارية الرسومي (D3.js Topology)" : "Interactive Architectural Topology (D3.js)"}
            </h4>
            <p className="text-[10px] text-gray-500 font-mono">
              {locale === "ar" ? "تدفق حي تفاعلي للبيانات والقوانين الهيكلية والبنية" : "Interactive force-directed graph modeling sandbox components"}
            </p>
          </div>
        </div>

        {/* Filters and options */}
        <div className="flex items-center flex-wrap gap-2 text-xs font-mono">
          <button
            onClick={() => setViewMode("all")}
            className={`px-2.5 py-1.5 rounded border transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === "all"
                ? "bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold"
                : "border-gray-800 text-gray-400 hover:text-white hover:bg-gray-900/45"
            }`}
          >
            <Eye className="h-3 w-3" />
            <span>{locale === "ar" ? "عرض الكل" : "Show All"}</span>
          </button>

          <button
            onClick={() => setViewMode("infra")}
            className={`px-2.5 py-1.5 rounded border transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === "infra"
                ? "bg-sky-500/15 border-sky-500 text-sky-300 font-bold"
                : "border-gray-800 text-gray-400 hover:text-white hover:bg-gray-900/45"
            }`}
          >
            <Layers className="h-3 w-3" />
            <span>{locale === "ar" ? "البنية التحتية" : "Infrastructure"}</span>
          </button>

          <button
            onClick={() => setViewMode("directory")}
            className={`px-2.5 py-1.5 rounded border transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === "directory"
                ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold"
                : "border-gray-800 text-gray-400 hover:text-white hover:bg-gray-900/45"
            }`}
          >
            <FolderTree className="h-3 w-3" />
            <span>{locale === "ar" ? "دليل الملفات" : "Directory Tree"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Visual Canvas */}
        <div className="lg:col-span-8 relative border border-emerald-950/30 rounded-xl overflow-hidden shadow-xl" ref={containerRef}>
          {/* Zoom & Navigation Widgets overlay */}
          <div className="absolute top-4 left-4 flex gap-1.5 bg-black/85 backdrop-blur border border-emerald-950/60 p-1.5 rounded-lg z-10 shadow-lg">
            <button
              onClick={() => handleZoom(true)}
              className="p-1 px-1.5 rounded hover:bg-zinc-900 text-gray-400 hover:text-emerald-400 cursor-pointer transition-all"
              title={locale === "ar" ? "تكبير" : "Zoom In"}
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleZoom(false)}
              className="p-1 px-1.5 rounded hover:bg-zinc-900 text-gray-400 hover:text-emerald-400 cursor-pointer transition-all"
              title={locale === "ar" ? "تصغير" : "Zoom Out"}
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <div className="w-[1px] bg-zinc-800 self-stretch my-0.5"></div>
            <button
              onClick={handleReset}
              className="p-1 px-1.5 rounded hover:bg-zinc-900 text-gray-400 hover:text-emerald-400 cursor-pointer transition-all"
              title={locale === "ar" ? "الاستعادة الافتراضية" : "Reset Zoom"}
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          <div className="absolute bottom-4 left-4 bg-black/85 border border-emerald-950/40 p-2 rounded-lg text-[9px] font-mono text-gray-400 flex flex-wrap gap-3 pointer-events-none select-none">
            <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-indigo-600 block"></span><span>GATEWAYS</span></div>
            <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-sky-500 block"></span><span>LAYERS</span></div>
            <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-600 block"></span><span>DATABASE</span></div>
            <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-600 block"></span><span>FOLDERS</span></div>
            <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-mint-500 bg-emerald-300 block"></span><span>FILES</span></div>
          </div>

          <svg ref={svgRef} className="w-full select-none" style={{ minHeight: "450px" }} />
        </div>

        {/* Detailed Inspector Information Sidebar */}
        <div className="lg:col-span-4 bg-[#050913] border border-emerald-950/40 rounded-xl p-4 space-y-4 shadow-xl" style={{ minHeight: "450px" }}>
          <div className="border-b border-emerald-950/20 pb-3">
            <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest block">Topology Entity Node Inspector</span>
            <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2 mt-1">
              <Info className="h-4 w-4 text-emerald-400" />
              <span>{locale === "ar" ? "مفتش مكونات النظام" : "Component Metadata"}</span>
            </h4>
          </div>

          {selectedNode ? (
            <div className="space-y-4 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-[9px] text-gray-500 font-mono block">ENTITY IDENTIFIER</span>
                <p className="text-emerald-300 font-bold tracking-tight text-xs bg-black/45 p-2 rounded border border-emerald-950/40 select-all truncate">
                  {selectedNode.id}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] text-gray-500 font-mono block">HUMAN LABEL</span>
                <p className="text-white text-xs font-bold leading-normal">
                  {selectedNode.label}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] text-gray-500 font-mono block">NODE CLASS / CATEGORY</span>
                <span className="inline-block bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 text-[9px] px-2 py-0.5 rounded uppercase font-bold">
                  {selectedNode.type}
                </span>
                <span className="inline-block bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] px-2 py-0.5 rounded uppercase font-bold ml-1.5">
                  {selectedNode.category}
                </span>
              </div>

              <div className="space-y-1 pt-2 border-t border-emerald-950/15">
                <span className="text-[9px] text-gray-500 font-mono block">ARCHITECTURAL STATEMENT</span>
                <p className="text-gray-300 text-xs font-sans leading-normal bg-black/25 p-3 rounded border border-emerald-950/10">
                  {locale === "ar" ? selectedNode.descriptionAr : selectedNode.descriptionEn}
                </p>
              </div>

              {selectedNode.type === "file" && (
                <div className="bg-emerald-950/15 border border-emerald-500/10 text-[10px] p-3 rounded-lg flex items-start gap-1.5 text-emerald-400/90 leading-normal font-sans">
                  <span>ℹ</span>
                  <p>
                    {locale === "ar" 
                      ? "يتوافق هذا المقترح مع شروط الدستور الفني للأيزو CAEOS v1.0 وخضع للتدقيق التام."
                      : "This file is mapped perfectly inside the signed blueprint configuration logs."
                    }
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-16 text-gray-600 font-mono space-y-2">
              <span>⚛</span>
              <p className="text-[10px]">
                {locale === "ar" ? "اختر أي عنصر بالشبكة الرسومية لعرض مواصفاته التقنية وروابط الربط البينية." : "Click on any interactive node to view live design patterns and interface definitions."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
