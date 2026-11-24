import Link from "next/link";
import { fetchWithSession } from "@/lib/session";
import { FolioControls, UrlBar } from "./folio-controls";
import "./purchases.css";

export const dynamic = "force-dynamic";

/** GET /api/v1/marketplace/my-purchases row (never carries a full key). */
interface Purchase {
  _id: string;
  amount: number;
  status: "pending" | "completed" | "refunded" | "failed";
  fulfillment: "hosted" | "export";
  createdAt: string;
  paidAt?: string;
  listing: { _id: string; title: string; category: string | null } | null;
  seller: { displayName: string; handle: string } | null;
  key: { maskedKey: string; scope: string; revoked: boolean; lastUsedAt: string | null } | null;
  site: {
    subdomain: string;
    url: string;
    status: "provisioning" | "live" | "unhealthy" | "suspended" | "decommissioned";
    health: "healthy" | "unhealthy" | "unknown";
    lastCheckedAt: string | null;
  } | null;
}

/** Public API base handed to self-hosters (falls back to the server-side URL). */
const PUBLIC_API = process.env.FOLIUM_PUBLIC_API_URL ?? process.env.FOLIUM_API_URL ?? "https://api.folium.site";

const day = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

const ago = (iso: string | null) => {
  if (!iso) return null;
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  return h < 48 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design";

/** One status pill per card: order state first, then hosted-site state. */
function statusOf(p: Purchase): { label: string; tone: "ok" | "wait" | "bad" | "quiet"; glow?: boolean; ring?: boolean } {
  if (p.status === "pending") return { label: "Awaiting payment", tone: "wait" };
  if (p.status === "failed") return { label: "Payment failed", tone: "bad" };
  if (p.status === "refunded") return { label: "Refunded", tone: "quiet", ring: true };
  if (p.fulfillment === "export") return { label: "Not monitored", tone: "quiet", ring: true };
  switch (p.site?.status) {
    case "live":
      return p.site.health === "unhealthy"
        ? { label: "Unhealthy", tone: "bad" }
        : { label: "Live", tone: "ok", glow: true };
    case "unhealthy":
      return { label: "Unhealthy", tone: "bad" };
    case "provisioning":
      return { label: "Setting up", tone: "wait" };
    case "suspended":
      return { label: "Suspended", tone: "bad" };
    default:
      return { label: "Offline", tone: "quiet", ring: true };
  }
}

function Folio({ p }: { p: Purchase }) {
  const hosted = p.fulfillment === "hosted";
  const paid = p.status === "completed";
  const st = statusOf(p);
  const title = p.listing?.title ?? `Order #${p._id.slice(-8)}`;
  const checked = ago(p.site?.lastCheckedAt ?? null);

  return (
    <article
      className={`folio ${hosted ? "hosted" : "self"}${hosted && st.glow ? " live" : ""}`}
      aria-label={`${title}: ${hosted ? "platform-hosted" : "self-hosted"}, ${st.label.toLowerCase()}`}
    >
      <div className="folio-body">
        <div className="folio-top">
          <div className="ftitle">
            <h2>{title}</h2>
            <span className={hosted ? "badge-host" : "badge-self"}>
              {hosted ? "Platform-hosted" : "Self-hosted"}
            </span>
          </div>
          <span className={`stat-pill ${st.tone}`}>
            <span className={`dot${st.glow ? " glow" : ""}${st.ring ? " ring" : ""}`} />
            {st.label}
          </span>
        </div>
        <p className="by">
          {p.seller && (
            <>
              By <b>{p.seller.displayName}</b> ·{" "}
            </>
          )}
          {p.listing?.category && <>{p.listing.category.toLowerCase()} · </>}
          {hosted ? "bought" : "exported"} {day(p.paidAt ?? p.createdAt)}
        </p>

        {hosted && p.site && p.status !== "failed" && (
          <UrlBar url={p.site.url} live={paid && p.site.status === "live"} />
        )}

        {!hosted && paid && (
          <div className="bundle">
            <div>
              <div className="bfile">{slug(title)}.zip</div>
              <div className="bmeta">Static bundle · single-use license</div>
            </div>
          </div>
        )}

        {paid && (
          <FolioControls
            orderId={p._id}
            fulfillment={p.fulfillment}
            paid={paid}
            maskedKey={p.key && !p.key.revoked ? p.key.maskedKey : null}
            apiUrl={PUBLIC_API}
          >
            {hosted ? (
              <div className="note moss">
                <p>
                  <b>Served live from your Folium.</b> Edit content in your dashboard and this site
                  updates on the next load, with no rebuild. Its key only <b>reads</b> what your
                  portfolio already shows publicly.
                  {checked && <> Last health check {checked}.</>}
                </p>
              </div>
            ) : (
              <div className="note quiet">
                <p>
                  Put your read-only key in the bundle&apos;s config and edits in Folium still update
                  it live, because content is fetched in the browser. <b>Folium can&apos;t monitor a
                  site you host</b>, so there&apos;s no uptime here.
                </p>
              </div>
            )}
          </FolioControls>
        )}
        {p.status === "pending" && (
          <div className="note sap">
            <p>
              <b>We haven&apos;t confirmed this payment yet.</b> If you completed it, this updates
              within a minute. Nothing goes live until it does.
            </p>
          </div>
        )}
        {(p.status === "failed" || p.status === "refunded") && (
          <div className="note quiet">
            <p>
              {p.status === "failed"
                ? "The payment didn't go through, so nothing was provisioned. You weren't charged."
                : "This purchase was refunded. Its key is revoked and any hosted site is offline."}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

export default async function BuyerPurchasesPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { checkout } = await searchParams;
  const purchases = (await fetchWithSession<Purchase[]>("/api/v1/marketplace/my-purchases")) ?? [];
  const owned = purchases.filter((p) => p.status === "completed");
  const hostedCount = owned.filter((p) => p.fulfillment === "hosted").length;
  const selfCount = owned.length - hostedCount;

  // Hosted first, then the rest; newest first within each (API order).
  const ordered = [
    ...purchases.filter((p) => p.fulfillment === "hosted"),
    ...purchases.filter((p) => p.fulfillment !== "hosted"),
  ];

  return (
    <div className="pf">
      <section className="pagehead">
        <div>
          <h1>Your portfolios</h1>
          <p className="sub">
            {owned.length ? (
              <>
                <b>
                  {owned.length} design{owned.length === 1 ? "" : "s"}
                </b>{" "}
                · {hostedCount} platform-hosted, {selfCount} self-hosted · fed by your Folium
              </>
            ) : (
              "Designs you buy show up here, hosted or ready to download."
            )}
          </p>
        </div>
        <Link className="browse" href="/marketplace">
          Browse the catalogue →
        </Link>
      </section>

      {checkout === "pending" && (
        <div className="note sap" role="status">
          <p>
            <b>Payment received, confirming with the provider.</b> Your purchase will switch to live
            in a moment. Refresh if it doesn&apos;t.
          </p>
        </div>
      )}
      {checkout === "failed" && (
        <div className="note sap" role="status">
          <p>
            <b>That payment didn&apos;t go through.</b> You weren&apos;t charged. You can try again
            from the listing.
          </p>
        </div>
      )}

      <div className="folios">
        <div className="grid">
          {ordered.map((p, i) => (
            <div key={p._id} className={i === 0 && p.fulfillment === "hosted" ? "c12" : "c8"}>
              <Folio p={p} />
            </div>
          ))}
          <Link className="folio-empty c4" href="/marketplace">
            <span className="plus" aria-hidden="true">
              +
            </span>
            <h3>{purchases.length ? "Buy another design" : "Find your first design"}</h3>
            <p>
              {purchases.length
                ? "Add a second portfolio or swap in a fresh look, all served from your Folium."
                : "Reviewed portfolio designs, hosted for you or exported to run anywhere."}
            </p>
            <span className="catlink">Browse the catalogue →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
