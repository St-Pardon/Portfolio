"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { MarketplaceListing } from "@/lib/folium";

/** POST /api/v1/marketplace/checkout response shape. */
interface CheckoutResult {
  order?: { _id?: string; status?: string };
  /** Full read-only key — revealed exactly once. */
  key?: string;
  payment?: {
    reference?: string;
    authorizationUrl?: string | null;
    provider?: string;
  };
  hostedSiteId?: string | null;
}

/* Stylised preview screens — the design's not-to-scale plates, regenerated
   per listing. Real screenshots land with bundle rendering. */
function Screen({ seed, variant }: { seed: number; variant: string }) {
  const block = ["#1e4d3b", "#a4c465", "#d9a514", "#153a2c"][seed % 4];
  const rows = variant === "projects" ? 6 : variant === "writing" ? 8 : 4;
  return (
    <svg viewBox="0 0 340 220" role="img" aria-label={`${variant} screen preview`}>
      <rect width="340" height="220" fill="#f6f7f0" />
      <rect x="24" y="18" width="14" height="14" fill={block} />
      <rect x="230" y="24" width="28" height="5" fill="rgba(22,37,29,.18)" />
      <rect x="264" y="24" width="20" height="5" fill="rgba(22,37,29,.18)" />
      <rect x="24" y="46" width="130" height="14" fill="rgba(22,37,29,.32)" />
      <rect x="24" y="68" width="90" height="14" fill="rgba(22,37,29,.18)" />
      {variant === "home" ? (
        <>
          <rect x="24" y="98" width="140" height="70" fill={block} opacity=".8" />
          <rect x="176" y="98" width="140" height="70" fill="#e6e9db" stroke="#1e4d3b" stroke-opacity=".4" />
          <circle cx="246" cy="133" r="16" fill="none" stroke={block} stroke-width="2" />
        </>
      ) : (
        Array.from({ length: rows }).map((_, i) => (
          <rect key={i} x="24" y={98 + i * 14} width={280 - ((seed + i) % 5) * 34} height="7" fill="rgba(22,37,29,.14)" />
        ))
      )}
      <rect x="24" y="188" width="70" height="6" fill={block} opacity=".6" />
      <rect x="104" y="188" width="46" height="6" fill="rgba(22,37,29,.16)" />
    </svg>
  );
}

export function Gallery({ listing }: { listing: MarketplaceListing }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [screen, setScreen] = useState<"home" | "projects" | "writing" | "contact">("home");
  const seed = (listing._id || listing.title).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const screens = ["home", "projects", "writing", "contact"] as const;

  return (
    <section className="gallery-area" aria-label="Design preview">
      <div className="gallery-controls">
        <div className="dtoggle" role="group" aria-label="Preview device">
          <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>
            <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.4" fill="none"><rect x="1.5" y="2.5" width="13" height="8.5" rx="1"/><path d="M5.5 13.5h5M8 11v2.5"/></svg>
            Desktop
          </button>
          <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>
            <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.4" fill="none"><rect x="4.5" y="1.5" width="7" height="13" rx="1.5"/><path d="M7 12.8h2"/></svg>
            Mobile
          </button>
        </div>
        {listing.previewUrl ? (
          <a className="live-link" href={listing.previewUrl} target="_blank" rel="noreferrer">
            <svg viewBox="0 0 16 16" strokeWidth="1.5" fill="none" stroke="currentColor"><path d="M6 3H3v10h10v-3M9.5 2.5H13v3.5M13 3 7.5 8.5"/></svg>
            Open live preview
          </a>
        ) : null}
      </div>

      <figure className="plate gallery rv in">
        <span className="stamp" aria-hidden="true">Folium reviewed</span>
        <div className="browser-bar">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="url">your-name.folium.site/{screen}</span>
          <span className="secure" title="Read-only key">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="7" width="10" height="6"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>
          </span>
        </div>
        <div className="stage">
          <div className="preview" data-device={device} data-screen={screen}>
            <div className="frame-desktop">
              <div className="screen"><Screen seed={seed} variant={screen} /></div>
            </div>
            <div className="frame-mobile">
              <div className="phone">
                <div className="phone-top"><span className="cam" /><span className="spk" /></div>
                <div className="screen"><Screen seed={seed} variant={screen} /></div>
                <div className="phone-foot"><i /></div>
              </div>
            </div>
          </div>
        </div>
        <div className="thumbstrip" role="group" aria-label="Preview screens">
          {screens.map((s) => (
            <button
              type="button"
              key={s}
              className="thumb"
              aria-pressed={screen === s}
              onClick={() => setScreen(s)}
            >
              <Screen seed={seed} variant={s} />
              <span>{s}</span>
            </button>
          ))}
        </div>
        <figcaption className="plate-caption">
          <span>Fig. 01 — {listing.title} · live preview</span>
          <span>Preview · not to scale</span>
        </figcaption>
      </figure>
    </section>
  );
}

