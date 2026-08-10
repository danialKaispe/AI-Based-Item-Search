"use client";

import { signIn } from "next-auth/react";

export default function SignInGate() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 380,
          background: "var(--paper)",
          color: "var(--ink)",
          borderRadius: "var(--radius)",
          padding: "36px 32px",
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            background:
              "repeating-linear-gradient(90deg, var(--amber) 0 14px, transparent 14px 22px)",
          }}
        />

        <p
          className="mono"
          style={{
            fontSize: 11,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--ink-soft)",
            margin: "12px 0 6px",
          }}
        >
          Access Terminal
        </p>
        <h1 style={{ fontSize: 26, lineHeight: 1.2, marginBottom: 10 }}>
          Item Search Agent
        </h1>
        <p style={{ fontSize: 14, color: "var(--ink-soft)", marginBottom: 28 }}>
          Sign in with your organization account to open a session with the
          agent. Access is verified against Microsoft Entra ID before any
          request reaches the backend.
        </p>

        <button
          onClick={() => signIn("azure-ad", { callbackUrl: "/" })}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            background: "var(--ink)",
            color: "var(--paper)",
            border: "none",
            borderRadius: "var(--radius)",
            padding: "13px 16px",
            fontSize: 14,
            fontWeight: 600,
            transition: "transform 120ms ease, background 120ms ease",
          }}
          onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
          onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <MicrosoftMark />
          Sign in with Microsoft
        </button>

        <div
          className="mono"
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: `1px dashed var(--line)`,
            fontSize: 10.5,
            color: "var(--ink-soft)",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>TENANT-AUTH</span>
          <span>ENTRA · OAUTH2</span>
        </div>
      </div>
    </main>
  );
}

function MicrosoftMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <rect x="0" y="0" width="7" height="7" fill="#F35325" />
      <rect x="9" y="0" width="7" height="7" fill="#81BC06" />
      <rect x="0" y="9" width="7" height="7" fill="#05A6F0" />
      <rect x="9" y="9" width="7" height="7" fill="#FFBA08" />
    </svg>
  );
}
