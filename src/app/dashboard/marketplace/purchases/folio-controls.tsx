"use client";

import { useState } from "react";

const Icon = ({ d }: { d: string }) => (
  <svg className="i" viewBox="0 0 16 16" aria-hidden="true">
    <path d={d} />
  </svg>
);
const ICON = {
  open: "M6 3H3.5v9.5H13V10M9 3h4v4M13 3 7.5 8.5",
  copy: "M5.5 5.5h7v7h-7zM3.5 10.5v-7h7",
  download: "M8 2v8M4.8 6.9 8 10.1l3.2-3.2M3 13h10",
  key: "M7.3 8.7 13.6 2.4M10.9 5.1l2.1 2.1M5.2 13.7a2.9 2.9 0 1 0 0-5.8 2.9 2.9 0 0 0 0 5.8Z",
  guide: "M3 3.4c1.7-.6 3.3-.6 5 .3v9c-1.7-.9-3.3-.9-5-.3ZM13 3.4c-1.7-.6-3.3-.6-5 .3v9c1.7-.9 3.3-.9 5-.3Z",
};

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  return {
    copied,
    copy: async (what: string, text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(what);
        setTimeout(() => setCopied((c) => (c === what ? null : c)), 1600);
      } catch {
        /* clipboard blocked — the value is still selectable on screen */
      }
    },
  };
}

/** Hosted site URL bar: Open + Copy URL. */
export function UrlBar({ url, live }: { url: string; live: boolean }) {
  const { copied, copy } = useCopy();
  return (
    <div className="urlbar">
      <span className="url" title={url}>
        {url.replace(/^https:\/\//, "")}
      </span>
      {live && (
        <a className="btn-open" href={url} target="_blank" rel="noopener noreferrer">
          <Icon d={ICON.open} />
          Open
        </a>
      )}
      <button className="btn-ghost" type="button" onClick={() => copy("url", url)}>
        <Icon d={ICON.copy} />
        <span aria-live="polite">{copied === "url" ? "Copied" : "Copy URL"}</span>
      </button>
    </div>
  );
}

interface ControlsProps {
  orderId: string;
  fulfillment: "hosted" | "export";
  paid: boolean;
  maskedKey: string | null;
  apiUrl: string;
  /** Card note, rendered between the key row and the actions (mockup order). */
  children?: React.ReactNode;
}

/**
 * Key row + actions (+ setup guide) for one purchase. "Reissue key" revokes
 * the current read-only key and shows its replacement exactly once — the
 * only way to see a full key again after checkout.
 */
export function FolioControls({ orderId, fulfillment, paid, maskedKey, apiUrl, children }: ControlsProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fresh, setFresh] = useState<{ key: string; maskedKey: string } | null>(null);
  const [guide, setGuide] = useState(false);
  const { copied, copy } = useCopy();
  const hosted = fulfillment === "hosted";

  async function reissue() {
    if (!confirming) return setConfirming(true);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/marketplace/purchases/${orderId}/key`, { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message ?? "Couldn't reissue the key");
      setFresh(json);
      setConfirming(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const keyForGuide = fresh?.key ?? "YOUR_READ_ONLY_KEY";
  const snippet =
    `<script>\n  window.FOLIUM_API_URL = ${JSON.stringify(apiUrl)};\n` +
    `  window.FOLIUM_API_KEY = ${JSON.stringify(keyForGuide)};\n</script>`;

  return (
    <>
      {(fresh || maskedKey) && (
        <div className="keyrow">
          <span className="klabel">Rendering key</span>
          <span className={`keychip${fresh ? " revealed" : ""}`}>
            <span className="ro">read-only</span>
            {fresh ? fresh.key : maskedKey}
          </span>
          {fresh ? (
            <>
              <button className="btn-ghost" type="button" onClick={() => copy("key", fresh.key)}>
                <Icon d={ICON.copy} />
                <span aria-live="polite">{copied === "key" ? "Copied" : "Copy key"}</span>
              </button>
              <span className="tag-note auto">shown once — store it now</span>
            </>
          ) : (
            <span className={`tag-note${hosted ? " auto" : ""}`}>
              {hosted ? "auto-provisioned at checkout" : "shown once at checkout"}
            </span>
          )}
        </div>
      )}

      {fresh && !hosted && (
        <div className="note sap">
          <p>
            <b>Your old key has stopped working.</b> Replace it in your site&apos;s config with the
            key above, or your portfolio will stop loading content.
          </p>
        </div>
      )}
      {fresh && hosted && (
        <div className="note moss">
          <p>
            <b>Your hosted site already uses the new key.</b> The old one is revoked.
          </p>
        </div>
      )}

      {!fresh && children}

      {paid && (
        <div className="folio-actions">
          {!hosted && (
            <a className="act" href={`/api/marketplace/purchases/${orderId}/download`} download>
              <Icon d={ICON.download} />
              Download bundle
            </a>
          )}
          <button
            className={`act${confirming ? " warn" : ""}`}
            type="button"
            onClick={reissue}
            disabled={busy}
          >
            <Icon d={ICON.key} />
            {busy ? "Reissuing…" : confirming ? "Confirm — old key stops working" : "Reissue key"}
          </button>
          {confirming && !busy && (
            <button className="act" type="button" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          )}
          {!hosted && (
            <button
              className="act"
              type="button"
              aria-pressed={guide}
              aria-controls={`guide-${orderId}`}
              onClick={() => setGuide((g) => !g)}
            >
              <Icon d={ICON.guide} />
              Setup guide
            </button>
          )}
          {error && (
            <span className="live-msg" role="alert">
              {error}
            </span>
          )}
        </div>
      )}

      {guide && !hosted && (
        <div className="guide" id={`guide-${orderId}`}>
          <h3>Run this design on your own host</h3>
          <ol>
            <li>
              <b>Download and unzip</b> the bundle. It&apos;s a plain static site: an{" "}
              <code>index.html</code> plus assets, no server needed.
            </li>
            <li>
              <b>Connect it to your Folium.</b> Paste this at the top of the{" "}
              <code>&lt;head&gt;</code> in <code>index.html</code>, before any other script:
              <pre>{snippet}</pre>
              Use the <b>read-only</b> key from checkout. Never use a full key from your
              dashboard here, because anyone can read it in the browser. Lost it? Use{" "}
              <b>Reissue key</b> above.
            </li>
            <li>
              <b>Deploy the folder.</b> Drag it onto{" "}
              <a href="https://app.netlify.com/drop" target="_blank" rel="noopener noreferrer">
                Netlify Drop
              </a>
              , or run <code>npx vercel deploy --prod</code> inside it. Any static host works.
            </li>
            <li>
              <b>Edit content in Folium.</b> The site fetches it in the browser on every load, so
              changes show up without a rebuild.
            </li>
          </ol>
        </div>
      )}
    </>
  );
}