export function BuyPanel({ listing }: { listing: MarketplaceListing }) {
  const router = useRouter();
  const free = listing.price <= 0;
  const [fulfil, setFulfil] = useState<"hosted" | "export">("hosted");
  const sold = listing.stats?.purchases ?? 0;

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<CheckoutResult | null>(null);

  async function checkout() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/marketplace/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing._id, fulfillment: fulfil }),
      });
      if (res.status === 401) {
        // Not signed in — bounce to login, then straight back here.
        router.push(`/login?redirect=/marketplace/${listing._id}`);
        return;
      }
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        const msg = j?.message
          ? Array.isArray(j.message)
            ? j.message.join(", ")
            : String(j.message)
          : `Checkout failed (${res.status})`;
        throw new Error(msg);
      }
      const data = (await res.json()) as CheckoutResult;
      setResult(data);
      // Live rails: hand off to the Paystack hosted page. Mock mode returns
      // no URL — the order stays pending until rails are configured.
      if (data.payment?.authorizationUrl) {
        window.location.href = data.payment.authorizationUrl;
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <aside className="buy" aria-label="Checkout started">
        <div className="plate buy-plate">
          <div className="buy-price">
            <div className="amt">
              {free ? "Free" : `$${listing.price}`}
              <em>one-time</em>
            </div>
            <div className="lic">Order {result.order?._id?.slice(-8) ?? ""} · pending</div>
          </div>
          <div className="buy-body">
            <span className="label">Read-only key — shown once</span>
            <code
              style={{
                display: "block",
                fontFamily: "var(--mono)",
                fontSize: 12,
                background: "var(--paper-deep)",
                border: "1px solid var(--rule-faint)",
                padding: "10px 12px",
                wordBreak: "break-all",
                marginBottom: 12,
              }}
            >
              {result.key ?? "—"}
            </code>
            <p className="buy-note">
              {result.payment?.provider === "mock" ? (
                <>
                  <b>Dev mode —</b> no payment rails are configured, so the order
                  stays <b>pending</b> and nothing was charged. Configure{" "}
                  <b>PAYSTACK_SECRET_KEY</b> on the backend for live checkout.
                </>
              ) : result.payment?.authorizationUrl ? (
                <>
                  <b>Redirecting…</b> complete the payment on the provider page,
                  then find the order under your purchases.
                </>
              ) : (
                <>
                  Order created. Track it under your purchases; the key above is{" "}
                  <b>the only time it is shown</b>.
                </>
              )}
            </p>
            {result.hostedSiteId ? (
              <p className="buy-note">
                <b>Hosting —</b> your subdomain is provisioning; health appears
                in purchases shortly.
              </p>
            ) : null}
            <a className="btn btn-primary buy-cta" href="/dashboard/marketplace/purchases">
              View your purchases
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
              </svg>
            </a>
          </div>
          <div className="buy-foot">
            <span className="fchk">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8">
                <path d="M12 2.5l7 2.5v6c0 4.6-3 8-7 10.5C8 19 5 15.6 5 11V5z" />
                <path d="M8.5 12l2.5 2.5L16 9" />
              </svg>
              Read-only key
            </span>
            <span className="sep" aria-hidden="true">·</span>
            <span>single-use</span>
            <span className="sep" aria-hidden="true">·</span>
            <span>revealed once</span>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="buy" aria-label={`Purchase ${listing.title}`}>
      <div className="plate buy-plate">
        <div className="buy-price">
          <div className="amt">
            {free ? "Free" : `$${listing.price}`}
            <em>one-time</em>
          </div>
          <div className="lic">Single-use license · one portfolio</div>
        </div>
        <div className="buy-body">
          <span className="label">How do you want it?</span>
          <div role="radiogroup" aria-label="Fulfillment method">
            <div
              className="opt"
              role="radio"
              aria-checked={fulfil === "hosted"}
              tabIndex={0}
              onClick={() => setFulfil("hosted")}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setFulfil("hosted")}
            >
              <div className="opt-top">
                <span className="radio" aria-hidden="true"><i /></span>
                <span className="opt-name">Platform-hosted</span>
                <span className="rec-badge">Recommended</span>
              </div>
              <p className="opt-desc">
                We host it at <code>your-name.folium.site</code> and wire it to
                your Folium content <b>automatically</b> — a read-only key is
                minted for you. Live in minutes, nothing to configure.
              </p>
              <span className="opt-meta paid">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="7" width="10" height="7" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
                Requires a paid plan — Basic $3/mo+
              </span>
            </div>
            <div
              className="opt"
              role="radio"
              aria-checked={fulfil === "export"}
              tabIndex={-1}
              onClick={() => setFulfil("export")}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setFulfil("export")}
            >
              <div className="opt-top">
                <span className="radio" aria-hidden="true"><i /></span>
                <span className="opt-name">Get the code</span>
              </div>
              <p className="opt-desc">
                Download the static bundle (<b>Vite <code>dist/</code> or Next.js
                export</b>). Add <b>your own read-only key</b> from your dashboard
                and host it anywhere — Netlify, Vercel, any static host.
              </p>
              <span className="opt-meta free">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2.5 8.5 6.5 12.5 13.5 4" /></svg>
                Works on the Free plan · you manage hosting
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary buy-cta"
            onClick={checkout}
            disabled={busy}
            style={busy ? { opacity: 0.6, cursor: "wait" } : undefined}
          >
            {busy
              ? "Creating order…"
              : fulfil === "hosted"
                ? "Host it on Folium"
                : "Get the code"}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg>
          </button>
          {err ? (
            <p className="buy-note" style={{ color: "#b03030" }}>{err}</p>
          ) : null}
          <p className="buy-note">
            <b>Heads up —</b> you will sign in if you have not already. Either
            way it renders through a <b>read-only</b> key, so a leaked key only
            reads what your portfolio already shows in public. Single-use license.
          </p>

          <div className="buy-sub">
            {listing.previewUrl ? (
              <a href={listing.previewUrl} target="_blank" rel="noreferrer">
                <svg viewBox="0 0 16 16" strokeWidth="1.4" fill="none" stroke="currentColor"><path d="M6 3H3v10h10v-3M9.5 2.5H13v3.5M13 3 7.5 8.5" /></svg>
                Open the live preview
              </a>
            ) : null}
            <a href="#creator">
              <svg viewBox="0 0 16 16" strokeWidth="1.4" fill="none" stroke="currentColor"><path d="M2.5 13V4.5h11v7H6z" /></svg>
              About the creator
            </a>
          </div>
        </div>
        <div className="buy-foot">
          <span className="fchk">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8"><path d="M12 2.5l7 2.5v6c0 4.6-3 8-7 10.5C8 19 5 15.6 5 11V5z" /><path d="M8.5 12l2.5 2.5L16 9" /></svg>
            Reviewed by Folium
          </span>
          <span className="sep" aria-hidden="true">·</span>
          <span>{listing.rating?.value ? `${listing.rating.value.toFixed(1)} (${listing.rating.count})` : "New"}</span>
          <span className="sep" aria-hidden="true">·</span>
          <span>{sold} live sites</span>
        </div>
      </div>
    </aside>
  );
}
