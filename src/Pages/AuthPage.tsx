import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import commediaLogo from "../assets/commedia-logo.png";
import opsArt from "../assets/Operationsadvisor.png";
import googleIcon from "../assets/google.png"; // ✅ add this

type Props = {
  initialView?: "signup" | "login";
};

export default function AuthPage({ initialView = "signup" }: Props) {
  const navigate = useNavigate();

  // ✅ Flip control
  const [view, setView] = useState<"signup" | "login">(initialView);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  // ─────────────────────────────────────────────────────────────
  // SIGNUP STATE (unchanged)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [cpw, setCpw] = useState("");
  const [agree, setAgree] = useState(false);

  const pwMatch = useMemo(() => {
    if (!pw && !cpw) return true;
    return pw === cpw;
  }, [pw, cpw]);

  const canCreate =
    agree &&
    firstName.trim() &&
    lastName.trim() &&
    email.trim() &&
    pw.trim() &&
    cpw.trim() &&
    pwMatch;

  const onCreateAccount = () => {
    console.log("Create account:", { firstName, lastName, email });
    navigate("/project"); // ✅ goes to Project.tsx
  };

  // ─────────────────────────────────────────────────────────────
  // LOGIN STATE (new)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPw, setLoginPw] = useState("");

  const canLogin = loginEmail.trim() && loginPw.trim();

  const onLogin = () => {
    console.log("Login:", { loginEmail });
    navigate("/project"); // ✅ goes to Project.tsx
  };

  const onGoogle = () => {
    // later integrate real Google auth
    navigate("/project"); // ✅ goes to Project.tsx
  };

  return (
    <div className="oa-page">
      <style>{`
        :root{
          --bg:#0a0b10;
          --card: rgba(18, 20, 28, .40);
          --border: rgba(255,255,255,.12);
          --text: rgba(255,255,255,.92);
          --muted: rgba(255,255,255,.60);
          --muted2: rgba(255,255,255,.48);
          --purple1:#a855f7;
          --purple2:#7c3aed;
          --shadow: 0 24px 80px rgba(0,0,0,.60);
        }

        html, body, #root { height:100%; width:100%; margin:0; padding:0; }
        body { background: var(--bg); overflow:hidden; }
        *, *::before, *::after { box-sizing: border-box; }

        /* ✅ OUTER SPACE MINIMIZED (without changing gap between cards) */
        .oa-page{
          position: relative;
          height: 100dvh;
          width: 100%;
          color: var(--text);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, "Noto Sans", "Helvetica Neue", sans-serif;
          display:flex;
          align-items:center;
          justify-content:center;
          padding: clamp(6px, 0.9vw, 12px);
        }

        .oa-bg{
          position:absolute;
          inset:-20%;
          background:
            radial-gradient(900px 700px at 18% 40%, rgba(168,85,247,.40), transparent 60%),
            radial-gradient(900px 700px at 78% 60%, rgba(45,212,191,.22), transparent 60%),
            radial-gradient(900px 700px at 55% 10%, rgba(124,58,237,.22), transparent 62%),
            radial-gradient(1200px 900px at 50% 120%, rgba(168,85,247,.10), transparent 60%),
            linear-gradient(180deg, #090a10, #07070b);
          filter: blur(2px);
          opacity: .95;
          pointer-events:none;
        }

        .oa-vignette{
          position:absolute;
          inset:0;
          background: radial-gradient(1200px 900px at 50% 45%, transparent 35%, rgba(0,0,0,.70));
          pointer-events:none;
        }

        /* ✅ Wrapper grows more on desktop (fills outer sides), gap between cards unchanged */
        .oa-wrap{
          position: relative;
          z-index: 2;
          width: min(1560px, calc(100vw - 16px));
          display:grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(14px, 1.6vw, 18px);
          align-items: stretch;
        }

        .oa-card{
          position: relative;
          border-radius: 18px;
          background: var(--card);
          border: 1px solid var(--border);
          box-shadow: var(--shadow);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          overflow:hidden;
          /* ✅ Fill height properly on desktop */
          min-height: max(620px, calc(100dvh - 24px));
        }

        .oa-card:before{
          content:"";
          position:absolute;
          inset:0;
          background:
            radial-gradient(600px 300px at 18% 20%, rgba(168,85,247,.14), transparent 55%),
            radial-gradient(500px 260px at 80% 75%, rgba(45,212,191,.08), transparent 55%);
          pointer-events:none;
          opacity:.9;
        }

        /* ===== LEFT CARD ===== */
        .oa-left{
          position: relative;
          padding: clamp(18px, 2.2vw, 28px);
          height: 100%;
          display:flex;
          flex-direction:column;
          justify-content:space-between;
        }

        .oa-leftTop{ position: relative; z-index: 3; }

        .oa-title{
          margin:0;
          line-height: .95;
          letter-spacing: -0.02em;
          font-weight: 900;
          font-size: clamp(28px, 3.2vw, 44px);
        }

        .oa-title .op{ color: rgba(255,255,255,.92); }
        .oa-title .adv{
          display:block;
          background: linear-gradient(90deg, var(--purple1), var(--purple2), #d946ef);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        /* ✅ LEFT IMAGE COVERS WHOLE CARD */
        .oa-leftArt{
          position:absolute;
          inset:0;
          z-index: 1;
          padding: 0;
          pointer-events:none;
        }

        .oa-opsImg{
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          opacity: .92;
          filter: saturate(1.05) contrast(1.05);
          mix-blend-mode: normal;
        }

        /* ✅ overlay for readability + blend */
        .oa-leftArt:after{
          content:"";
          position:absolute;
          inset:0;
          background:
            linear-gradient(180deg, rgba(10,11,16,.72) 0%, rgba(10,11,16,.18) 45%, rgba(10,11,16,.78) 100%),
            radial-gradient(900px 700px at 20% 25%, rgba(168,85,247,.18), transparent 60%),
            radial-gradient(900px 700px at 85% 70%, rgba(45,212,191,.10), transparent 60%);
        }

        .oa-leftBottom{
          position: relative;
          z-index: 3;
          max-width: 520px;
          color: rgba(255,255,255,.98); /* ✅ white */
          font-size: 15px;              /* ✅ bigger */
          font-weight: 650;             /* ✅ bolder */
          line-height: 1.45;
        }

        /* ===== RIGHT CARD BASE (UNCHANGED) ===== */
        .oa-right{
          padding: clamp(18px, 2.2vw, 28px);
          height: 100%;
          display:flex;
          flex-direction:column;
          justify-content:center;
          gap: 14px;
        }

        .oa-rightBrand{
          position:absolute;
          top: 18px;
          right: 18px;
          z-index: 10;
          user-select:none;
        }
        .oa-rightBrand img{
          width: 92px;
          height: auto;
          display:block;
          opacity:.92;
          filter: drop-shadow(0 12px 28px rgba(0,0,0,.55));
        }

        .oa-right h2{
          margin:0;
          font-size: 18px;
          font-weight: 900;
          letter-spacing: -0.01em;
          color: rgba(255,255,255,.92);
        }

        .oa-form{
          margin-top: 2px;
          display:flex;
          flex-direction:column;
          gap: 10px;
        }

        .oa-row2{
          display:grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .oa-row2 .oa-input{ min-width: 0; }

        .oa-input{
          width: 100%;
          height: 40px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.10);
          background: rgba(255,255,255,.06);
          color: rgba(255,255,255,.88);
          padding: 0 12px;
          outline: none;
        }

        .oa-input::placeholder{ color: rgba(255,255,255,.35); }

        .oa-input:focus{
          border-color: rgba(168,85,247,.55);
          box-shadow: 0 0 0 4px rgba(168,85,247,.10);
        }

        .oa-check{
          display:flex;
          align-items:center;
          gap: 10px;
          margin-top: 2px;
          user-select:none;
          color: rgba(255,255,255,.70);
          font-size: 11.5px;
        }
        .oa-check input{
          width: 14px;
          height: 14px;
          accent-color: var(--purple1);
        }

        .oa-primary{
          height: 42px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          color: #fff;
          font-weight: 900;
          font-size: 12.5px;
          background: linear-gradient(90deg, var(--purple1), var(--purple2));
          box-shadow: 0 14px 36px rgba(168,85,247,.16);
          transition: transform .12s ease, filter .12s ease;
        }
        .oa-primary:hover{ transform: translateY(-1px); filter: brightness(1.05); }
        .oa-primary:disabled{
          opacity: .55;
          cursor: not-allowed;
          transform: none;
          filter: none;
        }

        .oa-divider{
          display:flex;
          align-items:center;
          gap: 10px;
          margin: 6px 0 0;
          color: rgba(255,255,255,.40);
          font-size: 11px;
        }
        .oa-divider:before,
        .oa-divider:after{
          content:"";
          height: 1px;
          flex: 1;
          background: rgba(255,255,255,.10);
        }

        .oa-social{
          height: 40px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,.12);
          background: rgba(255,255,255,.06);
          color: rgba(255,255,255,.86);
          font-weight: 800;
          font-size: 12px;
          cursor: pointer;
          display:flex;
          align-items:center;
          justify-content:center;
          gap: 8px;
          transition: transform .12s ease, filter .12s ease;
        }
        .oa-social:hover{ transform: translateY(-1px); filter: brightness(1.06); }

        .oa-footer{
          margin-top: 2px;
          text-align:center;
          font-size: 11px;
          color: rgba(255,255,255,.50);
        }
        .oa-link{
          background: transparent;
          border: none;
          color: rgba(168,85,247,.95);
          font-weight: 900;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .oa-error{
          font-size: 11px;
          color: rgba(255,255,255,.62);
        }
        .oa-error b{ color: rgba(255,107,107,.95); }

        /* ✅ FLIP ANIMATION (only affects RIGHT card content) */
        .oa-flip{
          position: relative;
          height: 100%;
          width: 100%;
          perspective: 1200px;
        }
        .oa-flipInner{
          position: absolute;
          inset: 0;
          transform-style: preserve-3d;
          transition: transform .65s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .oa-flip.is-login .oa-flipInner{
          transform: rotateY(180deg);
        }
        .oa-face{
          position: absolute;
          inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .oa-face.back{
          transform: rotateY(180deg);
        }

        /* ✅ tiny helper for google.png */
        .oa-googleIcon{
          width: 35px;
          height: 60px;
          display:block;
          object-fit: contain;
        }

        /* Responsive stack */
        @media (max-width: 940px){
          body{ overflow:auto; }
          .oa-page{ min-height:100dvh; height:auto; padding: 14px; }
          .oa-wrap{ grid-template-columns: 1fr; width: min(760px, 96vw); }
          .oa-card{ min-height: unset; }
          .oa-leftArt{ position:absolute; }
        }

        @media (max-width: 520px){
          .oa-row2{ grid-template-columns: 1fr; }
          .oa-rightBrand img{ width: 82px; }
        }
      `}</style>

      <div className="oa-bg" aria-hidden="true" />
      <div className="oa-vignette" aria-hidden="true" />

      <div className="oa-wrap">
        {/* LEFT CARD */}
        <section className="oa-card">
          <div className="oa-left">
            {/* ✅ full-cover background image */}
            <div className="oa-leftArt" aria-hidden="true">
              <img className="oa-opsImg" src={opsArt} alt="" draggable={false} />
            </div>

            <div className="oa-leftTop">
              <h1 className="oa-title">
                <span className="op">OPERATIONS</span>
                <span className="adv">ADVISOR</span>
              </h1>
            </div>

            <div className="oa-leftBottom">
              Your comprehensive solution for operational excellence
            </div>
          </div>
        </section>

        {/* RIGHT CARD (FLIP) */}
        <section className="oa-card" style={{ position: "relative" }}>
          <div className="oa-rightBrand">
            <img src={commediaLogo} alt="Commedia" draggable={false} />
          </div>

          <div className={`oa-flip ${view === "login" ? "is-login" : ""}`}>
            <div className="oa-flipInner">
              {/* FRONT: SIGNUP */}
              <div className="oa-face front">
                <div className="oa-right">
                  <h2>Create an account</h2>

                  <div className="oa-form">
                    <div className="oa-row2">
                      <input
                        className="oa-input"
                        placeholder="First Name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                      <input
                        className="oa-input"
                        placeholder="Last Name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>

                    <input
                      className="oa-input"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <input
                      className="oa-input"
                      placeholder="Create Password"
                      type="password"
                      value={pw}
                      onChange={(e) => setPw(e.target.value)}
                    />

                    <input
                      className="oa-input"
                      placeholder="Confirm Password"
                      type="password"
                      value={cpw}
                      onChange={(e) => setCpw(e.target.value)}
                    />

                    {!pwMatch && (
                      <div className="oa-error">
                        <b>Passwords do not match.</b>
                      </div>
                    )}

                    <label className="oa-check">
                      <input
                        type="checkbox"
                        checked={agree}
                        onChange={(e) => setAgree(e.target.checked)}
                      />
                      <span>I agree to the Terms & Conditions</span>
                    </label>

                    <button
                      type="button"
                      className="oa-primary"
                      onClick={onCreateAccount}
                      disabled={!canCreate}
                    >
                      Create account
                    </button>

                    <div className="oa-footer">
                      Already have an account?{" "}
                      <button
                        type="button"
                        className="oa-link"
                        onClick={() => setView("login")}
                      >
                        Log in
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* BACK: LOGIN */}
              <div className="oa-face back">
                <div className="oa-right">
                  <h2>Log in</h2>

                  <div className="oa-form">
                    <input
                      className="oa-input"
                      placeholder="Email / Username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />

                    <input
                      className="oa-input"
                      placeholder="Password"
                      type="password"
                      value={loginPw}
                      onChange={(e) => setLoginPw(e.target.value)}
                    />

                    <button
                      type="button"
                      className="oa-primary"
                      onClick={onLogin}
                      disabled={!canLogin}
                    >
                      Log in
                    </button>

                    <div className="oa-divider">Or</div>

                    <button type="button" className="oa-social" onClick={onGoogle}>
                      <img
                        src={googleIcon}
                        alt="Google"
                        className="oa-googleIcon"
                        draggable={false}
                      />
                      Sign in with Google
                    </button>

                    <div className="oa-footer">
                      Don’t have an account?{" "}
                      <button
                        type="button"
                        className="oa-link"
                        onClick={() => setView("signup")}
                      >
                        Create one
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              {/* /BACK */}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
