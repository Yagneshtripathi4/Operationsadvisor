import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import commediaLogo from "../assets/commedia-logo.png";

type Tag = "Active" | "Beta" | "Internal";

type ProjectItem = {
  id: string;
  name: string;
  desc: string;
  tag: Tag;
  updated: string;
  short: string; // 2 letters
  agents: { label: string; hint: string }[];
};

const PROJECTS: ProjectItem[] = [
  {
    id: "pmgt",
    name: "PMGT Portal",
    short: "PP",
    desc: "Project monitoring, activities, teams, and execution workflows.",
    tag: "Active",
    updated: "Today",
    agents: [
      { label: "Task Ops", hint: "Plans & execution" },
      { label: "Reporting", hint: "KPIs & insights" },
      { label: "Audit Logs", hint: "Traceable actions" },
    ],
  },
  {
    id: "ops-advisor",
    name: "Operations Advisor",
    short: "OA",
    desc: "Agent-based operations support for NOC and field teams.",
    tag: "Beta",
    updated: "Yesterday",
    agents: [
      { label: "Troubleshooting", hint: "Guided diagnosis" },
      { label: "Network Health", hint: "Checks & signals" },
      { label: "Ticketing", hint: "Incidents & follow-ups" },
      { label: "Knowledge Base", hint: "Runbooks & SOPs" },
    ],
  },
  {
    id: "smart-helmet",
    name: "Smart Helmet",
    short: "SH",
    desc: "IoT safety insights, telemetry, and incident intelligence.",
    tag: "Internal",
    updated: "2 days ago",
    agents: [
      { label: "Telemetry", hint: "Live signals" },
      { label: "Anomaly", hint: "Risk detection" },
      { label: "Compliance", hint: "Safety checks" },
    ],
  },
  {
    id: "commedia-site",
    name: "Commedia Website",
    short: "CW",
    desc: "Marketing site content, sections, and experience updates.",
    tag: "Active",
    updated: "3 days ago",
    agents: [
      { label: "Content AI", hint: "Draft & refine" },
      { label: "SEO", hint: "Optimize pages" },
      { label: "Brand Guard", hint: "Consistency checks" },
    ],
  },
];

