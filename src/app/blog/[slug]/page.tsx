import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { SiteHeader } from "@/components/site-header";
import { getPost } from "@/lib/folium";

interface Params {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: `${post.title} — Onyedikachi Onu`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  // the page renders its own title — drop a leading H1 from the markdown
  const content = post.content.replace(/^#\s+.+\n+/, "");

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-mono text-xs text-ash">
          {post.publishedAt
            ? new Date(post.publishedAt).toLocaleDateString("en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : ""}
          {post.tags.length > 0 && ` · ${post.tags.join(", ")}`}
        </p>
        <h1 className="font-display mt-3 text-4xl font-black tracking-tight text-cream uppercase sm:text-5xl">
          {post.title}
        </h1>

        <article
          className="prose-custom mt-10 max-w-none space-y-5 leading-relaxed text-cream-soft
            [&_a]:text-amber [&_a]:underline
            [&_blockquote]:border-l-2 [&_blockquote]:border-amber [&_blockquote]:pl-4 [&_blockquote]:text-ash
            [&_code]:font-mono [&_code]:text-sm [&_code]:text-amber
            [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-cream [&_h1]:uppercase
            [&_h2]:font-display [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-cream [&_h2]:uppercase
            [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-cream
            [&_li]:ml-5 [&_li]:list-disc
            [&_ol_li]:list-decimal
            [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-hairline [&_pre]:bg-graphite [&_pre]:p-4
            [&_strong]:text-cream"
        >
          <ReactMarkdown>{content}</ReactMarkdown>
        </article>

        <p className="mt-14 border-t border-hairline pt-6 font-mono text-sm">
          <Link href="/blog" className="text-amber underline underline-offset-4">
            ← all writing
          </Link>
        </p>
      </main>
    </div>
  );
}
