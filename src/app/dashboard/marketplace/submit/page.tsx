export const dynamic = "force-dynamic";

import { SubmitClient } from "./submit-client";

export default function SubmitPage() {
  return (
    <div style={{ maxWidth: 760 }}>
      <h1 style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, fontSize: 26, margin: 0 }}>
        Submit a design
      </h1>
      <p
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11.5,
          color: "#9db497",
          margin: "6px 0 32px",
        }}
      >
        Build against the open seed API, submit the static bundle — Folium validates and reviews.
      </p>
      <SubmitClient />
    </div>
  );
}