export default function Project() {
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [filter, setFilter] = useState<"All" | Tag>("All");

  const userPhoto = (localStorage.getItem("oa_user_photo") ?? "").trim();
  const userName = (localStorage.getItem("oa_user_name") ?? "Admin").trim();

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "A";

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

    let list = PROJECTS;
    if (filter !== "All") list = list.filter((p) => p.tag === filter);

    if (!q) return list;

    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.agents.some((a) => a.label.toLowerCase().includes(q))
    );
  }, [query, filter]);

  const onLogout = () => {
    setMenuOpen(false);
    navigate("/");
  };

  const onClear = () => {
    setSelected(null);
    setQuery("");
    setFilter("All");
  };

  const onContinue = () => {
    if (!selected) return;

  // ✅ Save selected project for dashboard header
  localStorage.setItem(
    "oa_selected_project",
    JSON.stringify({ id: selected.id, name: selected.name })
  );

  // ✅ Go to dashboard
  navigate("/dashboard");
  };

  return (
    <div className="oa-scroll oa-page">
      <style>{`
        :root{
          --bg:#07070b;
          --card: rgba(12,12,18,.46);
          --border: rgba(255,255,255,.14);
          --text: rgba(255,255,255,.92);
          --muted: rgba(255,255,255,.70);
          --muted2: rgba(255,255,255,.56);
          --purple1:#a855f7;
          --purple2:#7c3aed;
          --shadow: 0 24px 80px rgba(0,0,0,.60);
        }

        html, body, #root {
          width: 100% !important;
          height: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
        }
        body { background: var(--bg) !important; overflow-x: hidden !important; }
        #root { max-width: none !important; margin: 0 !important; padding: 0 !important; }
        *, *::before, *::after { box-sizing: border-box; }

        /* hide scrollbar but keep scrolling */
        .oa-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .oa-scroll::-webkit-scrollbar { width: 0; height: 0; }

        .oa-page{
          height: 100dvh;
          width: 100%;
          overflow-y: auto;
          overflow-x: hidden;
          color: var(--text);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, "Noto Sans", "Helvetica Neue", sans-serif;
          position: relative;
        }

        /* Background */
        @keyframes oaBgDrift {
          0%   { transform: translate3d(-1.2%, -0.8%, 0) scale(1.25); filter: blur(2px); }
          50%  { transform: translate3d( 1.4%,  1.0%, 0) scale(1.28); filter: blur(2.4px); }
          100% { transform: translate3d(-1.2%, -0.8%, 0) scale(1.25); filter: blur(2px); }
        }
        .oa-bg{
          position: fixed;
          inset: 0;
          background:
            radial-gradient(700px 700px at 80% 55%, rgba(168,85,247,.36), transparent 55%),
            radial-gradient(900px 900px at 18% 30%, rgba(124,58,237,.20), transparent 60%),
            radial-gradient(900px 900px at 50% 120%, rgba(168,85,247,.10), transparent 55%),
            linear-gradient(180deg, #07070b, #06060a);
          opacity: .95;
          pointer-events: none;
          animation: oaBgDrift 14s ease-in-out infinite;
          z-index: 0;
        }
        .oa-vignette{
          position: fixed;
          inset: 0;
          background: radial-gradient(1200px 800px at 50% 40%, transparent 40%, rgba(0,0,0,.60));
          pointer-events: none;
          z-index: 0;
        }

        /* Reference frame lines */
        .oa-frameV{
          position: fixed;
          top: 0;
          bottom: 0;
          left: clamp(10px, 1.6vw, 18px);
          width: 1px;
          background: linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.14), rgba(255,255,255,0));
          opacity: .55;
          pointer-events: none;
          z-index: 1;
        }
        .oa-frameH{
          position: fixed;
          left: 0;
          right: 0;
          top: clamp(92px, 11vw, 106px);
          height: 1px;
          background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.14), rgba(255,255,255,0));
          opacity: .55;
          pointer-events: none;
          z-index: 1;
        }

        /* Topbar */
        .oa-topbar{
          position: sticky;
          top: 0;
          z-index: 50;
          background: linear-gradient(180deg, rgba(7,7,11,.92), rgba(7,7,11,.55), rgba(7,7,11,0));
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
        .oa-topbarInner{
          width: min(1240px, 100%);
          margin: 0 auto;
          padding: 0 clamp(12px, 2.2vw, 22px);
        }
        .oa-topbarRow{
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          min-height: clamp(62px, 7.2vw, 76px);
        }
        .oa-logo{
          height: clamp(70px, 8.5vw, 105px);
          width: auto;
          display: block;
          object-fit: contain;
          filter: drop-shadow(0 8px 18px rgba(0,0,0,.45));
        }

        .oa-avatarBtn{
          width: clamp(36px, 5.2vw, 42px);
          height: clamp(36px, 5.2vw, 42px);
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.18);
          background: rgba(12,12,18,.42);
          display: grid;
          place-items: center;
          cursor: pointer;
          padding: 0;
          overflow: hidden;
          backdrop-filter: blur(10px);
        }
        .oa-avatarImg{ width: 100%; height: 100%; object-fit: cover; display: block; }
        .oa-avatarFallback{
          font-size: clamp(11px, 2.2vw, 12px);
          font-weight: 900;
          color: rgba(255,255,255,.92);
          letter-spacing: 0.02em;
        }

        .oa-menu{
          position: absolute;
          right: 0;
          top: 46px;
          min-width: 140px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(10,10,14,.70);
          box-shadow: 0 12px 28px rgba(0,0,0,.45);
          backdrop-filter: blur(10px);
          padding: 6px;
          z-index: 99;
        }
        .oa-menuItem{
          width: 100%;
          border: none;
          background: transparent;
          color: rgba(255,255,255,.90);
          padding: 9px 10px;
          border-radius: 10px;
          text-align: left;
          cursor: pointer;
          font-weight: 750;
          font-size: 13px;
        }
        .oa-menuItem:hover{ background: rgba(255,255,255,.06); }

        /* Main */
        .oa-main{
          position: relative;
          z-index: 2;
          width: 100%;
          padding: clamp(18px, 2.8vw, 26px) clamp(12px, 2.2vw, 22px) 88px;
        }

        .oa-shell{
          width: min(1240px, 100%);
          margin: 0 auto;
        }

        .oa-hero{
          margin-top: clamp(4px, 1vw, 10px);
          margin-bottom: clamp(14px, 1.8vw, 18px);
        }

        .oa-eyebrow{
          display: inline-flex;
          gap: 10px;
          align-items: center;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.04);
          color: rgba(255,255,255,.78);
          font-size: 12px;
          font-weight: 700;
        }

        .oa-title{
          margin: 14px 0 0;
          font-size: clamp(32px, 4.4vw, 54px);
          line-height: 1.05;
          letter-spacing: -0.02em;
          font-weight: 950;
          color: rgba(255,255,255,.94);
        }
        .oa-title span{
          color: var(--purple1);
          text-shadow: 0 18px 60px rgba(168,85,247,.22);
        }

        .oa-subtitle{
          margin: 10px 0 0;
          max-width: 980px;
          font-size: clamp(13px, 1.6vw, 16px);
          color: rgba(255,255,255,.70);
          line-height: 1.45;
        }

        .oa-toolbar{
          margin-top: clamp(14px, 2vw, 18px);
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
          justify-content: space-between;
        }

        .oa-search{
          flex: 1 1 380px;
          min-width: 240px;
          height: 46px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(10,10,14,.45);
          color: rgba(255,255,255,.90);
          padding: 0 14px;
          backdrop-filter: blur(10px);
        }
        .oa-search::placeholder{ color: rgba(255,255,255,.38); }
        .oa-search:focus{
          outline: none;
          border-color: rgba(168,85,247,.55);
          box-shadow: 0 0 0 4px rgba(168,85,247,.12);
        }

        .oa-filters{
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          align-items: center;
        }
        .oa-chip{
          height: 38px;
          padding: 0 12px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.05);
          color: rgba(255,255,255,.82);
          font-weight: 900;
          font-size: 12px;
          cursor: pointer;
          transition: transform .12s ease, filter .12s ease, background .12s ease, border-color .12s ease;
        }
        .oa-chip:hover{ transform: translateY(-1px); filter: brightness(1.06); }
        .oa-chip.active{
          border-color: rgba(168,85,247,.48);
          background: rgba(168,85,247,.14);
          color: rgba(233,213,255,.96);
        }

        .oa-clear{
          height: 46px;
          padding: 0 14px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.18);
          background: rgba(12,12,18,.42);
          color: rgba(255,255,255,.86);
          cursor: pointer;
          transition: transform .12s ease, filter .12s ease;
          flex: 0 0 auto;
        }
        .oa-clear:hover{ transform: translateY(-1px); filter: brightness(1.05); }
        .oa-clear:disabled{ opacity: .55; cursor: not-allowed; transform: none; filter: none; }

        /* Grid */
        .oa-grid{
          margin-top: clamp(14px, 1.8vw, 18px);
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: clamp(12px, 1.6vw, 14px);
        }

        /* Cards */
        .oa-card{
          text-align: left;
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(10,10,14,.46);
          padding: clamp(12px, 2.2vw, 16px);
          cursor: pointer;
          backdrop-filter: blur(10px);
          box-shadow: 0 22px 70px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06);
          transition: transform .18s ease, box-shadow .18s ease, background .18s ease, border-color .18s ease;
          position: relative;
          overflow: hidden;
        }
        .oa-card:before{
          content:"";
          position:absolute;
          inset:0;
          background:
            radial-gradient(500px 260px at 18% 25%, rgba(168,85,247,.12), transparent 55%),
            radial-gradient(420px 220px at 88% 75%, rgba(124,58,237,.10), transparent 55%);
          opacity: .9;
          pointer-events:none;
        }
        .oa-card:hover{
          transform: translateY(-6px);
          background: rgba(12,12,18,.58);
          border-color: rgba(255,255,255,.26);
          box-shadow: 0 26px 80px rgba(0,0,0,.60), 0 0 0 1px rgba(168,85,247,.12) inset;
        }

        .oa-cardTop{
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .oa-square{
          width: clamp(42px, 6vw, 46px);
          height: clamp(42px, 6vw, 46px);
          border-radius: 14px;
          display: grid;
          place-items: center;
          background: radial-gradient(120% 120% at 20% 10%, rgba(168,85,247,.40), rgba(124,58,237,.18));
          border: 1px solid rgba(255,255,255,.14);
          color: rgba(255,255,255,.92);
          font-weight: 950;
          letter-spacing: 0.02em;
          flex: 0 0 auto;
        }

        .oa-tag{
          font-size: 12px;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(255,255,255,.06);
          color: rgba(255,255,255,.80);
          font-weight: 900;
          flex: 0 0 auto;
        }
        .oa-tag.active{
          border-color: rgba(34,197,94,.25);
          background: rgba(34,197,94,.10);
          color: rgba(187,247,208,.95);
        }
        .oa-tag.beta{
          border-color: rgba(168,85,247,.30);
          background: rgba(168,85,247,.10);
          color: rgba(233,213,255,.95);
        }
        .oa-tag.internal{
          border-color: rgba(255,255,255,.20);
          background: rgba(255,255,255,.06);
          color: rgba(255,255,255,.82);
        }

        .oa-cardBody{
          position: relative;
          z-index: 2;
          margin-top: 12px;
        }
        .oa-name{
          font-size: 16px;
          font-weight: 950;
          color: rgba(255,255,255,.94);
          letter-spacing: -0.01em;
        }
        .oa-desc{
          margin-top: 6px;
          font-size: 13.5px;
          color: rgba(255,255,255,.68);
          line-height: 1.35;
        }

        /* Agent chips are just a preview */
        .oa-agentRow{
          position: relative;
          z-index: 2;
          margin-top: 12px;
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .oa-pill{
          font-size: 11px;
          font-weight: 900;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.05);
          color: rgba(255,255,255,.78);
        }

        .oa-cardFooter{
          position: relative;
          z-index: 2;
          margin-top: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          font-size: 12.5px;
          color: rgba(255,255,255,.70);
        }
        .oa-dot{
          width: 4px;
          height: 4px;
          border-radius: 999px;
          background: rgba(255,255,255,.35);
          display: inline-block;
          margin: 0 2px;
        }

        /* Bottom dock */
        .oa-dock{
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 60;
          padding: 12px clamp(12px, 2.2vw, 22px) 14px;
          background: linear-gradient(180deg, rgba(7,7,11,0), rgba(7,7,11,.72), rgba(7,7,11,.92));
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }
        .oa-dockInner{
          width: min(1240px, 100%);
          margin: 0 auto;
          border-radius: 18px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(10,10,14,.55);
          box-shadow: 0 22px 70px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06);
          padding: 12px 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .oa-dockLeft{
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .oa-dockBadge{
          width: 38px;
          height: 38px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          background: radial-gradient(120% 120% at 20% 10%, rgba(168,85,247,.42), rgba(124,58,237,.16));
          border: 1px solid rgba(255,255,255,.14);
          font-weight: 950;
          flex: 0 0 auto;
        }
        .oa-dockText{ min-width: 0; }
        .oa-dockText b{
          display: block;
          font-size: 13px;
          font-weight: 950;
          color: rgba(255,255,255,.94);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 56vw;
        }
        .oa-dockText span{
          display: block;
          font-size: 12px;
          color: rgba(255,255,255,.62);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 56vw;
        }

        .oa-ctaRow{
          display: flex;
          gap: 10px;
          flex: 0 0 auto;
        }
        .oa-primary{
          height: 44px;
          padding: 0 16px;
          border: none;
          border-radius: 14px;
          cursor: pointer;
          color: #fff;
          font-weight: 950;
          font-size: 12.5px;
          background: linear-gradient(90deg, var(--purple1), var(--purple2));
          box-shadow: 0 14px 36px rgba(168,85,247,.16);
          transition: transform .12s ease, filter .12s ease;
          min-width: 132px;
        }
        .oa-primary:hover{ transform: translateY(-1px); filter: brightness(1.05); }

        .oa-secondary{
          height: 44px;
          padding: 0 14px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.16);
          background: rgba(255,255,255,.05);
          color: rgba(255,255,255,.86);
          cursor: pointer;
          font-weight: 900;
        }

        /* Responsive */
        @media (max-width: 760px){
          .oa-grid{ grid-template-columns: 1fr; }
          .oa-ctaRow{ width: 100%; }
          .oa-primary{ flex: 1; }
          .oa-secondary{ flex: 0 0 auto; }
        }
        @media (prefers-reduced-motion: reduce){
          .oa-bg{ animation: none !important; }
          .oa-card, .oa-chip, .oa-clear, .oa-primary { transition: none !important; }
        }
      `}</style>

      <div className="oa-bg" aria-hidden="true" />
      <div className="oa-vignette" aria-hidden="true" />
      <div className="oa-frameV" aria-hidden="true" />
      <div className="oa-frameH" aria-hidden="true" />

      {/* Topbar */}
      <header className="oa-topbar">
        <div className="oa-topbarInner">
          <div className="oa-topbarRow">
            <img
              src={commediaLogo}
              alt="Commedia"
              className="oa-logo"
              draggable={false}
            />

            <div ref={menuRef} style={{ position: "relative" }}>
              <button
                type="button"
                className="oa-avatarBtn"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="User menu"
              >
                {userPhoto ? (
                  <img
                    src={userPhoto}
                    alt="User"
                    className="oa-avatarImg"
                    draggable={false}
                  />
                ) : (
                  <span className="oa-avatarFallback">{initials}</span>
                )}
              </button>

              {menuOpen && (
                <div className="oa-menu">
                  <button type="button" className="oa-menuItem" onClick={onLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="oa-main">
        <div className="oa-shell">
          <section aria-label="Select Project">
            <div className="oa-hero">
              <div className="oa-eyebrow">
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: "rgba(168,85,247,.9)",
                  }}
                />
                Workspace Selector
              </div>

              <h1 className="oa-title">
                Choose a <span>Project</span>
              </h1>

              <p className="oa-subtitle">
                Select a workspace to enter Operations Advisor. Agent selection happens on the next
                page—this step only chooses the project context.
              </p>

              <div className="oa-toolbar">
                <input
                  className="oa-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search projects, tags, agent keywords…"
                />

                <div className="oa-filters" aria-label="Filters">
                  {(["All", "Active", "Beta", "Internal"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`oa-chip ${filter === f ? "active" : ""}`}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="oa-clear"
                  onClick={onClear}
                  disabled={!query && !selected && filter === "All"}
                  style={{ opacity: query || selected || filter !== "All" ? 1 : 0.55 }}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="oa-grid" role="list">
              {filtered.map((p) => {
                const isActive = selected?.id === p.id;

                const tagClass =
                  p.tag === "Active" ? "active" : p.tag === "Beta" ? "beta" : "internal";

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelected(p)}
                    className="oa-card"
                    style={{
                      borderColor: isActive
                        ? "rgba(168,85,247,.60)"
                        : "rgba(255,255,255,.16)",
                      boxShadow: isActive
                        ? "0 26px 80px rgba(0,0,0,.60), 0 0 0 1px rgba(168,85,247,.22) inset"
                        : undefined,
                    }}
                    aria-label={`Select ${p.name}`}
                  >
                    <div className="oa-cardTop">
                      <div className="oa-square">{p.short}</div>
                      <span className={`oa-tag ${tagClass}`}>{p.tag}</span>
                    </div>

                    <div className="oa-cardBody">
                      <div className="oa-name">{p.name}</div>
                      <div className="oa-desc">{p.desc}</div>
                    </div>

                    <div className="oa-agentRow" aria-label="Included agents preview">
                      {p.agents.slice(0, 3).map((a) => (
                        <span key={a.label} className="oa-pill">
                          {a.label}
                        </span>
                      ))}
                      {p.agents.length > 3 && (
                        <span className="oa-pill">+{p.agents.length - 3} more</span>
                      )}
                    </div>

                    <div className="oa-cardFooter">
                      <span style={{ opacity: 0.65 }}>Updated:</span>
                      <span style={{ opacity: 0.92, fontWeight: 800 }}>{p.updated}</span>
                      <span className="oa-dot" aria-hidden="true" />
                      <span style={{ opacity: 0.75 }}>
                        {isActive ? "Selected" : "Click to select"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      {/* Bottom dock */}
      {selected && (
        <div className="oa-dock" role="region" aria-label="Selected project actions">
          <div className="oa-dockInner">
            <div className="oa-dockLeft">
              <div className="oa-dockBadge">{selected.short}</div>
              <div className="oa-dockText">
                <b>{selected.name}</b>
                <span>{selected.desc}</span>
              </div>
            </div>

            <div className="oa-ctaRow">
              <button type="button" className="oa-secondary" onClick={onClear}>
                Reset
              </button>
              <button type="button" className="oa-primary" onClick={onContinue}>
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
