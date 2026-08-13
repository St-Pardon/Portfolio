import { getMarketplaceListings } from "@/lib/folium";
import { CatalogBrowser } from "./catalog-browser";

export const metadata = {
  title: "Folium — The catalogue · portfolio designs, ready to plant",
  description:
    "Ready-made portfolio designs for your Folium content. Pick a design, point it at your account with a read-only key, and host on your Folium subdomain or export anywhere.",
};

export const revalidate = 300;

export default async function MarketplaceCataloguePage() {
  const catalog = await getMarketplaceListings();
  const listings = catalog.data;
  const total = catalog.meta.total || listings.length;
  const free = listings.filter((l) => l.price <= 0).length;
  const paid = listings.length - free;

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      {/* manual strip */}
      <div className="strip">
        <div className="wrap">
          <span>Folium · The catalogue of portfolio designs</span>
          <span>Rev. 2026.08 · Approved for distribution</span>
          <span>Sec. C — Marketplace</span>
        </div>
      </div>

      <main id="main">
        {/* masthead */}
        <section className="mast">
          <div className="wrap">
            <div className="kicker rv in">
              <span className="chip">
                <span className="tick" />
                Sec. C — The catalogue
              </span>
            </div>
            <h1 className="rv in rv-d1">
              The catalogue. Portfolio designs, <em>ready to plant.</em>
            </h1>
            <p className="sub rv in rv-d2">
              Ready-made front doors for your Folium content. Pick a design,
              point it at your account with a <strong>read-only key</strong>,
              and it renders your projects and posts —{" "}
              <strong>
                hosted on your Folium subdomain, or exported to run anywhere
              </strong>
              . The free shelf is built by us; the rest come from independent
              creators.
            </p>
            <p className="index-line rv in rv-d3">
              <span>
                <b>{total}</b> designs catalogued
              </span>
              <span>
                <b>{String(free).padStart(2, "0")}</b> free, by Folium
              </span>
              <span>
                <b>{String(paid).padStart(2, "0")}</b> by creators
              </span>
              <span>Every listing reviewed</span>
            </p>

            <CatalogBrowser listings={listings} total={total} />
          </div>
        </section>

        {/* sell band */}
        <section className="contrib" id="sell">
          <div className="wrap">
            <div>
              <span className="label">For creators — Sec. C.2</span>
              <h2>Sell your design. Once. Yours to keep.</h2>
              <p>
                Designers build against the open seed API, submit a static
                bundle, and Folium reviews it. Every sale is{" "}
                <strong>single-use</strong> — the buyer hosts on a paid Folium
                subdomain or exports the bundle. You keep the rest after a flat{" "}
                <strong>12% take</strong>.
              </p>
              <div className="terms">
                <span>Static bundle</span>
                <span>Reviewed before listing</span>
                <span>Read-only key</span>
                <span>12% take</span>
              </div>
            </div>
            <div className="cta-col">
              <span className="btn btn-primary">Submit a design</span>
              <span className="btn btn-ghost">Creator terms</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
