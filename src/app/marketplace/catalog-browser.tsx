"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { MarketplaceListing } from "@/lib/folium";

type SortKey = "newest" | "popular" | "price";

function catSlug(c?: string): string {
  return (
    (c ?? "uncategorised")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "uncategorised"
  );
}
function catLabel(c?: string): string {
  return c?.trim() || "Uncategorised";
}
function isFree(l: MarketplaceListing): boolean {
  return l.price <= 0;
}

/** A small deterministic placeholder plate (no live screenshots yet). */
function Thumb({ listing }: { listing: MarketplaceListing }) {
  const initial = (listing.title?.[0] ?? "?").toUpperCase();
  const seed = (listing._id || listing.title)
    .split("")
    .reduce((a, c) => a + c.charCodeAt(0), 0);
  const block = ["#1e4d3b", "#a4c465", "#d9a514", "#153a2c"][seed % 4];
  return (
    <svg viewBox="0 0 340 200" role="img" aria-label={`Preview of ${listing.title}`}>
      <rect x="0" y="0" width="340" height="200" fill="#f6f7f0" />
      <rect x="0" y="0" width="340" height="200" fill={block} opacity="0.12" />
      <rect x="28" y="28" width="120" height="16" fill={block} opacity="0.85" />
      <rect x="28" y="52" width="84" height="10" fill="rgba(22,37,29,0.3)" />
      <rect x="28" y="150" width="180" height="6" fill="rgba(22,37,29,0.18)" />
      <rect x="28" y="164" width="120" height="6" fill="rgba(22,37,29,0.12)" />
      <text
        x="305"
        y="170"
        textAnchor="middle"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="64"
        fontWeight="600"
        fill={block}
        opacity="0.5"
      >
        {initial}
      </text>
    </svg>
  );
}

function StarIcon() {
  return (
    <svg className="star" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 1.3l2.5 5.6 6.1.5-4.6 4 1.4 6L10 14.8 4.2 17.9l1.4-6-4.6-4 6.1-.5z"
        fill="#d9a514"
      />
    </svg>
  );
}

