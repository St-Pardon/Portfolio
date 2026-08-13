import Link from "next/link";
import "./marketplace.css";

/**
 * Field-manual chrome for every /marketplace route. The `.fm` wrapper scopes
 * the paper/viridian token set + grid background so the portfolio's phosphor
 * theme is untouched. Shared nav + footer live here; pages render the body.
 */
export default function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fm">
      <header className="nav">
        <div className="wrap">
          <Link className="wordmark" href="/" aria-label="Folium home">
            <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21C5.5 17.5 4 11.5 4 3c8.5 0 14.5 3.5 16 10.5C20.8 17.5 17 21 12 21Z"
                fill="#1e4d3b"
              />
              <path
                d="M12 20.2C9.5 14.5 7.8 9.5 6.5 5.2M9.2 12.6l3.4-2.2M11 16.4l3.8-2.4"
                stroke="#eff1e8"
                strokeWidth="1.1"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            Folium
          </Link>
          <nav aria-label="Primary">
            <ul className="nav-links">
              <li>
                <Link href="/marketplace" aria-current="page">
                  Catalogue
                </Link>
              </li>
              <li>
                <Link href="/marketplace#sell">Sell a design</Link>
              </li>
              <li>
                <Link href="/">Portfolio</Link>
              </li>
            </ul>
          </nav>
          <div className="nav-right">
            <span className="signin">Sign in</span>
            <span className="btn btn-primary">Start free</span>
          </div>
        </div>
      </header>

      {children}

      <footer className="fm-foot">
        <div className="wrap">
          <div className="foot-grid">
            <div className="foot-brand">
              <div className="wordmark">Folium</div>
              <p>
                A hosted home for portfolio content — and a catalogue of
                ready-made designs that render it through a read-only key.
              </p>
            </div>
            <div className="foot-col">
              <h4>Marketplace</h4>
              <ul>
                <li>
                  <Link href="/marketplace">Catalogue</Link>
                </li>
                <li>
                  <Link href="/marketplace#sell">Sell a design</Link>
                </li>
                <li>
                  <Link href="/marketplace">How it works</Link>
                </li>
              </ul>
            </div>
            <div className="foot-col">
              <h4>Platform</h4>
              <ul>
                <li>
                  <Link href="/">Portfolio</Link>
                </li>
                <li>
                  <Link href="/blog">Field notes</Link>
                </li>
                <li>
                  <Link href="/projects">Projects</Link>
                </li>
              </ul>
            </div>
            <div className="foot-col">
              <h4>Account</h4>
              <ul>
                <li>
                  <span>Sign in</span>
                </li>
                <li>
                  <span>Start free</span>
                </li>
                <li>
                  <span>Docs</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="colophon">
            <span>© {new Date().getFullYear()} Folium · St. Pardon</span>
            <span>Rev. 2026.08 · Sec. C — Marketplace</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
