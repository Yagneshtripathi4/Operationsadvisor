// src/Pages/Packets.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import commediaLogo from "../assets/commedia-logo.png";
import sendSvg from "../assets/Send.svg";
import sidebarIcon from "../assets/sidebar.svg";
import addSvg from "../assets/add.svg";

type Msg = {
  id: string;
  role: "assistant" | "user";
  text: string;
  time: string;
};

function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function Packets() {
  const navigate = useNavigate();

  // ✅ Project name (always show the selected project, not the fallback text)
const PROJECT_KEYS = [
  "oa_selected_project_name",  // your intended key
  "oa_project_name",
  "selected_project_name",
  "selectedProjectName",
  "oa_selected_project",       // sometimes stored as an object JSON
];

function stripQuotes(v: string) {
  return v.replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1").trim();
}

function readProjectName() {
  for (const k of PROJECT_KEYS) {
    const raw = localStorage.getItem(k);
    if (!raw) continue;

    const cleaned = stripQuotes(String(raw).trim());
    if (!cleaned || cleaned === "null" || cleaned === "undefined") continue;

    // if it's JSON (like {"name":"Project X"}), extract the name
    if ((cleaned.startsWith("{") && cleaned.endsWith("}")) || (cleaned.startsWith("[") && cleaned.endsWith("]"))) {
      try {
        const obj: any = JSON.parse(cleaned);
        const name =
          obj?.name ??
          obj?.project_name ??
          obj?.projectName ??
          obj?.title ??
          obj?.label;

        if (typeof name === "string" && name.trim()) return name.trim();
      } catch {
        // ignore JSON parse errors and treat as plain string
      }
    }

    // otherwise treat as plain string name
    if (cleaned.trim()) return cleaned.trim();
  }

  return "Selected Project";
}

const [projectName, setProjectName] = useState(() => readProjectName());

useEffect(() => {
  const sync = () => setProjectName(readProjectName());

  const onStorage = (e: StorageEvent) => {
    if (!e.key || PROJECT_KEYS.includes(e.key)) sync();
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener("focus", sync);
  document.addEventListener("visibilitychange", sync);

  // also sync once on mount
  sync();

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("focus", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}, []);

  const agentName = "Packets";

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

  // Sidebar (ChatGPT-like collapse)
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const v = localStorage.getItem("oa_sidebar_open");
    return v ? v === "1" : true;
  });
  const toggleSidebar = () => {
    setSidebarOpen((v) => {
      const nv = !v;
      localStorage.setItem("oa_sidebar_open", nv ? "1" : "0");
      return nv;
    });
  };

  // Avatar menu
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

  const onLogout = () => {
    setMenuOpen(false);
    navigate("/");
  };

  const onDashboard = () => {
    setMenuOpen(false);
    navigate("/dashboard");
  };

  // Chat state
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>(() => [
    {
      id: "m1",
      role: "assistant",
      text:
        "Hey — I’m the Packets agent. Share a symptom (loss/latency/DNS/VPN/app issue) and I’ll guide you through " +
        "packet-level checks: capture strategy, filters, what fields matter, and how to interpret TCP/TLS/HTTP/DNS. " +
        "Once live data is connected, I’ll correlate captures with device/flow data.",
      time: nowTime(),
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const t = nowTime();

    setMessages((prev) => [
      ...prev,
      { id: uid(), role: "user", text: trimmed, time: t },
      {
        id: uid(),
        role: "assistant",
        text:
          "Got it. When live packet/device/flow data is connected, I’ll respond with the best capture point, " +
          "exact filters to use, and what to look for in TCP/TLS/HTTP/DNS for this symptom.",
        time: t,
      },
    ]);

    setInput("");
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const canSend = input.trim().length > 0;

  // Quick actions (Packets)
  const quickActions = useMemo(
    () => ["Capture plan", "Wireshark filters", "TCP issues", "DNS / TLS checks"] as const,
    []
  );

  // Sidebar items (Packets)
  const recentChats = useMemo(
    () => [
      { id: "c1", title: "Capture plan • where to tap" },
      { id: "c2", title: "Wireshark filters • tcp/dns/tls" },
      { id: "c3", title: "TCP issues • retransmits/zero window" },
      { id: "c4", title: "DNS/TLS checks • timeouts/alerts" },
    ],
    []
  );

  // Auto-grow textarea (so box expands instead of text going right)
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const resizeTA = () => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "0px";
    const max = 220;
    const next = Math.min(el.scrollHeight, max);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > max ? "auto" : "hidden";
  };

  useEffect(() => {
    resizeTA();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    resizeTA();
  }, [input]);

  const resetChat = () => {
    setMessages([
      {
        id: uid(),
        role: "assistant",
        text:
          "Hey — I’m the Packets agent. Share a symptom (loss/latency/DNS/VPN/app issue) and I’ll guide you through " +
          "packet-level checks: capture strategy, filters, what fields matter, and how to interpret TCP/TLS/HTTP/DNS. " +
          "Once live data is connected, I’ll correlate captures with device/flow data.",
        time: nowTime(),
      },
    ]);
    setInput("");
  };

  return (
    <div className="oa-page oa-scroll">
      <style>{`
        :root{
          --bg:#07070b;
          --border: rgba(255,255,255,.12);
          --text: rgba(255,255,255,.92);
          --muted: rgba(255,255,255,.62);
          --muted2: rgba(255,255,255,.44);
          --purple1:#a855f7;
          --purple2:#7c3aed;

          --sbOpen: 290px;
          --sbClosed: 76px;
          --contentW: min(760px, 92%);
        }

        html, body, #root { height:100% !important; width:100% !important; margin:0 !important; padding:0 !important; overflow:hidden !important; }
        body{ background: var(--bg) !important; overflow:hidden !important; }
        #root{ max-width:none !important; }
        *, *::before, *::after{ box-sizing:border-box; }

        .oa-scroll { scrollbar-width:none; -ms-overflow-style:none; }
        .oa-scroll::-webkit-scrollbar{ width:0; height:0; }

        @keyframes drift{
          0%{ transform: translate3d(-1.2%,-0.8%,0) scale(1.25); filter: blur(2px); }
          50%{ transform: translate3d( 1.4%, 1.0%,0) scale(1.28); filter: blur(2.4px); }
          100%{ transform: translate3d(-1.2%,-0.8%,0) scale(1.25); filter: blur(2px); }
        }

        .oa-page{
          height:100dvh;
          width:100%;
          color: var(--text);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, "Noto Sans", "Helvetica Neue", sans-serif;
          position:relative;
          overflow:hidden;
        }

        .bg{
          position:fixed; inset:0;
          background:
            radial-gradient(900px 800px at 80% 35%, rgba(168,85,247,.26), transparent 58%),
            radial-gradient(900px 800px at 15% 35%, rgba(124,58,237,.16), transparent 60%),
            radial-gradient(1000px 900px at 55% 120%, rgba(168,85,247,.10), transparent 60%),
            linear-gradient(180deg, #07070b, #06060a);
          opacity:.95;
          pointer-events:none;
          animation: drift 14s ease-in-out infinite;
        }
        .vignette{
          position:fixed; inset:0;
          background: radial-gradient(1200px 900px at 55% 40%, transparent 35%, rgba(0,0,0,.68));
          pointer-events:none;
        }

        /* ===== LAYOUT ===== */
        .shell{
          position:relative;
          z-index:2;
          height:100%;
          display:flex;
          min-height:0;
        }

        /* ===== SIDEBAR ===== */
        .sidebar{
          width: ${sidebarOpen ? "var(--sbOpen)" : "var(--sbClosed)"};
          flex: 0 0 auto;
          background: rgba(7,7,11,.76);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          transition: width .18s ease;
          display:flex;
          flex-direction:column;
          min-height:0;
        }

        .sbHeader{
          padding: 12px 12px 10px;
          display:flex;
          align-items:center;
          justify-content: space-between;
          gap:10px;
        }

        /* closed header becomes a small vertical stack (sidebar icon then + icon) */
        .sidebarClosed .sbHeader{
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 10px;
          padding: 12px 10px 8px;
        }
        .sidebarClosed .sbLogo{ display:none; }

        .sbLogo{
          display:flex;
          align-items:center;
          gap:10px;
          min-width:0;
        }
        .sbLogo img{
          height: 56px;
          width:auto;
          display:block;
          object-fit:contain;
          filter: drop-shadow(0 10px 18px rgba(0,0,0,.55));
        }

        .sbToggle{
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid transparent;
          background: transparent;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
          transition: background .12s ease, border-color .12s ease, transform .12s ease;
          flex: 0 0 auto;
        }
        .sbToggle:hover{
          background: rgba(255,255,255,.06);
          border-color: rgba(255,255,255,.10);
          transform: translateY(-1px);
        }
        .sbToggle img{
          width: 18px;
          height: 18px;
          display:block;
          opacity:.92;
          filter: drop-shadow(0 6px 14px rgba(0,0,0,.35));
        }

        /* collapsed New Chat (+) icon button under sidebar icon */
        .sbAdd{
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid transparent;
          background: transparent;
          cursor:pointer;
          display:none;
          align-items:center;
          justify-content:center;
          transition: background .12s ease, border-color .12s ease, transform .12s ease;
        }
        .sbAdd:hover{
          background: rgba(255,255,255,.06);
          border-color: rgba(255,255,255,.10);
          transform: translateY(-1px);
        }
        .sbAdd img{
          width: 18px;
          height: 18px;
          display:block;
          opacity:.92;
          filter: drop-shadow(0 6px 14px rgba(0,0,0,.35));
        }
        .sidebarClosed .sbAdd{ display:flex; }

        .sbBody{
          padding: 0 12px 12px;
          display:flex;
          flex-direction:column;
          gap: 10px;
          min-height:0;
          flex: 1 1 auto;
        }

        .sbNew{
          width:100%;
          height: 40px;
          border-radius: 12px;
          border: 1px solid rgba(168,85,247,.28);
          background: rgba(168,85,247,.10);
          color: rgba(233,213,255,.96);
          font-weight: 900;
          font-size: 13px;
          cursor:pointer;
          display:${sidebarOpen ? "flex" : "none"};
          align-items:center;
          justify-content:center;
          gap:8px;
        }
        .sbNew:hover{ filter: brightness(1.06); }

        /* Hide list completely in collapsed mode (no dots) */
        .sidebarClosed .sbBody{ display:none; }

        .sbList{
          flex: 1 1 auto;
          min-height:0;
          overflow:auto;
          padding: 2px 4px 0;
        }

        .sbSectionTitle{
          padding: 10px 6px 6px;
          font-size: 11px;
          letter-spacing: .10em;
          color: rgba(255,255,255,.45);
          font-weight: 950;
          text-transform: uppercase;
        }

        .sbItem{
          width:100%;
          border:none;
          background: transparent;
          color: rgba(255,255,255,.84);
          padding: 10px 8px;
          border-radius: 12px;
          cursor:pointer;
          display:flex;
          align-items:center;
          gap:10px;
          text-align:left;
          font-weight: 800;
          font-size: 12px;
        }
        .sbItem:hover{ background: rgba(255,255,255,.05); }

        .sbDot{
          width: 8px; height: 8px; border-radius: 999px;
          background: rgba(168,85,247,.85);
          box-shadow: 0 0 0 3px rgba(168,85,247,.12);
          flex: 0 0 auto;
        }
        .sbItem span{
          white-space: nowrap;
          overflow:hidden;
          text-overflow: ellipsis;
        }

        /* Selected project pinned at bottom (only when sidebar open) */
        .sbBottom{
          padding: 12px;
          display:flex;
          align-items:center;
          justify-content: space-between;
          gap:10px;
          border-top: 1px solid rgba(255,255,255,.08);
          margin-top: auto;
        }
        .sidebarClosed .sbBottom{ display:none; }

        .sbSelected{
          display:block;
          min-width:0;
        }
        .sbSelected b{
          display:block;
          font-size: 12px;
          font-weight: 950;
          color: rgba(233,213,255,.96);
          white-space: nowrap;
          overflow:hidden;
          text-overflow: ellipsis;
        }
        .sbSelected small{
          display:block;
          margin-top: 2px;
          font-size: 11px;
          font-weight: 850;
          color: rgba(255,255,255,.45);
          white-space: nowrap;
          overflow:hidden;
          text-overflow: ellipsis;
        }

        .sbDash{
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid transparent;
          background: transparent;
          color: rgba(255,255,255,.80);
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
        }
        .sbDash:hover{
          background: rgba(255,255,255,.06);
          border-color: rgba(255,255,255,.10);
        }

        /* ===== MAIN ===== */
        .main{
          flex: 1 1 auto;
          min-width:0;
          display:flex;
          flex-direction:column;
          min-height:0;
        }

        .topbar{
          position:sticky;
          top:0;
          z-index:30;
          background: linear-gradient(180deg, rgba(7,7,11,.88), rgba(7,7,11,.55), rgba(7,7,11,0));
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        .topInner{
          height: 60px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          padding: 0 16px;
          gap:12px;
        }

        .crumbs{
          color: rgba(255,255,255,.72);
          font-weight: 900;
          font-size: 13px;
          white-space: nowrap;
          overflow:hidden;
          text-overflow: ellipsis;
        }
        .accent{
          color: rgba(168,85,247,.92);
          font-weight: 950;
        }
        .sep{ opacity:.35; }

        .right{
          display:flex;
          align-items:center;
          gap:10px;
          flex: 0 0 auto;
        }
        .ghostBtn{
          height: 36px;
          padding: 0 12px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.04);
          color: rgba(255,255,255,.84);
          font-weight: 900;
          cursor:pointer;
        }
        .ghostBtn:hover{ filter: brightness(1.06); }

        /* Avatar */
        .avatarWrap{ position:relative; }
        .avatarBtn{
          width: 38px;
          height: 38px;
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
          top: 46px;
          min-width: 180px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(10,10,14,.78);
          box-shadow: 0 12px 28px rgba(0,0,0,.45);
          backdrop-filter: blur(10px);
          padding: 8px;
          z-index: 99;
        }
        .menuItem{
          width:100%;
          border:none;
          background:transparent;
          color: rgba(255,255,255,.90);
          padding: 10px 10px;
          border-radius: 12px;
          text-align:left;
          cursor:pointer;
          font-weight: 900;
          font-size: 13px;
        }
        .menuItem:hover{ background: rgba(255,255,255,.06); }

        /* ===== CHAT ===== */
        .chatArea{
          flex: 1 1 auto;
          min-height:0;
          overflow:auto;
          padding: 18px 0 8px;
        }
        .chatArea::-webkit-scrollbar{ width:0; height:0; }

        .chatInner{
          width: var(--contentW);
          margin: 0 auto;
        }

        .suggestRow{
          display:flex;
          gap:8px;
          flex-wrap:wrap;
          padding: 8px 0 14px;
        }
        .chip{
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.03);
          color: rgba(255,255,255,.84);
          border-radius: 999px;
          padding: 8px 12px;
          font-weight: 900;
          font-size: 12px;
          cursor:pointer;
        }
        .chip:hover{
          border-color: rgba(168,85,247,.45);
          background: rgba(168,85,247,.10);
          color: rgba(233,213,255,.95);
        }

        .msgRow{ display:flex; margin: 14px 0; }
        .msgRow.user{ justify-content:flex-end; }
        .msgRow.assistant{ justify-content:flex-start; }

        .bubble{
          max-width: min(680px, 100%);
          border-radius: 16px;
          padding: 12px 12px;
        }
        .bubble.user{
          border: 1px solid rgba(168,85,247,.22);
          background: rgba(168,85,247,.12);
        }
        .bubble.assistant{
          padding: 0;
          border: none;
          background: transparent;
        }

        .bubbleText{
          margin:0;
          line-height: 1.5;
          font-size: 12px;
          color: rgba(255,255,255,.92);
          font-weight: 800;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }
        .time{
          margin-top: 6px;
          font-size: 11px;
          color: rgba(255,255,255,.45);
          font-weight: 800;
        }
        .bubble.assistant .time{ margin-top: 8px; }

        /* ===== COMPOSER ===== */
        .composer{
          flex: 0 0 auto;
          padding: 10px 0 16px;
          background: linear-gradient(180deg, rgba(7,7,11,0), rgba(7,7,11,.72));
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        .composerInner{
          width: var(--contentW);
          margin: 0 auto;
        }

        .inputWrap{ position:relative; }

        .input{
          width:100%;
          min-height: 54px;
          max-height: 220px;
          border-radius: 18px;
          border: 1px solid rgba(168,85,247,.42);
          background: rgba(10,10,14,.38);
          color: rgba(255,255,255,.92);
          padding: 14px 64px 14px 16px;
          font-weight: 850;
          outline:none;
          resize: none;
          overflow-x:hidden;
          overflow-wrap:anywhere;
          white-space: pre-wrap;
          line-height: 1.35;
        }
        .input::placeholder{ color: rgba(255,255,255,.36); }
        .input:focus{
          border-color: rgba(168,85,247,.75);
          box-shadow: 0 0 0 4px rgba(168,85,247,.12);
        }

        .sendBtn{
          position:absolute;
          right: 10px;
          bottom: 10px;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          border: 1px solid rgba(168,85,247,.55);
          background: rgba(255,255,255,.03);
          cursor:pointer;

          display:flex;
          align-items:center;
          justify-content:center;
          transition: transform .12s ease, background .12s ease, border-color .12s ease, filter .12s ease, opacity .12s ease;
        }
        .sendBtn:hover{
          background: rgba(168,85,247,.18);
          border-color: rgba(168,85,247,.85);
          filter: brightness(1.05);
          transform: translateY(-1px);
        }
        .sendBtn:disabled{
          opacity: .45;
          cursor: not-allowed;
          transform: none;
          filter: none;
        }

        .sendBtn img{
          width: 18px;
          height: 18px;
          display:block;
          transform: translate(-1px, 2px) scale(1);
        }

        @media (prefers-reduced-motion: reduce){
          .bg{ animation:none !important; }
          .sidebar{ transition:none !important; }
        }
      `}</style>

      <div className="bg" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <div className="shell">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? "" : "sidebarClosed"}`}>
          <div className="sbHeader">
            <div className="sbLogo" title="Commedia">
              <img src={commediaLogo} alt="Commedia" draggable={false} />
            </div>

            <button
              className="sbToggle"
              type="button"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            >
              <img src={sidebarIcon} alt="" draggable={false} />
            </button>

            {/* collapsed: + icon directly under sidebar icon */}
            <button
              className="sbAdd"
              type="button"
              onClick={resetChat}
              aria-label="New chat"
              title="New chat"
            >
              <img src={addSvg} alt="" draggable={false} />
            </button>
          </div>

          <div className="sbBody">
            <button className="sbNew" type="button" onClick={resetChat}>
              <span style={{ fontWeight: 950 }}>＋</span> New chat
            </button>

            <div className="sbList oa-scroll">
              <div className="sbSectionTitle">Recent</div>
              {recentChats.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="sbItem"
                  onClick={() => send(c.title)}
                  title={c.title}
                >
                  <span className="sbDot" aria-hidden="true" />
                  <span>{c.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sbBottom">
            <div className="sbSelected">
              <b>{projectName}</b>
              <small>{agentName}</small>
            </div>

            <button
              className="sbDash"
              type="button"
              onClick={onDashboard}
              aria-label="Dashboard"
              title="Dashboard"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 13h7V4H4v9Zm9 7h7V11h-7v9ZM4 20h7v-5H4v5Zm9-9h7V4h-7v7Z"
                  fill="currentColor"
                  opacity="0.9"
                />
              </svg>
            </button>
          </div>
        </aside>

        {/* Main */}
        <section className="main">
          <header className="topbar">
            <div className="topInner">
              <div className="crumbs" title={`${projectName} • ${agentName}`}>
                <span>Project:</span> <span className="accent">{projectName}</span>
                <span className="sep"> • </span>
                <span>Agent:</span> <span className="accent">{agentName}</span>
              </div>

              <div className="right">
                <button type="button" className="ghostBtn" onClick={onDashboard}>
                  Dashboard
                </button>

                <div ref={menuRef} className="avatarWrap">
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
                      <button type="button" className="menuItem" onClick={onDashboard}>
                        Dashboard
                      </button>
                      <button type="button" className="menuItem" onClick={onLogout}>
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          <div className="chatArea oa-scroll" aria-label="Chat area">
            <div className="chatInner">
              <div className="suggestRow" aria-label="Quick actions">
                {quickActions.map((q) => (
                  <button key={q} type="button" className="chip" onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>

              {messages.map((m) => (
                <div key={m.id} className={`msgRow ${m.role}`}>
                  <div className={`bubble ${m.role}`}>
                    <p className="bubbleText">{m.text}</p>
                    <div className="time">{m.time}</div>
                  </div>
                </div>
              ))}

              <div ref={chatEndRef} />
            </div>
          </div>

          <div className="composer">
            <div className="composerInner">
              <div className="inputWrap">
                <textarea
                  ref={taRef}
                  className="input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Describe the packet issue… (app/symptom/ip/port)"
                  aria-label="Message input"
                  rows={1}
                />

                <button
                  type="button"
                  className="sendBtn"
                  onClick={() => send(input)}
                  disabled={!canSend}
                  aria-label="Send"
                  title={canSend ? "Send" : "Type a message"}
                >
                  <img src={sendSvg} alt="" draggable={false} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
