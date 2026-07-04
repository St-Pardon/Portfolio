import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { getProjects } from "@/lib/folium";
import { slugify } from "@/lib/slugify";

export const metadata = {
  title: "Projects — Onyedikachi Onu",
  description: "Everything in the database: backend, fullstack and DevOps work.",
};

export default async function ProjectsPage() {
  const res = await getProjects("?limit=50&sort=order");
  const projects = res?.data ?? [];

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-16">
        <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">
          [db] SELECT * FROM projects;
        </p>
        <h1 className="font-display mt-4 text-5xl font-black tracking-tight text-fg uppercase">
          All projects
        </h1>

        {projects.length === 0 ? (
          <p className="mt-10 font-mono text-sm text-ash">
            0 rows returned — the API may be waking up. Try again shortly.
          </p>
        ) : (
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project._id}
                data-track="project"
                data-track-slug={slugify(project.title)}
                className="flex h-full flex-col border border-hairline bg-graphite p-5 transition-colors hover:border-accent"
              >
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg font-bold text-fg">
                    {project.title}
                  </h2>
                  <span className="font-mono text-[10px] tracking-widest text-ash uppercase">
                    {project.type}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ash">
                  {project.description}
                </p>
                {project.stack.length > 0 && (
                  <p className="mt-3 font-mono text-xs text-accent">
                    {project.stack.join(" · ")}
                  </p>
                )}
                <div className="mt-4 flex gap-4 font-mono text-xs">
                  {project.codeUrl && (
                    <a
                      href={project.codeUrl}
                      className="text-fg underline decoration-hairline underline-offset-4 hover:decoration-accent"
                    >
                      source
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      className="text-fg underline decoration-hairline underline-offset-4 hover:decoration-accent"
                    >
                      live
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-12 font-mono text-sm">
          <Link href="/" className="text-accent underline underline-offset-4">
            ← back to the trace
          </Link>
        </p>
      </main>
    </div>
  );
}