function ListingCard({ listing, index }: { listing: MarketplaceListing; index: number }) {
  const free = isFree(listing);
  const flag = listing.tags?.[0] ?? catLabel(listing.category);
  const tags = (listing.tags ?? []).slice(0, 3);
  if (tags.length === 0 && listing.category) tags.push(catLabel(listing.category));
  const sold = listing.stats?.purchases ?? 0;
  const plate = String(index + 1).padStart(2, "0");

  return (
    <article
      className="spec plate rv in"
      style={{ transitionDelay: `${Math.min(index, 6) * 0.04}s` }}
    >
      <div className="spec-thumb">
        <span className="spec-flag">{flag}</span>
        <Thumb listing={listing} />
      </div>
      <figcaption className="plate-caption">
        <span>
          Pl. {plate} — {catLabel(listing.category)}
        </span>
        <span>Preview · not to scale</span>
      </figcaption>
      <div className="spec-body">
        <div className="spec-name-row">
          <div>
            <div className="spec-name">{listing.title}</div>
            <div className="spec-by">
              by{" "}
              {free ? (
                <span className="handle">Folium</span>
              ) : (
                <span className="handle">a creator</span>
              )}{" "}
              · {free ? "first-party" : "independent"}
            </div>
          </div>
          <span
            className={`chip price-chip ${free ? "price-free" : "price-paid"}`}
          >
            {free ? (
              <>
                <span className="tick" />
                Free
              </>
            ) : (
              `$${listing.price}`
            )}
          </span>
        </div>

        {listing.rating?.value ? (
          <div className="sig">
            <StarIcon />
            <b>{listing.rating.value.toFixed(1)}</b>
            <span>
              · {sold} sold
              {sold === 0 ? (
                <>
                  {" "}
                  · <span className="new">New</span>
                </>
              ) : null}
            </span>
          </div>
        ) : (
          <div className="sig sig-new">
            <span className="dot" aria-hidden="true" />
            {sold > 0 ? `${sold} sold` : "New listing · awaiting first sale"}
          </div>
        )}

        <div className="spec-hint">
          {free
            ? "Free for any Folium account · host or export"
            : "One-time purchase · single-site license"}
        </div>
        <div className="spec-tags">
          {tags.map((t, i) => (
            <span className="chip" key={i}>
              {t}
            </span>
          ))}
        </div>
        <div className="spec-actions">
          <Link
            className="btn btn-primary"
            href={`/marketplace/${listing._id}`}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
            </svg>
            View design
          </Link>
          {listing.previewUrl ? (
            <a
              className="btn btn-soft"
              href={listing.previewUrl}
              target="_blank"
              rel="noreferrer"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 8s2.6-4.5 7-4.5S15 8 15 8s-2.6 4.5-7 4.5S1 8 1 8Z" />
                <circle cx="8" cy="8" r="2" />
              </svg>
              Preview
            </a>
          ) : (
            <span className="btn btn-soft" aria-disabled="true">
              Preview
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function CatalogBrowser({
  listings,
  total,
}: {
  listings: MarketplaceListing[];
  total: number;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [price, setPrice] = useState<"all" | "free" | "paid">("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const cats = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const l of listings) {
      const s = catSlug(l.category);
      const e = map.get(s) ?? { label: catLabel(l.category), count: 0 };
      e.count++;
      map.set(s, e);
    }
    return [
      { slug: "all", label: "All", count: listings.length },
      ...Array.from(map, ([slug, v]) => ({ slug, ...v })),
    ].sort((a, b) => (a.slug === "all" ? -1 : b.count - a.count));
  }, [listings]);

  const freeCount = listings.filter(isFree).length;
  const paidCount = listings.length - freeCount;

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = listings.filter((l) => {
      if (cat !== "all" && catSlug(l.category) !== cat) return false;
      if (price === "free" && !isFree(l)) return false;
      if (price === "paid" && isFree(l)) return false;
      if (needle) {
        const hay = `${l.title} ${l.category ?? ""} ${(l.tags ?? []).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    out.sort((a, b) => {
      if (sort === "popular") return (b.stats?.purchases ?? 0) - (a.stats?.purchases ?? 0);
      if (sort === "price") return a.price - b.price;
      return new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime();
    });
    return out;
  }, [listings, q, cat, price, sort]);

  return (
    <>
      {/* search */}
      <div className="search rv in rv-d3">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="7" cy="7" r="5" />
          <path d="M11 11l4 4" />
        </svg>
        <input
          type="search"
          autoComplete="off"
          placeholder="Search designs, creators, or styles…"
          aria-label="Search designs, creators, or styles"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {/* filter + sort bar */}
      <div className="filters rv in rv-d3">
        <div className="filter-row" role="group" aria-label="Filter designs by category">
          <span className="flabel" aria-hidden="true">
            Category —
          </span>
          {cats.map((c) => (
            <button
              type="button"
              key={c.slug}
              className="fchip"
              aria-pressed={cat === c.slug}
              onClick={() => setCat(c.slug)}
            >
              {c.label} <span className="n">{String(c.count).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <div className="filter-row filter-row-b">
          <div className="fr-left" role="group" aria-label="Filter designs by price">
            <span className="flabel" aria-hidden="true">
              Price —
            </span>
            {[
              { key: "all", label: "All", n: listings.length },
              { key: "free", label: "Free", n: freeCount },
              { key: "paid", label: "Paid", n: paidCount },
            ].map((p) => (
              <button
                type="button"
                key={p.key}
                className="fchip"
                aria-pressed={price === p.key}
                onClick={() => setPrice(p.key as typeof price)}
              >
                {p.label} <span className="n">{String(p.n).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
          <div className="fr-right">
            <span className="flabel" aria-hidden="true">
              Sort —
            </span>
            <div className="toggle" role="group" aria-label="Sort designs">
              {(
                [
                  ["newest", "Newest"],
                  ["popular", "Popular"],
                  ["price", "Price"],
                ] as const
              ).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={sort === key}
                  onClick={() => setSort(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* legend */}
      <div className="footnote legend rv in">
        <span className="fn-label">Key —</span>
        <p>
          <b style={{ color: "var(--viridian)" }}>Free</b> designs are
          first-party, built and maintained by Folium.{" "}
          <b style={{ color: "var(--sap-ink)" }}>Priced</b> designs are the work
          of independent creators — reviewed before listing, sold once, yours to
          keep. Every design reads your content through a{" "}
          <b>read-only key</b>, so it can only show what your portfolio already
          makes public.
        </p>
      </div>

      {/* readout */}
      <div className="grid-head">
        <p className="readout">
          Showing <b>{visible.length}</b> designs · {total} in the full catalogue
        </p>
        <p className="readout" aria-hidden="true">
          Pl. 01–{String(visible.length).padStart(2, "0")} · this page
        </p>
      </div>

      {/* grid */}
      {visible.length === 0 ? (
        <p className="empty-note">
          {listings.length === 0
            ? "No designs listed yet — the first reviewed submissions will appear here."
            : "No designs match those filters yet — clear one to widen the search."}
        </p>
      ) : (
        <div className="spec-grid" aria-live="polite">
          {visible.map((l, i) => (
            <ListingCard key={l._id} listing={l} index={i} />
          ))}
        </div>
      )}
    </>
  );
}
