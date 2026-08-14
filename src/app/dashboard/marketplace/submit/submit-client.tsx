"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const MONO = "'IBM Plex Mono', monospace";

const GATES = [
  { key: "staticExport", label: "Static export", hint: "Vite dist/ or Next.js out/ — index.html at the root" },
  { key: "rendersFixture", label: "Renders the seed fixture", hint: "Fetches /api/v1/seed/* client-side only" },
  { key: "noServerCode", label: "No server code", hint: "No SSR, no serverless functions, no API routes" },
  { key: "safetyLint", label: "Safety lint", hint: "No eval, no new Function, no raw innerHTML from remote" },
];

export function SubmitClient() {
  const router = useRouter();
  const [bundleUrl, setBundleUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [price, setPrice] = useState("24");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function submit() {
    setBusy(true);
    setErr(null);
    try {
      // A local file needs a reachable URL for the backend to fetch —
      // until upload storage lands, a bundle URL is required.
      const url = file ? "" : bundleUrl.trim();
      if (!url) throw new Error("Provide a reachable bundle URL (file upload lands with bundle storage)");
      const res = await fetch("/api/marketplace/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bundleUrl: url,
          title: title.trim(),
          category: category.trim() || "Uncategorised",
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          price: Number(price) || 0,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        const msg = j?.message
          ? Array.isArray(j.message)
            ? j.message.join(", ")
            : String(j.message)
          : `Submission failed (${res.status})`;
        throw new Error(msg);
      }
      router.push("/dashboard/marketplace/selling");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Submission failed");
    } finally {
      setBusy(false);
    }
  }

  const canSubmit = (bundleUrl.trim() || false) && title.trim() && !busy;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 720 }}>
      {/* 1 · bundle */}
      <section>
        <h2 style={step}>1 · The bundle</h2>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) {
              setFile(f);
              setBundleUrl("");
            }
          }}
          onClick={() => inputRef.current?.click()}
          style={{
            border: dragOver ? "2px dashed #a4c465" : "1px dashed #3a4a36",
            borderRadius: 10,
            padding: "36px 24px",
            textAlign: "center",
            cursor: "pointer",
            background: dragOver ? "rgba(164,196,101,.06)" : "#10160f",
            fontFamily: MONO,
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setBundleUrl("");
              }
            }}
          />
          <div style={{ fontSize: 13, color: "#e8f0e4" }}>
            {file ? file.name : "Drop your static bundle .zip here"}
          </div>
          <div style={{ fontSize: 11, color: "#9db497", marginTop: 6 }}>
            {file ? `${(file.size / 1024).toFixed(0)} kB · staging upload lands with bundle storage` : "or paste a reachable bundle URL below"}
          </div>
        </div>
        <input
          type="url"
          placeholder="https://…/bundle.zip"
          value={bundleUrl}
          onChange={(e) => {
            setBundleUrl(e.target.value);
            if (e.target.value) setFile(null);
          }}
          style={{ ...input, marginTop: 10, display: "block", width: "100%" }}
        />
      </section>

      {/* 2 · listing details */}
      <section>
        <h2 style={step}>2 · Listing details</h2>
        <div style={{ display: "grid", gap: 10 }}>
          <input style={input} placeholder="Design title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input style={input} placeholder="Category (e.g. Editorial)" value={category} onChange={(e) => setCategory(e.target.value)} />
          <input style={input} placeholder="Tags, comma-separated" value={tags} onChange={(e) => setTags(e.target.value)} />
          <label style={{ fontFamily: MONO, fontSize: 11, color: "#9db497", display: "flex", alignItems: "center", gap: 10 }}>
            Price (USD, one-time)
            <input style={{ ...input, width: 120 }} type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
        </div>
      </section>

      {/* 3 · gates */}
      <section>
        <h2 style={step}>3 · Review gates</h2>
        <div style={{ display: "grid", gap: 8 }}>
          {GATES.map((g) => (
            <div key={g.key} style={gateRow}>
              <span style={{ fontFamily: MONO, fontSize: 12, color: "#e8f0e4", fontWeight: 600 }}>
                {g.label}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: "#9db497" }}>{g.hint}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: "#6f8168", whiteSpace: "nowrap" }}>
                runs on submit
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* submit strip */}
      <div
        style={{
          borderTop: "1px solid #24301f",
          paddingTop: 20,
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          style={{
            fontFamily: MONO,
            fontSize: 13,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: ".08em",
            padding: "13px 22px",
            background: canSubmit ? "#a4c465" : "#2a3527",
            color: canSubmit ? "#0b100d" : "#6f8168",
            border: "1px solid #24301f",
            borderRadius: 8,
            cursor: canSubmit ? "pointer" : "not-allowed",
          }}
        >
          {busy ? "Validating + submitting…" : "Submit for review"}
        </button>
        <span style={{ fontFamily: MONO, fontSize: 11, color: "#9db497" }}>
          Enters the queue as In review · 12% take on each sale
        </span>
        {err ? (
          <span style={{ fontFamily: MONO, fontSize: 11.5, color: "#e8a097", width: "100%" }}>{err}</span>
        ) : null}
      </div>
    </div>
  );
}

const step: React.CSSProperties = {
  fontFamily: MONO,
  fontWeight: 600,
  fontSize: 13,
  color: "#c9d6c2",
  textTransform: "uppercase",
  letterSpacing: ".1em",
  margin: "0 0 12px",
};

const input: React.CSSProperties = {
  fontFamily: MONO,
  fontSize: 13,
  color: "#e8f0e4",
  background: "#0b100d",
  border: "1px solid #24301f",
  borderRadius: 8,
  padding: "11px 14px",
  outline: "none",
};

const gateRow: React.CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  gap: 14,
  flexWrap: "wrap",
  background: "#10160f",
  border: "1px solid #24301f",
  borderRadius: 8,
  padding: "12px 14px",
};
