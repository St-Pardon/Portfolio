import { fetchWithSession } from "@/lib/session";

export const dynamic = "force-dynamic";

interface PurchaseOrder {
  _id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  platformTake?: number;
  sellerNet?: number;
  status: "pending" | "completed" | "refunded" | "failed";
  fulfillment: "hosted" | "export";
  hostedSiteId?: string;
  createdAt: string;
}

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n ?? 0);

const STATUS_STYLE: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending: { label: "Pending", color: "#d9a514", bg: "rgba(217,165,20,.12)", border: "rgba(217,165,20,.4)" },
  completed: { label: "Live", color: "#a4c465", bg: "rgba(164,196,101,.12)", border: "rgba(164,196,101,.4)" },
  refunded: { label: "Refunded", color: "#9db497", bg: "rgba(157,180,151,.1)", border: "rgba(157,180,151,.3)" },
  failed: { label: "Failed", color: "#e8a097", bg: "rgba(232,160,151,.1)", border: "rgba(232,160,151,.4)" },
};

export default async function BuyerPurchasesPage() {
  const orders =
    (await fetchWithSession<PurchaseOrder[]>("/api/v1/marketplace/my-purchases")) ?? [];

  const hosted = orders.filter((o) => o.fulfillment === "hosted").length;
  const exportCount = orders.length - hosted;

  return (
    <div>
      <h1
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontWeight: 600,
          fontSize: 26,
          margin: 0,
        }}
      >
        Your purchases
      </h1>
      <p
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11.5,
          color: "#9db497",
          margin: "6px 0 28px",
        }}
      >
        Designs you own · hosted sites and export licenses
      </p>

      {/* statstrip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 32 }}>
        {[
          { label: "Designs owned", value: String(orders.length) },
          { label: "Hosted sites", value: String(hosted) },
          { label: "Export licenses", value: String(exportCount) },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: "#10160f",
              border: "1px solid #24301f",
              borderRadius: 8,
              padding: "14px 16px",
            }}
          >
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 9.5,
                textTransform: "uppercase",
                letterSpacing: ".11em",
                color: "#9db497",
                marginBottom: 8,
              }}
            >
              {s.label}
            </div>
            <div
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 24,
                fontWeight: 500,
              }}
            >
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* folio cards */}
      {orders.length === 0 ? (
        <div
          style={{
            border: "1px dashed #24301f",
            borderRadius: 8,
            padding: "48px 24px",
            textAlign: "center",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 12,
            color: "#9db497",
          }}
        >
          No purchases yet — the catalogue is one click away.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {orders.map((o) => {
            const st = STATUS_STYLE[o.status] ?? STATUS_STYLE.pending;
            return (
              <div
                key={o._id}
                style={{
                  background: "#10160f",
                  border: "1px solid #24301f",
                  borderRadius: 8,
                  padding: "18px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    Order #{o._id.slice(-8)}
                  </div>
                  <div
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: 11,
                      color: "#9db497",
                      marginTop: 4,
                    }}
                  >
                    listing · {o.listingId.slice(-6)} ·{" "}
                    {new Date(o.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                </div>

                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: ".08em",
                    color: "#9db497",
                    border: "1px solid #24301f",
                    background: "#0b100d",
                    borderRadius: 6,
                    padding: "6px 10px",
                  }}
                >
                  {o.fulfillment}
                </span>

                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  {usd(o.amount)}
                </span>

                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: ".08em",
                    color: st.color,
                    background: st.bg,
                    border: `1px solid ${st.border}`,
                    borderRadius: 6,
                    padding: "6px 10px",
                  }}
                >
                  {st.label}
                </span>

                {o.status === "completed" && o.fulfillment === "export" && (
                  <a
                    href={`/api/marketplace/purchases/${o._id}/download`}
                    download
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: 10,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: ".08em",
                      color: "#e8f0e4",
                      border: "1px solid #24301f",
                      background: "#0b100d",
                      borderRadius: 6,
                      padding: "6px 10px",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <svg
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M8 2v8M4.8 6.9 8 10.1l3.2-3.2M3 13h10" />
                    </svg>
                    Download bundle
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 10.5,
          color: "#6f8168",
          marginTop: 24,
        }}
      >
        Masked key rows + hosted-site health land with the dashboard polish pass.
      </p>
    </div>
  );
}
