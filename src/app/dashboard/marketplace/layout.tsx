import Link from "next/link";
import { requireSession } from "@/lib/session";
import { SignOutButton } from "./sign-out";

/**
 * Nightgarden chrome for the marketplace dashboard (selling / purchases /
 * submit). Guarded: requireSession redirects to /login without a session.
 */
export default async function MarketplaceDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireSession();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b100d",
        color: "#e8f0e4",
        fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
      }}
    >
      {/* top bar */}
      <header
        style={{
          borderBottom: "1px solid #24301f",
          background: "#0f1512",
          position: "sticky",
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "0 28px",
            height: 60,
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          <Link
            href="/marketplace"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontWeight: 600,
              fontSize: 16,
              color: "#e8f0e4",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: 9,
            }}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21C5.5 17.5 4 11.5 4 3c8.5 0 14.5 3.5 16 10.5C20.8 17.5 17 21 12 21Z"
                fill="#a4c465"
              />
            </svg>
            Folium
          </Link>

          <nav
            style={{
              display: "flex",
              gap: 4,
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12,
              textTransform: "uppercase",
              letterSpacing: ".05em",
            }}
          >
            <Link href="/marketplace" style={navLink}>
              Catalogue
            </Link>
            <Link href="/dashboard/marketplace/purchases" style={navLink}>
              Purchases
            </Link>
            <Link href="/dashboard/marketplace/selling" style={navLink}>
              Selling
            </Link>
          </nav>

          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 12,
              color: "#9db497",
            }}
          >
            <span>@{user.username}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: "0 auto", padding: "36px 28px 96px" }}>
        {children}
      </main>
    </div>
  );
}

const navLink: React.CSSProperties = {
  color: "#9db497",
  textDecoration: "none",
  padding: "8px 12px",
};

