import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-4xl flex-col gap-4 px-6 py-24 font-mono">
        <p className="text-sm text-ash">404 — route not found in the mesh</p>
        <Link href="/" className="text-accent underline">
          return to /
        </Link>
      </main>
    </>
  );
}
