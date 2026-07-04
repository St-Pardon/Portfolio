import Link from "next/link";

/** Slim header for the subpages (the homepage has its own). */
export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-4xl items-center justify-between px-6 pt-6">
      <Link href="/" className="font-mono text-sm text-accent">
        st—pardon
      </Link>
      <nav className="flex items-center gap-5 font-mono text-xs tracking-wider text-ash uppercase">
        <Link href="/projects" className="hover:text-accent">
          work
        </Link>
        <Link href="/blog" className="hover:text-accent">
          writing
        </Link>
        <Link href="/#ok" className="hover:text-accent">
          contact
        </Link>
      </nav>
    </header>
  );
}
