import React, { useMemo, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import commediaLogo from "../assets/commedia-logo.png";

type Category = "All" | "Monitor" | "Diagnose" | "Ticketing" | "Configure";

type Agent = {
  id: string;
  title: string;
  desc: string;
  category: Exclude<Category, "All">;
  chips: string[];
  status?: "Live" | "Beta" | "Internal";
  kpi?: { label: string; value: string }[];
};

const AGENTS: Agent[] = [
  {
    id: "network-health",
    title: "Network Health",
    desc: "Live posture, device health, warnings, and critical signals.",
    category: "Monitor",
    chips: ["Health Score", "Device Status", "Alerts"],
    status: "Live",
    kpi: [
      { label: "Monitored", value: "395" },
      { label: "Warnings", value: "3" },
      { label: "Critical", value: "107" },
    ],
  },
  {
    id: "tickets",
    title: "Tickets",
    desc: "Create, triage, assign, and track incidents across teams.",
    category: "Ticketing",
    chips: ["Create Ticket", "SLA", "Escalation"],
    status: "Live",
    kpi: [
      { label: "This Month", value: "0" },
      { label: "Closed", value: "0" },
      { label: "Open", value: "0" },
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting",
    desc: "Guided diagnosis for outages, connectivity, and RCA workflows.",
    category: "Diagnose",
    chips: ["Guided Flow", "RCA", "Next Steps"],
    status: "Live",
  },
  {
    id: "infrastructure",
    title: "Infrastructure",
    desc: "Inventory view of network devices, sites, and critical assets.",
    category: "Monitor",
    chips: ["Devices", "Sites", "Topology"],
    status: "Internal",
  },
  {
    id: "configuration",
    title: "Configuration",
    desc: "Fetch configs, generate templates, and apply best practices.",
    category: "Configure",
    chips: ["Templates", "Best Practices", "Validation"],
    status: "Live",
  },
  {
    id: "packets",
    title: "Packets",
    desc: "Analyze traffic patterns, performance, and connectivity issues.",
    category: "Monitor",
    chips: ["Traffic", "Latency", "Anomalies"],
    status: "Live",
  },
];

function safeInt(v?: string) {
  const n = Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export default function Dashboard() {
  const navigate = useNavigate();

  // ✅ Only show project NAME (handles JSON stored like {"id":"pmgt","name":"PMGT Portal"})
  function normalizeProjectValue(raw: string) {
    const v = String(raw ?? "").trim();
    if (!v) return "";
    try {
      const parsed = JSON.parse(v);
      if (parsed && typeof parsed === "object") {
        const name = (
          parsed.name ??
          parsed.project_name ??
          parsed.title ??
          ""
        )
          .toString()
          .trim();
        if (name) return name;
      }
    } catch {
      // not JSON
    }
    return v;
  }

  function readProjectName() {
    const keys = [
      "oa_selected_project_name",
      "oa_selected_project",
      "oa_project_name",
      "selected_project_name",
    ];

    for (const k of keys) {
      const raw = localStorage.getItem(k);
      const name = raw ? normalizeProjectValue(raw) : "";
      if (name) return name;
    }

    const qp = new URLSearchParams(window.location.search).get("project");
    if (qp && qp.trim()) return decodeURIComponent(qp.replace(/\+/g, " ")).trim();

    return "Selected Project";
  }

  const [projectName, setProjectName] = useState<string>(() => readProjectName());

  useEffect(() => {
    const qp = new URLSearchParams(window.location.search).get("project");
    if (qp && qp.trim()) {
      const decoded = decodeURIComponent(qp.replace(/\+/g, " ")).trim();
      setProjectName(decoded);
      localStorage.setItem("oa_selected_project_name", decoded);
    } else {
      setProjectName(readProjectName());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const userName = (localStorage.getItem("oa_user_name") ?? "Admin").trim();
  const userPhoto = (localStorage.getItem("oa_user_photo") ?? "").trim();
  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "A";

  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Category>("All");

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGENTS.filter((a) => {
      const matchesCat = cat === "All" ? true : a.category === cat;
      const matchesQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.desc.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.chips.some((c) => c.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });
  }, [query, cat]);

  const onBack = () => navigate("/project");

  const onLogout = () => {
    setMenuOpen(false);
    navigate("/");
  };

  // ✅ CONNECT AGENTS → PAGES (ONLY WIRING)
  const AGENT_ROUTES: Record<string, string> = {
    "network-health": "/networkhealth",
    tickets: "/tickets",
    troubleshooting: "/troubleshooting",
    infrastructure: "/infrastructure",
    configuration: "/configuration",
    packets: "/packets",
  };

  const onOpenAgent = (agentId: string) => {
    const path = AGENT_ROUTES[agentId];
    if (path) navigate(path);
  };

  const pointsByAgent: Record<string, { title: string; items: string[] }> = {
    troubleshooting: {
      title: "I CAN HELP DIAGNOSE:",
      items: [
        "Network connectivity issues",
        "Switch & AP diagnostics",
        "Site topology analysis",
        "Ping tests & RCA reports",
      ],
    },
    configuration: {
      title: "CONFIGURATION CAPABILITIES",
      items: ["Template generation", "Best practices guidance", "Custom configurations"],
    },
    packets: {
      title: "I CAN HELP ANALYZE:",
      items: [
        "Network traffic patterns",
        "Connectivity diagnostics",
        "Security analysis",
        "Performance issues",
      ],
    },
    infrastructure: {
      title: "I CAN HELP MONITOR:",
      items: [
        "Device inventory & status",
        "Sites & asset registry",
        "Topology snapshots",
        "Quick search & filters",
      ],
    },
  };

  return (
    <div className="oa-scroll oa-dash">
      <style>{`
        :root{
          --bg:#07070b;
          --card: rgba(12,12,18,.46);
          --border: rgba(255,255,255,.14);
          --text: rgba(255,255,255,.92);
          --muted: rgba(255,255,255,.70);
          --purple1:#a855f7;
          --purple2:#7c3aed;
        }

        html, body, #root { height:100% !important; width:100% !important; margin:0 !important; padding:0 !important; overflow:hidden !important; }
        body{ background: var(--bg) !important; overflow-x:hidden !important; }
        #root{ max-width:none !important; }

        *, *::before, *::after{ box-sizing:border-box; }

        .oa-scroll { scrollbar-width:none; -ms-overflow-style:none; }
        .oa-scroll::-webkit-scrollbar{ width:0; height:0; }

        .oa-dash{
          height:100dvh;
          width:100%;
          overflow-y:auto;
          overflow-x:hidden;
          color: var(--text);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, "Noto Sans", "Helvetica Neue", sans-serif;
          position:relative;
        }

        @keyframes drift{
          0%{ transform: translate3d(-1.2%,-0.8%,0) scale(1.25); filter: blur(2px); }
          50%{ transform: translate3d( 1.4%, 1.0%,0) scale(1.28); filter: blur(2.4px); }
          100%{ transform: translate3d(-1.2%,-0.8%,0) scale(1.25); filter: blur(2px); }
        }
        .bg{
          position:fixed; inset:0;
          background:
            radial-gradient(800px 800px at 80% 35%, rgba(168,85,247,.30), transparent 55%),
            radial-gradient(900px 900px at 18% 30%, rgba(124,58,237,.18), transparent 60%),
            radial-gradient(900px 900px at 50% 120%, rgba(168,85,247,.10), transparent 55%),
            linear-gradient(180deg, #07070b, #06060a);
          opacity:.95;
          pointer-events:none;
          animation: drift 14s ease-in-out infinite;
        }
        .vignette{
          position:fixed; inset:0;
          background: radial-gradient(1200px 800px at 50% 35%, transparent 40%, rgba(0,0,0,.62));
          pointer-events:none;
        }

        .topbar{
          position:sticky; top:0; z-index:50;
          background: linear-gradient(180deg, rgba(7,7,11,.92), rgba(7,7,11,.55), rgba(7,7,11,0));
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
        .topInner{
          width:min(1240px, 100%);
          margin:0 auto;
          padding: 0 clamp(12px,2.2vw,22px);
        }
        .row{
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:14px;
          min-height: clamp(62px, 7.2vw, 78px);
        }
        .logo{
          height: clamp(70px, 8.5vw, 105px);
          width:auto;
          display:block;
          object-fit:contain;
          filter: drop-shadow(0 8px 18px rgba(0,0,0,.45));
        }

        .avatarBtn{
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.18);
          background: rgba(12,12,18,.42);
          display:grid;
          place-items:center;
          cursor:pointer;
          padding:0;
          overflow:hidden;
          backdrop-filter: blur(10px);
        }
        .avatarImg{ width:100%; height:100%; object-fit:cover; display:block; }
        .avatarFallback{ font-size:12px; font-weight:950; color: rgba(255,255,255,.92); }

        .menu{
          position:absolute;
          right:0;
          top:46px;
          min-width: 140px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(10,10,14,.70);
          box-shadow: 0 12px 28px rgba(0,0,0,.45);
          backdrop-filter: blur(10px);
          padding: 6px;
          z-index: 99;
        }
        .menuItem{
          width:100%;
          border:none;
          background:transparent;
          color: rgba(255,255,255,.90);
          padding: 9px 10px;
          border-radius: 10px;
          text-align:left;
          cursor:pointer;
          font-weight: 800;
          font-size: 13px;
        }
        .menuItem:hover{ background: rgba(255,255,255,.06); }

        .main{
          position:relative;
          z-index:2;
          width:100%;
          padding: clamp(18px, 2.8vw, 26px) clamp(12px, 2.2vw, 22px) clamp(44px, 6vw, 64px);
        }
        .wrap{
          width:min(1240px, 100%);
          margin:0 auto;
        }

        .topMeta{
          margin-top: 6px;
          display:flex;
          align-items:center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .backBtn{
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(12,12,18,.38);
          color: rgba(255,255,255,.82);
          font-weight: 900;
          cursor:pointer;
          display:inline-flex;
          align-items:center;
          gap:8px;
          padding: 9px 12px;
          border-radius: 12px;
          transition: transform .12s ease, filter .12s ease;
          backdrop-filter: blur(10px);
        }
        .backBtn:hover{ transform: translateY(-1px); filter: brightness(1.06); }

        .projectPill{
          display:inline-flex;
          align-items:center;
          gap:10px;
          padding: 9px 12px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
          color: rgba(255,255,255,.84);
          font-weight: 900;
          font-size: 12.5px;
        }
        .projectDot{
          width: 8px; height: 8px; border-radius: 999px;
          background: rgba(168,85,247,.95);
          box-shadow: 0 0 0 3px rgba(168,85,247,.14);
        }

        .title{
          margin: 18px 0 0;
          font-size: clamp(28px, 4.0vw, 44px);
          line-height:1.05;
          letter-spacing:-0.02em;
          font-weight: 950;
          color: rgba(255,255,255,.94);
        }
        .title span{ color: var(--purple1); }

        .subtitle{
          margin: 8px 0 0;
          color: rgba(255,255,255,.68);
          max-width: 860px;
          line-height:1.45;
          font-size: clamp(13px, 1.5vw, 15px);
        }

        .tools{
          margin-top: 16px;
          display:flex;
          gap:10px;
          flex-wrap: wrap;
          align-items:center;
          justify-content: space-between;
        }
        .search{
          flex: 1 1 340px;
          min-width: 240px;
          height: 46px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(10,10,14,.45);
          color: rgba(255,255,255,.90);
          padding: 0 14px;
          backdrop-filter: blur(10px);
        }
        .search::placeholder{ color: rgba(255,255,255,.38); }
        .search:focus{
          outline:none;
          border-color: rgba(168,85,247,.55);
          box-shadow: 0 0 0 4px rgba(168,85,247,.12);
        }

        .chips{
          display:flex;
          gap:8px;
          flex-wrap:wrap;
          align-items:center;
        }
        .chip{
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.05);
          color: rgba(255,255,255,.82);
          font-weight: 900;
          font-size: 12px;
          cursor:pointer;
          transition: transform .12s ease, filter .12s ease, background .12s ease, border-color .12s ease;
        }
        .chip:hover{ transform: translateY(-1px); filter: brightness(1.06); }
        .chip.active{
          border-color: rgba(168,85,247,.48);
          background: rgba(168,85,247,.14);
          color: rgba(233,213,255,.96);
        }

        .grid{
          margin-top: 18px;
          display:grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }
        @media (max-width: 900px){
          .grid{ grid-template-columns: 1fr; }
        }

        .card{
          position:relative;
          overflow:hidden;
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(10,10,14,.46);
          padding: 16px;
          backdrop-filter: blur(10px);
          box-shadow: 0 22px 70px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06);
          transition: transform .18s ease, box-shadow .18s ease, background .18s ease, border-color .18s ease;
          text-align:left;

          display:flex;
          flex-direction:column;
          min-height: 320px;
        }
        .card:before{
          content:"";
          position:absolute;
          inset:0;
          background:
            radial-gradient(520px 260px at 20% 15%, rgba(168,85,247,.12), transparent 55%),
            radial-gradient(460px 240px at 90% 80%, rgba(124,58,237,.10), transparent 55%);
          opacity:.9;
          pointer-events:none;
        }
        .card:hover{
          transform: translateY(-6px);
          background: rgba(12,12,18,.58);
          border-color: rgba(255,255,255,.26);
          box-shadow: 0 26px 80px rgba(0,0,0,.60), 0 0 0 1px rgba(168,85,247,.12) inset;
        }

        .top{
          position:relative;
          z-index:2;
          display:flex;
          align-items:flex-start;
          justify-content:space-between;
          gap: 12px;
        }
        .topLeft{ min-width: 0; }

        .badge{
          font-size: 12px;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(255,255,255,.06);
          color: rgba(255,255,255,.80);
          font-weight: 900;
          flex:0 0 auto;
        }
        .badge.live{ border-color: rgba(34,197,94,.25); background: rgba(34,197,94,.10); color: rgba(187,247,208,.95); }
        .badge.beta{ border-color: rgba(168,85,247,.30); background: rgba(168,85,247,.10); color: rgba(233,213,255,.95); }
        .badge.internal{ border-color: rgba(255,255,255,.20); background: rgba(255,255,255,.06); color: rgba(255,255,255,.82); }

        .body{
          position:relative;
          z-index:2;
          margin-top: 12px;
          display:flex;
          flex-direction:column;
          gap: 12px;
        }

        .name{
          font-size: 16px;
          font-weight: 950;
          letter-spacing: -0.01em;
          color: rgba(255,255,255,.94);
          margin:0;
        }
        .desc{
          margin-top: 6px;
          color: rgba(255,255,255,.68);
          line-height: 1.35;
          font-size: 13.5px;
        }

        .nhBlock{
          margin-top: 2px;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.04);
          padding: 12px;
          min-height: 148px;
        }
        .nhRow{
          display:flex;
          align-items:flex-end;
          justify-content:space-between;
          gap: 12px;
        }
        .nhScore{
          font-size: 34px;
          font-weight: 950;
          letter-spacing: -0.02em;
          line-height: 1;
        }
        .nhScore span{
          font-size: 12px;
          font-weight: 900;
          color: rgba(255,255,255,.58);
          margin-left: 6px;
        }
        .nhMeta{
          text-align:right;
          font-size: 12px;
          color: rgba(255,255,255,.62);
          font-weight: 850;
        }
        .nhBar{
          margin-top: 10px;
          height: 10px;
          border-radius: 999px;
          overflow:hidden;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.04);
          display:flex;
        }
        .seg{ height: 100%; }
        .segHealthy{ background: rgba(34,197,94,.75); }
        .segWarn{ background: rgba(245,158,11,.80); }
        .segCrit{ background: rgba(239,68,68,.85); }

        .nhLegend{
          margin-top: 10px;
          display:flex;
          gap: 10px;
          flex-wrap: wrap;
          font-size: 12px;
          color: rgba(255,255,255,.66);
          font-weight: 850;
        }
        .lg{
          display:flex;
          align-items:center;
          gap: 6px;
        }
        .sw{
          width: 8px; height: 8px; border-radius: 99px;
        }

        .kpis{
          margin-top: 2px;
          display:grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
          min-height: 96px;
        }
        .kpi{
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
          padding: 10px 10px;
        }
        .kpi b{
          display:block;
          font-size: 16px;
          color: rgba(255,255,255,.92);
          letter-spacing: -0.01em;
        }
        .kpi span{
          display:block;
          margin-top: 2px;
          font-size: 11px;
          color: rgba(255,255,255,.55);
          font-weight: 800;
        }
        .kpiOpen{
          border-color: rgba(34,197,94,.30) !important;
          background: rgba(34,197,94,.08) !important;
        }
        .kpiClosed{
          border-color: rgba(239,68,68,.28) !important;
          background: rgba(239,68,68,.08) !important;
        }

        .pointsBox{
          margin-top: 2px;
          border-radius: 16px;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.04);
          padding: 12px 12px;
          min-height: 148px;
        }
        .pointsTitle{
          font-size: 12px;
          font-weight: 950;
          letter-spacing: .06em;
          color: rgba(255,255,255,.66);
          margin: 0 0 8px;
          text-transform: uppercase;
        }
        .pointsList{
          margin: 0;
          padding: 0;
          list-style: none;
          display:grid;
          gap: 8px;
        }
        .pointsItem{
          display:flex;
          gap: 10px;
          align-items:flex-start;
          color: rgba(255,255,255,.78);
          font-weight: 850;
          font-size: 13px;
          line-height: 1.25;
        }
        .dot{
          width: 6px;
          height: 6px;
          border-radius: 999px;
          margin-top: 6px;
          background: rgba(168,85,247,.95);
          box-shadow: 0 0 0 3px rgba(168,85,247,.14);
          flex: 0 0 auto;
        }

        .infraList{
          margin-top: 2px;
          display:grid;
          gap: 10px;
        }
        .infraItem{
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.04);
          padding: 10px 12px;
          color: rgba(255,255,255,.88);
          font-weight: 900;
          display:flex;
          align-items:center;
          gap: 10px;
        }
        .infraIcon{
          width: 18px; height: 18px;
          display:grid;
          place-items:center;
          border-radius: 6px;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.04);
          color: rgba(168,85,247,.92);
          font-weight: 950;
          font-size: 12px;
          flex: 0 0 auto;
        }
        .infraPhases{
          margin-top: 10px;
          display:grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        .phaseBox{
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
          padding: 12px;
          text-align:center;
          min-height: 86px;
          display:grid;
          place-items:center;
        }
        .phaseBox b{
          display:block;
          font-size: 24px;
          font-weight: 950;
          letter-spacing: -0.01em;
          color: rgba(168,85,247,.92);
          line-height:1;
        }
        .phaseBox span{
          display:block;
          margin-top: 6px;
          font-size: 12px;
          color: rgba(255,255,255,.64);
          font-weight: 850;
        }

        .cta{
          position:relative;
          z-index:2;
          margin-top: auto;
          padding-top: 14px;
          display:flex;
          justify-content:flex-end;
        }

        .open{
          height: 40px;
          padding: 0 14px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.86);
          cursor: pointer;
          background: transparent;
          color: rgba(255,255,255,.92);
          font-weight: 950;
          font-size: 12.5px;
          transition: transform .12s ease, filter .12s ease, background .14s ease, border-color .14s ease;
        }
        .open:hover{
          transform: translateY(-1px);
          border-color: rgba(168,85,247,.80);
          background: linear-gradient(90deg, var(--purple1), var(--purple2));
          color: #fff;
          filter: brightness(1.02);
        }

        @media (prefers-reduced-motion: reduce){
          .bg{ animation:none !important; }
          .card, .chip, .open, .backBtn{ transition:none !important; }
        }
      `}</style>

      <div className="bg" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <header className="topbar">
        <div className="topInner">
          <div className="row">
            <img src={commediaLogo} className="logo" alt="Commedia" draggable={false} />

            <div ref={menuRef} style={{ position: "relative" }}>
              <button
                type="button"
                className="avatarBtn"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="User menu"
              >
                {userPhoto ? (
                  <img className="avatarImg" src={userPhoto} alt="User" draggable={false} />
                ) : (
                  <span className="avatarFallback">{initials}</span>
                )}
              </button>

              {menuOpen && (
                <div className="menu">
                  <button type="button" className="menuItem" onClick={onLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="wrap">
          <div className="topMeta">
            <button type="button" className="backBtn" onClick={onBack}>
              ← Back
            </button>

            <div className="projectPill" title="Selected project">
              <span className="projectDot" />
              {projectName || "Selected Project"}
            </div>
          </div>

          <h1 className="title">
            Operational <span>Dashboard</span>
          </h1>
          <p className="subtitle">
            One place to launch every agent — monitoring, diagnostics, ticketing,
            configuration, and analysis.
          </p>

          <div className="tools">
            <input
              className="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agents, capabilities, categories…"
            />

            <div className="chips" aria-label="Category filters">
              {(["All", "Monitor", "Diagnose", "Ticketing", "Configure"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`chip ${cat === c ? "active" : ""}`}
                  onClick={() => setCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <section className="grid" aria-label="Agents grid">
            {filtered.map((a) => {
              const badgeClass =
                a.status === "Live" ? "live" : a.status === "Beta" ? "beta" : "internal";

              const monitored =
                a.id === "network-health"
                  ? safeInt(a.kpi?.find((k) => k.label === "Monitored")?.value)
                  : 0;
              const warnings =
                a.id === "network-health"
                  ? safeInt(a.kpi?.find((k) => k.label === "Warnings")?.value)
                  : 0;
              const critical =
                a.id === "network-health"
                  ? safeInt(a.kpi?.find((k) => k.label === "Critical")?.value)
                  : 0;
              const healthy =
                a.id === "network-health"
                  ? Math.max(0, monitored - warnings - critical)
                  : 0;
              const pct =
                a.id === "network-health" && monitored > 0
                  ? Math.round((healthy / monitored) * 100)
                  : 0;

              const healthyW = monitored > 0 ? (healthy / monitored) * 100 : 0;
              const warnW = monitored > 0 ? (warnings / monitored) * 100 : 0;
              const critW = monitored > 0 ? (critical / monitored) * 100 : 0;

              const points = pointsByAgent[a.id];

              return (
                <div key={a.id} className="card">
                  <div className="top">
                    <div className="topLeft">
                      <h3 className="name">{a.title}</h3>
                      {a.id !== "infrastructure" && <div className="desc">{a.desc}</div>}
                    </div>
                    <span className={`badge ${badgeClass}`}>{a.status ?? "Live"}</span>
                  </div>

                  <div className="body">
                    {a.id === "network-health" ? (
                      <div className="nhBlock" aria-label="Network health overview">
                        <div className="nhRow">
                          <div className="nhScore">
                            {pct}% <span>health</span>
                          </div>
                          <div className="nhMeta">{monitored} monitored</div>
                        </div>

                        <div className="nhBar" aria-hidden="true">
                          <div className="seg segHealthy" style={{ width: `${healthyW}%` }} />
                          <div className="seg segWarn" style={{ width: `${warnW}%` }} />
                          <div className="seg segCrit" style={{ width: `${critW}%` }} />
                        </div>

                        <div className="nhLegend">
                          <div className="lg">
                            <span className="sw" style={{ background: "rgba(34,197,94,.85)" }} />
                            Healthy: {healthy}
                          </div>
                          <div className="lg">
                            <span className="sw" style={{ background: "rgba(245,158,11,.88)" }} />
                            Warnings: {warnings}
                          </div>
                          <div className="lg">
                            <span className="sw" style={{ background: "rgba(239,68,68,.90)" }} />
                            Critical: {critical}
                          </div>
                        </div>
                      </div>
                    ) : a.id === "tickets" && a.kpi?.length ? (
                      <div className="kpis" aria-label="KPIs">
                        {a.kpi.slice(0, 3).map((k) => {
                          const lbl = (k.label || "").toLowerCase();
                          const cls =
                            lbl === "open"
                              ? "kpi kpiOpen"
                              : lbl === "closed"
                              ? "kpi kpiClosed"
                              : "kpi";
                          return (
                            <div key={k.label} className={cls}>
                              <b>{k.value}</b>
                              <span>{k.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : a.id === "infrastructure" ? (
                      <>
                        <div className="infraList" aria-label="Infrastructure devices">
                          <div className="infraItem">
                            <span className="infraIcon">≡</span>
                            Aruba 6000 24G CL4 4SFP Switch
                          </div>
                          <div className="infraItem">
                            <span className="infraIcon">⌁</span>
                            Aruba AP-505 RW Unified AP
                          </div>
                        </div>

                        <div className="infraPhases" aria-label="Infrastructure phases">
                          <div className="phaseBox">
                            <div>
                              <b>15</b>
                              <span>Phase 1 Locations</span>
                            </div>
                          </div>
                          <div className="phaseBox">
                            <div>
                              <b>33</b>
                              <span>Phase 2 Locations</span>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="pointsBox" aria-label="Agent capabilities">
                        <div className="pointsTitle">{points?.title ?? "CAPABILITIES"}</div>
                        <ul className="pointsList">
                          {(points?.items ?? []).slice(0, 4).map((t) => (
                            <li key={t} className="pointsItem">
                              <span className="dot" />
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="cta">
                    <button type="button" className="open" onClick={() => onOpenAgent(a.id)}>
                      Open Agent →
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      </main>
    </div>
  );
}
