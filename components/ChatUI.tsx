"use client";

import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";

type Message = {
  id: string;
  role: "user" | "agent";
  content: string;
};

export default function ChatUI({
  userName,
  userEmail,
}: {
  userName: string;
  userEmail: string;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [threadId, setThreadId] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  async function send() {
    const text = input.trim();
    if (!text || pending) return;

    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setPending(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, threadId }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Request failed");

      setThreadId(data.threadId);
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "agent", content: data.reply || "(no reply)" },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        maxWidth: 720,
        margin: "0 auto",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 20px 16px",
          borderBottom: "1px solid rgba(243,239,228,0.15)",
        }}
      >
        <div>
          <p
            className="mono"
            style={{ fontSize: 10, letterSpacing: "0.14em", color: "var(--amber)", margin: 0 }}
          >
            ● LIVE SESSION
          </p>
          <h1 style={{ fontSize: 18, marginTop: 4 }}>Item Search Agent</h1>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: 12.5, margin: 0, color: "var(--paper)" }}>{userName}</p>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="mono"
            style={{
              marginTop: 4,
              background: "none",
              border: "1px solid rgba(243,239,228,0.3)",
              color: "var(--paper)",
              fontSize: 10.5,
              padding: "4px 8px",
              borderRadius: "var(--radius)",
            }}
          >
            SIGN OUT
          </button>
        </div>
      </header>

      <section style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
        {messages.length === 0 && (
          <p style={{ color: "rgba(243,239,228,0.5)", fontSize: 14 }}>
            Signed in as {userEmail}. Send a message to open a thread with the
            agent.
          </p>
        )}

        {messages.map((m) => (
          <Ticket key={m.id} role={m.role} content={m.content} />
        ))}

        {pending && <Ticket role="agent" content="…" pending />}
        {error && (
          <p className="mono" style={{ color: "var(--danger)", fontSize: 12.5 }}>
            ERROR — {error}
          </p>
        )}
        <div ref={logEndRef} />
      </section>

      <footer style={{ padding: 20, borderTop: "1px solid rgba(243,239,228,0.15)" }}>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask the agent…"
            style={{
              flex: 1,
              background: "var(--paper)",
              color: "var(--ink)",
              border: "none",
              borderRadius: "var(--radius)",
              padding: "12px 14px",
              fontSize: 14,
            }}
          />
          <button
            onClick={send}
            disabled={pending}
            style={{
              background: "var(--amber)",
              color: "var(--ink)",
              border: "none",
              borderRadius: "var(--radius)",
              padding: "0 20px",
              fontWeight: 600,
              fontSize: 14,
              opacity: pending ? 0.6 : 1,
            }}
          >
            Send
          </button>
        </div>
        {threadId && (
          <p className="mono" style={{ fontSize: 10, color: "rgba(243,239,228,0.4)", marginTop: 8 }}>
            THREAD {threadId}
          </p>
        )}
      </footer>
    </main>
  );
}

function Ticket({
  role,
  content,
  pending,
}: {
  role: "user" | "agent";
  content: string;
  pending?: boolean;
}) {
  const isUser = role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 12,
      }}
    >
      <div
        style={{
          maxWidth: "78%",
          background: "var(--paper)",
          color: "var(--ink)",
          borderRadius: "var(--radius)",
          padding: "10px 14px",
          borderLeft: isUser ? "none" : `4px solid var(--teal)`,
          borderRight: isUser ? `4px solid var(--amber)` : "none",
          fontSize: 14,
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          animation: "fadeIn 160ms ease",
        }}
      >
        <p
          className="mono"
          style={{
            fontSize: 9.5,
            letterSpacing: "0.1em",
            color: "var(--ink-soft)",
            margin: "0 0 4px",
          }}
        >
          {isUser ? "YOU" : "AGENT"}
        </p>
        {pending ? "Thinking…" : content}
      </div>
    </div>
  );
}
