import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { TraceRail, type Hop } from "@/components/trace-rail";
import { TypedCommand } from "@/components/typed-command";
import {
  fallbackProfile,
  getPosts,
  getProfile,
  getProjects,
} from "@/lib/folium";
import { slugify } from "@/lib/slugify";
import type { Profile } from "@/lib/types";

const hops: Hop[] = [
  { id: "boot", label: "req", note: "curl -X GET" },
  { id: "dns", label: "dns", note: "resolved" },
  { id: "auth", label: "auth", note: "verified" },
  { id: "svc", label: "svc", note: "mesh" },
  { id: "db", label: "db", note: "hit" },
  { id: "logs", label: "logs", note: "tail -f" },
  { id: "ok", label: "200", note: "response" },
];

function Eyebrow({ hop, text }: { hop: string; text: string }) {
  return (
    <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">
      <span className="text-ash">[{hop}]</span> {text}
    </p>
  );
}

function monthSpan(start: string, end?: string, current?: boolean) {
  return `${start} → ${current || !end ? "now" : end}`;
}

export default async function Home() {
  const [profileRes, projectsRes, postsRes] = await Promise.all([
    getProfile(),
    getProjects("?limit=6&featured=true&sort=order"),
    getPosts("?limit=3&sort=-publishedAt"),
  ]);
  const profile: Profile = profileRes ?? fallbackProfile;
  const projects = projectsRes?.data ?? [];
  const posts = postsRes?.data ?? [];
  const { socials } = profile;

  return (
    <div className="relative">
      <TraceRail hops={hops} />

      {/* header */}
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 pt-6">
        <span className="font-mono text-sm text-accent">st—pardon</span>
        <nav className="flex items-center gap-5 font-mono text-xs tracking-wider text-ash uppercase">
          <a href="#db" className="hover:text-accent">
            work
          </a>
          <Link href="/blog" className="hover:text-accent">
            writing
          </Link>
          <a href="#ok" className="hover:text-accent">
            contact
          </a>
          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              data-track="resume"
              className="border border-accent px-3 py-1.5 text-accent hover:bg-accent hover:text-tar"
            >
              résumé
            </a>
          )}
        </nav>
      </header>

      {/* hop 0 — the request leaves */}
      <section
        id="boot"
        className="mx-auto flex min-h-[92vh] max-w-4xl flex-col justify-center px-6"
      >
        <TypedCommand command="curl -X GET https://st-pardon.dev/onyedikachi" />
        <h1 className="font-display mt-8 text-5xl font-black tracking-tight text-fg uppercase sm:text-7xl">
          Onyedikachi
          <br />
          <span className="text-accent glow">Onu</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ash">
          {profile.headline ??
            "Software Engineer · DevOps · Cloud & Infrastructure"}
          {profile.location ? ` — ${profile.location}.` : "."}
        </p>
        {profile.availableForHire && (
          <p className="mt-4 inline-flex items-center gap-2 font-mono text-xs text-ok">
            <span className="h-2 w-2 animate-pulse rounded-full bg-ok" />
            available for hire
          </p>
        )}
        <p className="mt-20 font-mono text-xs tracking-[0.3em] text-ash/60 uppercase">
          ↓ follow the request
        </p>
      </section>

      {/* hop 1 — dns: who answers */}
      <section id="dns" className="bg-inverse text-inverse-ink">
        <div className="mx-auto max-w-4xl px-6 py-24">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.25em] text-inverse-accent uppercase">
              [dns] resolved · who answers this domain
            </p>
            <h2 className="font-display mt-4 text-4xl font-black tracking-tight uppercase">
              The human behind the host
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed">
              {profile.bio ??
                "Backend engineer focused on systems that stay up."}
            </p>
          </Reveal>
          {profile.skills.length > 0 && (
            <Reveal delay={150}>
              <div className="mt-10 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="border border-inverse-ink/20 px-3 py-1 font-mono text-xs"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* hop 2 — auth: credentials check out */}
      <section id="auth" className="mx-auto max-w-4xl px-6 py-24">
        <Reveal>
          <Eyebrow hop="auth" text="401 → 200 · credentials verified" />
          <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-fg uppercase">
            Papers, please
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <Reveal delay={100}>
            <h3 className="font-mono text-xs tracking-widest text-ash uppercase">
              Certifications
            </h3>
            <ul className="mt-4 space-y-4">
              {(profile.certifications.length > 0
                ? profile.certifications
                : fallbackProfile.certifications
              ).map((cert) => (
                <li key={cert.name} className="border-l-2 border-accent pl-4">
                  <p className="font-semibold text-fg">{cert.name}</p>
                  <p className="font-mono text-xs text-ash">
                    {cert.issuer}
                    {cert.year ? ` · ${cert.year}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={200}>
            <h3 className="font-mono text-xs tracking-widest text-ash uppercase">
              Education
            </h3>
            <ul className="mt-4 space-y-4">
              {profile.education.map((edu) => (
                <li key={edu.school} className="border-l-2 border-hairline pl-4">
                  <p className="font-semibold text-fg">{edu.degree}</p>
                  <p className="font-mono text-xs text-ash">
                    {edu.school}
                    {edu.end ? ` · ${edu.end}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* hop 3 — service mesh: experience */}
      <section id="svc" className="border-y border-hairline bg-graphite">
        <div className="mx-auto max-w-4xl px-6 py-24">
          <Reveal>
            <Eyebrow hop="svc" text="service mesh · where the request has worked" />
            <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-fg uppercase">
              Services in production
            </h2>
          </Reveal>
          <div className="mt-12 space-y-12">
            {profile.experience.map((job, i) => (
              <Reveal key={`${job.company}-${job.role}`} delay={i * 80}>
                <article className="grid gap-4 md:grid-cols-[180px_1fr]">
                  <p className="font-mono text-xs text-accent">
                    {monthSpan(job.start, job.end, job.current)}
                  </p>
                  <div>
                    <h3 className="text-xl font-bold text-fg">
                      {job.role}{" "}
                      <span className="font-normal text-ash">
                        @ {job.company}
                      </span>
                    </h3>
                    {job.summary && (
                      <p className="mt-2 text-ash">{job.summary}</p>
                    )}
                    {job.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {job.highlights.map((highlight) => (
                          <li
                            key={highlight}
                            className="flex gap-2 text-sm text-fg-soft"
                          >
                            <span className="text-accent">›</span>
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* hop 4 — database: projects */}
      <section id="db" className="mx-auto max-w-4xl px-6 py-24">
        <Reveal>
          <Eyebrow hop="db" text="query returned rows · selected work" />
          <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-fg uppercase">
            Results from the database
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {projects.map((project, i) => (
            <Reveal key={project._id} delay={i * 60}>
              <article
                data-track="project"
                data-track-slug={slugify(project.title)}
                className="flex h-full flex-col border border-hairline bg-graphite p-5 transition-colors hover:border-accent"
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-bold text-fg">
                    {project.title}
                  </h3>
                  <span className="font-mono text-[10px] tracking-widest text-ash uppercase">
                    {project.type}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ash">
                  {project.description}
                </p>
                {project.stack.length > 0 && (
                  <p className="mt-3 font-mono text-xs text-accent">
                    {project.stack.slice(0, 5).join(" · ")}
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
            </Reveal>
          ))}
        </div>
        <Reveal delay={200}>
          <p className="mt-8 font-mono text-sm">
            <Link
              href="/projects"
              className="text-accent underline underline-offset-4"
            >
              SELECT * FROM projects; →
            </Link>
          </p>
        </Reveal>
      </section>

      {/* hop 5 — logs: writing */}
      {posts.length > 0 && (
        <section id="logs" className="border-y border-hairline bg-graphite">
          <div className="mx-auto max-w-4xl px-6 py-24">
            <Reveal>
              <Eyebrow hop="logs" text="tail -f · recent writing" />
              <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-fg uppercase">
                From the logs
              </h2>
            </Reveal>
            <div className="mt-10 space-y-6">
              {posts.map((post, i) => (
                <Reveal key={post._id} delay={i * 80}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block border-l-2 border-hairline pl-5 transition-colors hover:border-accent"
                  >
                    <p className="font-mono text-xs text-ash">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString(
                            "en-GB",
                            { year: "numeric", month: "short", day: "2-digit" },
                          )
                        : ""}
                      {post.tags.length > 0 && ` · ${post.tags.join(", ")}`}
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-fg">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-1 text-sm text-ash">{post.excerpt}</p>
                    )}
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* hop 6 — 200 OK: contact */}
      <section id="ok" className="mx-auto max-w-4xl px-6 py-24">
        <Reveal>
          <p className="font-mono text-xs tracking-[0.25em] uppercase">
            <span className="text-ash">[200]</span>{" "}
            <span className="text-ok">OK · response delivered</span>
          </p>
          <h2 className="font-display mt-4 text-4xl font-black tracking-tight text-fg uppercase">
            Your turn to send a request
          </h2>
          <p className="mt-4 max-w-lg text-ash">
            Roles, contracts, collaborations, or a question about something I
            built — the form posts straight to my inbox.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_220px]">
          <Reveal delay={100}>
            <ContactForm />
          </Reveal>
          <Reveal delay={200}>
            <div className="space-y-3 font-mono text-sm">
              {socials.github && (
                <a href={socials.github} className="block text-ash hover:text-accent">
                  ↗ github
                </a>
              )}
              {socials.linkedin && (
                <a href={socials.linkedin} className="block text-ash hover:text-accent">
                  ↗ linkedin
                </a>
              )}
              {socials.twitter && (
                <a href={socials.twitter} className="block text-ash hover:text-accent">
                  ↗ twitter / x
                </a>
              )}
              {socials.email && (
                <a
                  href={`mailto:${socials.email}`}
                  className="block text-ash hover:text-accent"
                >
                  ↗ email
                </a>
              )}
              {profile.resumeUrl && (
                <a
                  href={profile.resumeUrl}
                  data-track="resume"
                  className="block text-ash hover:text-accent"
                >
                  ↗ résumé
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-8 font-mono text-xs text-ash/70">
          <p>© {new Date().getFullYear()} Onyedikachi Onu · st—pardon</p>
          <p>
            content served by{" "}
            <span className="text-accent">Folium</span> · self-hosted headless
            CMS
          </p>
        </div>
      </footer>
    </div>
  );
}
