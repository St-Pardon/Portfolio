"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = params.get("redirect") ?? "/dashboard/marketplace/purchases";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.message ?? "Login failed");
      }
      router.push(redirectTo);
      router.refresh();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: "#eff1e8" }}
    >
      <div
        className="w-full max-w-sm p-8"
        style={{
          background: "#f6f7f0",
          border: "1px solid rgba(22,37,29,.55)",
          boxShadow: "4px 4px 0 rgba(30,77,59,.16)",
        }}
      >
        <div
          className="flex items-center gap-2 mb-1"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, fontSize: 18 }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 21C5.5 17.5 4 11.5 4 3c8.5 0 14.5 3.5 16 10.5C20.8 17.5 17 21 12 21Z"
              fill="#1e4d3b"
            />
          </svg>
          Folium
        </div>
        <p
          className="mb-6"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "rgba(22,37,29,.66)" }}
        >
          Sign in to your marketplace dashboard
        </p>

        <form onSubmit={submit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="Email or username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />
          <input
            type="password"
            required
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
          />
          {err ? (
            <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: "#b03030" }}>
              {err}
            </p>
          ) : null}
          <button type="submit" disabled={busy} style={submitStyle}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p
          className="mt-6"
          style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: "rgba(22,37,29,.45)" }}
        >
          <Link href="/marketplace" style={{ color: "#1e4d3b" }}>
            ← Back to the catalogue
          </Link>
        </p>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 13,
  padding: "12px 14px",
  border: "1px solid rgba(22,37,29,.55)",
  background: "#eff1e8",
  color: "#16251d",
};

const submitStyle: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 13,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: ".08em",
  padding: "13px 20px",
  background: "#1e4d3b",
  color: "#eff1e8",
  border: "1px solid #153a2c",
  boxShadow: "3px 3px 0 #16251d",
  cursor: "pointer",
};

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
