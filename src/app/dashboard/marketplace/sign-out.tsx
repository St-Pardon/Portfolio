"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } finally {
      router.push("/marketplace");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      style={{
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 11,
        textTransform: "uppercase",
        letterSpacing: ".06em",
        color: "#e8a097",
        background: "transparent",
        border: "1px solid #3a2a28",
        borderRadius: 6,
        padding: "6px 12px",
        cursor: busy ? "wait" : "pointer",
      }}
    >
      {busy ? "…" : "Sign out"}
    </button>
  );
}
