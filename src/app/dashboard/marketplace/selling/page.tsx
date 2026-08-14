import { fetchWithSession } from "@/lib/session";

export const dynamic = "force-dynamic";

interface SellerListing {
  _id: string;
  title: string;
  category?: string;
  tags?: string[];
  price: number;
  status: string;
  stats: { views: number; purchases: number };
  featured?: boolean;
  createdAt: string;
}

interface RecentSale {
  _id: string;
  listingId: string;
  amount: number;
  platformTake?: number;
  sellerNet?: number;
  status: string;
  fulfillment: string;
  createdAt: string;
}

interface Earnings {
  totalEarned: number;
  availableBalance: number;
  recentSales: RecentSale[];
  payoutMethod: {
    provider: string;
    bank?: string;
    last4?: string;
    verified: boolean;
  } | null;
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n ?? 0);

/** 5-state lifecycle pills — canonical marketplace vocabulary. */
const STATUS: Record<string, { label: string; color: string; bg: string; border: string }> = {
  draft: { label: "Draft", color: "#9db497", bg: "rgba(157,180,151,.1)", border: "rgba(157,180,151,.3)" },
  "in-review": { label: "In review", color: "#d9a514", bg: "rgba(217,165,20,.12)", border: "rgba(217,165,20,.4)" },
  "changes-requested": { label: "Changes requested", color: "#d9a514", bg: "rgba(217,165,20,.12)", border: "rgba(217,165,20,.4)" },
  listed: { label: "Listed", color: "#a4c465", bg: "rgba(164,196,101,.12)", border: "rgba(164,196,101,.4)" },
  rejected: { label: "Rejected", color: "#e8a097", bg: "rgba(232,160,151,.1)", border: "rgba(232,160,151,.4)" },
  approved: { label: "Approved", color: "#a4c465", bg: "rgba(164,196,101,.12)", border: "rgba(164,196,101,.4)" },
};

export default async function SellingPage() {
  const [listings, earnings] = await Promise.all([
    fetchWithSession<SellerListing[]>("/api/v1/marketplace/my-listings"),
    fetchWithSession<Earnings>("/api/v1/marketplace/my-earnings"),
  ]);

  const myListings = listings ?? [];
  const listed = myListings.filter((l) => l.status === "listed").length;
  const inReview = myListings.filter(
    (l) => l.status === "in-review" || l.status === "changes-requested",
  ).length;
  const sales = earnings?.recentSales ?? [];

  return (
    <div>
      <h1 style={h1}>Selling</h1>
      <p style={sub}>Your listings, sales, and payout rail · 12% platform take</p>

      {/* statstrip */}
      <div style={stripGrid}>
        <Tile label="Total earned" value={usd(earnings?.totalEarned ?? 0)} />
        <Tile label="Available balance" value={usd(earnings?.availableBalance ?? 0)} tone="sap" />
        <Tile label="Listings live" value={String(listed)} tone="moss" />
        <Tile label="In review" value={String(inReview)} />
      </div>

      {/* my listings */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={h2}>Your listings</h2>
        {myListings.length === 0 ? (
          <div style={empty}>
            No listings yet — submit your first design to enter review.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {myListings.map((l) => {
              const st = STATUS[l.status] ?? STATUS.draft;
              return (
                <div key={l._id} style={row}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontFamily: MONO, fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
                      {l.featured ? <span style={{ color: "#d9a514" }}>★</span> : null}
                      {l.title}
                    </div>
                    <div style={{ fontFamily: MONO, fontSize: 11, color: "#9db497", marginTop: 4 }}>
                      {l.category || "Uncategorised"} · {l.stats?.purchases ?? 0} sold ·{" "}
                      {l.stats?.views ?? 0} views
                    </div>
                  </div>
                  <span style={{ fontFamily: MONO, fontSize: 14, fontWeight: 600 }}>
                    {usd(l.price)}
                  </span>
                  <span style={{ ...pill, color: st.color, background: st.bg, border: `1px solid ${st.border}` }}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* recent sales + payout */}
      <section style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)", gap: 24 }}>
        <div>
          <h2 style={h2}>Recent sales</h2>
          {sales.length === 0 ? (
            <div style={empty}>No sales yet.</div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {sales.slice(0, 6).map((s) => (
                <div key={s._id} style={row}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontFamily: MONO, fontSize: 13 }}>
                      Order #{s._id.slice(-8)} · {s.fulfillment}
                    </div>
                    <div style={{ fontFamily: MONO, fontSize: 11, color: "#9db497", marginTop: 4 }}>
                      {new Date(s.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", fontFamily: MONO }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{usd(s.sellerNet ?? 0)}</div>
                    <div style={{ fontSize: 10, color: "#6f8168" }}>
                      of {usd(s.amount)} · take {usd(s.platformTake ?? 0)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 style={h2}>Payout method</h2>
          <div style={row}>
            {earnings?.payoutMethod ? (
              <div style={{ fontFamily: MONO, fontSize: 12, color: "#9db497" }}>
                <div style={{ color: "#e8f0e4", fontWeight: 600, fontSize: 13 }}>
                  {earnings.payoutMethod.bank ?? earnings.payoutMethod.provider}
                  {earnings.payoutMethod.last4 ? ` ·•${earnings.payoutMethod.last4}` : ""}
                </div>
                <div style={{ marginTop: 6 }}>
                  {earnings.payoutMethod.verified ? (
                    <span style={{ color: "#a4c465" }}>Verified</span>
                  ) : (
                    <span style={{ color: "#d9a514" }}>Verification pending</span>
                  )}
                </div>
              </div>
            ) : (
              <span style={{ fontFamily: MONO, fontSize: 12, color: "#9db497" }}>
                No payout method yet — KYC verification is handled by Folium review.
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

const MONO = "'IBM Plex Mono', monospace";

const h1: React.CSSProperties = { fontFamily: MONO, fontWeight: 600, fontSize: 26, margin: 0 };
const sub: React.CSSProperties = { fontFamily: MONO, fontSize: 11.5, color: "#9db497", margin: "6px 0 28px" };
const h2: React.CSSProperties = { fontFamily: MONO, fontWeight: 600, fontSize: 14, margin: "0 0 12px", color: "#c9d6c2" };

const stripGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 32 };
const row: React.CSSProperties = {
  background: "#10160f",
  border: "1px solid #24301f",
  borderRadius: 8,
  padding: "16px 18px",
  display: "flex",
  alignItems: "center",
  gap: 16,
  flexWrap: "wrap",
};
const pill: React.CSSProperties = {
  fontFamily: MONO,
  fontSize: 10,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: ".08em",
  borderRadius: 6,
  padding: "6px 10px",
};
const empty: React.CSSProperties = {
  border: "1px dashed #24301f",
  borderRadius: 8,
  padding: "40px 24px",
  textAlign: "center",
  fontFamily: MONO,
  fontSize: 12,
  color: "#9db497",
};

function Tile({ label, value, tone }: { label: string; value: string; tone?: "sap" | "moss" }) {
  const color = tone === "sap" ? "#d9a514" : tone === "moss" ? "#a4c465" : "#e8f0e4";
  return (
    <div style={{ background: "#10160f", border: "1px solid #24301f", borderRadius: 8, padding: "14px 16px" }}>
      <div style={{ fontFamily: MONO, fontSize: 9.5, textTransform: "uppercase", letterSpacing: ".11em", color: "#9db497", marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 24, fontWeight: 500, color }}>{value}</div>
    </div>
  );
}
