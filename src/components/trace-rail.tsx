"use client";

import { useEffect, useState } from "react";

export interface Hop {
  id: string;
  label: string;
  note: string;
}

/**
 * The signature element: a fixed request-trace down the left edge.
 * Each hop lights up as its section crosses the viewport, and the
 * rail fills with scroll progress — the request travelling.
 */
export function TraceRail({ hops }: { hops: Hop[] }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = hops
      .map((hop) => document.getElementById(hop.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = sections.findIndex((s) => s === entry.target);
            if (index !== -1) setActive(index);
          }
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((section) => observer.observe(section));

    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [hops]);

  return (
    <nav
      aria-label="Page sections"
      className="fixed top-1/2 left-6 z-40 hidden -translate-y-1/2 lg:block"
    >
      <div className="relative pl-4">
        <div className="absolute top-1 bottom-1 left-0 w-px bg-hairline" />
        <div
          className="absolute top-1 left-0 w-px bg-accent transition-[height] duration-200"
          style={{ height: `${Math.min(progress * 100, 100)}%` }}
        />
        <ol className="space-y-5 font-mono text-[11px] tracking-wider">
          {hops.map((hop, i) => (
            <li key={hop.id}>
              <a
                href={`#${hop.id}`}
                className={`block transition-colors ${
                  i === active
                    ? "text-accent glow"
                    : i < active
                      ? "text-ash"
                      : "text-ash/50 hover:text-ash"
                }`}
              >
                <span className="block uppercase">{hop.label}</span>
                <span className="block text-[10px] opacity-70">
                  {hop.note}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
