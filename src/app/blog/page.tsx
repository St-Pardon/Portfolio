import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { getPosts } from "@/lib/folium";

export const metadata = {
  title: "Writing — Onyedikachi Onu",
  description: "Notes from the logs: backend engineering, DevOps and uptime.",
};

export default async function BlogPage() {
  const res = await getPosts("?limit=50&sort=-publishedAt");
  const posts = res?.data ?? [];

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-mono text-xs tracking-[0.25em] text-amber uppercase">
          [logs] tail -f writing
        </p>
        <h1 className="font-display mt-4 text-5xl font-black tracking-tight text-cream uppercase">
          Writing
        </h1>

        {posts.length === 0 ? (
          <p className="mt-10 font-mono text-sm text-ash">
            The log stream is quiet — nothing published yet.
          </p>
        ) : (
          <div className="mt-12 space-y-8">
            {posts.map((post) => (
              <Link
                key={post._id}
                href={`/blog/${post.slug}`}
                className="block border-l-2 border-hairline pl-5 transition-colors hover:border-amber"
              >
                <p className="font-mono text-xs text-ash">
                  {post.publishedAt
                    ? new Date(post.publishedAt).toLocaleDateString("en-GB", {
                        year: "numeric",
                        month: "short",
                        day: "2-digit",
                      })
                    : ""}
                  {post.tags.length > 0 && ` · ${post.tags.join(", ")}`}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-cream">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="mt-2 text-ash">{post.excerpt}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
