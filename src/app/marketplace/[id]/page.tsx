import { notFound } from "next/navigation";
import Link from "next/link";
import { getMarketplaceListing } from "@/lib/folium";
import { BuyPanel, Gallery } from "../detail-view";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getMarketplaceListing(id);
  if (!listing) return { title: "Design not found — Folium" };
  return {
    title: `${listing.title} — Folium catalogue`,
    description: `${listing.title}${listing.category ? ` · ${listing.category}` : ""} — a reviewed portfolio design. Single-use license, hosted on your Folium subdomain or exported to run anywhere.`,
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getMarketplaceListing(id);
  if (!listing) notFound();

  const free = listing.price <= 0;
  const sold = listing.stats?.purchases ?? 0;
  const rating = listing.rating?.value;
  const ratingCount = listing.rating?.count ?? 0;
  const tags = (listing.tags ?? []).slice(0, 4);
  if (tags.length === 0 && listing.category) tags.push(listing.category);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <div className="strip">
        <div className="wrap">
          <span>Folium · Design specification</span>
          <span>Rev. 2026.08 · Approved for distribution</span>
          <span>Sec. C.1 — Listing detail</span>
        </div>
      </div>

      <main id="main">
        {/* breadcrumbs */}
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/marketplace">Catalogue</Link>
            <span className="sep" aria-hidden="true">/</span>
            <span className="cur">{listing.title}</span>
            <Link className="back" href="/marketplace">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M10 3 5 8l5 5" />
              </svg>
              Back to the catalogue
            </Link>
          </nav>

          {/* listing header */}
          <header className="listing-head">
            <div className="lh-left">
              <div className="lh-eyebrow">
                <span className="chip">
                  <span className="tick" />
                  {listing.category || "Portfolio design"}
                </span>
              </div>
              <h1 className="listing-title">{listing.title}</h1>
              <p className="listing-tagline">
                A portfolio front door for your Folium content — rendered through
                a read-only key, hosted or exported.
              </p>
              <p className="listing-by">
                by{" "}
                <Link href="/marketplace">
                  {free ? "Folium — first-party" : "an independent creator"}
                </Link>{" "}
                <span className="dot">·</span>{" "}
                <span>listed{" "}
                  {new Date(listing.createdAt ?? Date.now()).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                {listing.featured ? (
                  <>
                    <span className="dot">·</span>
                    <span>Featured</span>
                  </>
                ) : null}
              </p>
              <div className="tags">
                <span className={`chip ${free ? "" : "price"}`}>
                  <span className="tick" />
                  {free ? "Free" : `$${listing.price} · one-time`}
                </span>
                {tags.map((t, i) => (
                  <span className="chip" key={i}>{t}</span>
                ))}
              </div>
            </div>

            <aside className="trust-card" aria-label="Curation status">
              <div className="tc-head">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M12 2.5l7 2.5v6c0 4.6-3 8-7 10.5C8 19 5 15.6 5 11V5z" />
                  <path d="M8.5 12l2.5 2.5L16 9" />
                </svg>
                Reviewed by Folium
              </div>
              <p className="tc-sub">
                Static bundle, no server code, renders against the open seed
                fixture — checked before listing.
              </p>
              <div className="tc-rating">
                <svg className="star" width="14" height="14" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M10 1.3l2.5 5.6 6.1.5-4.6 4 1.4 6L10 14.8 4.2 17.9l1.4-6-4.6-4 6.1-.5z" fill="#d9a514" />
                </svg>
                {rating ? (
                  <>
                    <b>{rating.toFixed(1)}</b>
                    <span className="muted">· {ratingCount} reviews</span>
                  </>
                ) : (
                  <span className="muted">New listing</span>
                )}
              </div>
            </aside>
          </header>

          {/* detail grid */}
          <div className="detail-grid">
            <Gallery listing={listing} />
            <BuyPanel listing={listing} />

            <div className="info-area">
              {/* what you get */}
              <section aria-labelledby="wyg-h">
                <div className="plate">
                  <div className="wyg">
                    <h2 className="label wyg-h" id="wyg-h">What you get</h2>
                    <div className="tick-grid">
                      {[
                        "Static bundle",
                        "Read-only key",
                        "Single-use license",
                        "Host or export",
                        "Folium-reviewed",
                      ].map((t) => (
                        <div className="tick-item" key={t}>
                          <svg viewBox="0 0 16 16" strokeWidth="1.6" aria-hidden="true">
                            <path d="M2.5 8.5 6.5 12.5 13.5 4" />
                          </svg>
                          {t}
                        </div>
                      ))}
                    </div>
                    <dl className="wyg-spec">
                      <div className="spec-row">
                        <dt>Format</dt>
                        <dd>Static bundle · Vite <em>dist/</em> or Next.js <em>out/</em></dd>
                      </div>
                      <div className="spec-row">
                        <dt>Data</dt>
                        <dd>Your public Folium content via a <span className="rk">read-only key</span></dd>
                      </div>
                      <div className="spec-row">
                        <dt>License</dt>
                        <dd>Single-use · one portfolio</dd>
                      </div>
                      <div className="spec-row">
                        <dt>Fulfillment</dt>
                        <dd>Platform-hosted <span className="rk">(paid)</span> or export <span className="rk">(free)</span></dd>
                      </div>
                      <div className="spec-row">
                        <dt>Category</dt>
                        <dd>{listing.category || "Uncategorised"}</dd>
                      </div>
                      <div className="spec-row">
                        <dt>Sold</dt>
                        <dd>{sold} {sold === 1 ? "license" : "licenses"}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </section>

              {/* creator */}
              <section id="creator" aria-labelledby="creator-h">
                <div className="plate">
                  <div className="creator">
                    <div className="avatar" aria-hidden="true">
                      {free ? "F" : "C"}
                    </div>
                    <div className="creator-main">
                      <h2 className="creator-name" id="creator-h">
                        {free ? "Folium" : "An independent creator"}
                      </h2>
                      <div className="creator-meta">
                        <span className="creator-handle">
                          {free ? "@folium" : "@creator"}
                        </span>
                        <span className="dot">·</span>
                        <span>{sold} sold</span>
                        <span className="dot">·</span>
                        <span>Reviewed seller</span>
                      </div>
                      <p className="creator-bio">
                        {free
                          ? "First-party designs built and maintained by Folium — free for any account, hosted or exported."
                          : "Independent designers build against the open seed API and submit static bundles; Folium reviews every listing before it reaches the catalogue."}
                      </p>
                      <div className="more">
                        <div className="more-h">More from the catalogue</div>
                        <div className="more-row">
                          <Link className="more-item" href="/marketplace">
                            <svg viewBox="0 0 52 34" aria-hidden="true">
                              <rect width="52" height="34" fill="#e6e9db" />
                              <rect x="6" y="6" width="16" height="8" fill="#1e4d3b" />
                              <rect x="6" y="18" width="24" height="3" fill="rgba(22,37,29,.3)" />
                            </svg>
                            <span>
                              <span className="mi-name">Browse all</span>
                              <br />
                              <span className="mi-price">Full catalogue</span>
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* reviews */}
              <section aria-labelledby="rev-h">
                <div className="plate">
                  <div className="rev-summary">
                    <div className="rev-score">
                      <div className="big">{rating ? rating.toFixed(1) : "—"}</div>
                      <div className="stars" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <svg key={s} width="13" height="13" viewBox="0 0 20 20">
                            <path
                              d="M10 1.3l2.5 5.6 6.1.5-4.6 4 1.4 6L10 14.8 4.2 17.9l1.4-6-4.6-4 6.1-.5z"
                              fill={rating && s <= Math.round(rating) ? "#d9a514" : "rgba(22,37,29,.18)"}
                            />
                          </svg>
                        ))}
                      </div>
                      <div className="cnt">{ratingCount} reviews</div>
                    </div>
                    <div className="dist">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const pct = rating ? (star === Math.round(rating) ? 100 : 0) : 0;
                        return (
                          <div className="dist-row" key={star}>
                            <span className="lab">{star}</span>
                            <span className="dist-bar"><i style={{ width: `${pct}%` }} /></span>
                            <span className="num">{pct ? "100%" : "0%"}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <p className="empty-note" style={{ paddingBottom: 24 }}>
                    {ratingCount > 0
                      ? "Written reviews land with the buyer dashboard."
                      : "New listing — no written reviews yet. Buyer checkouts open with the dashboard sign-in."}
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
