"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** Module-level so strict-mode double effects and re-renders never double-fire. */
let lastTrackedPath: string | null = null;

/**
 * Invisible beacon wiring, mounted once in the root layout:
 * - portfolio_view — once per page load (and per client-side route change)
 * - project_click / resume_click — delegated clicks on elements carrying
 *   data-track="project" (+ data-track-slug) or data-track="resume",
 *   so server components stay server components.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname === lastTrackedPath) return;
    lastTrackedPath = pathname;
    track("portfolio_view", {
      path: pathname,
      referrer: document.referrer || undefined,
    });
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const el = target.closest("[data-track]");
      if (!el) return;
      const kind = el.getAttribute("data-track");
      if (kind === "project") {
        track("project_click", {
          slug: el.getAttribute("data-track-slug") ?? undefined,
          path: window.location.pathname,
        });
      } else if (kind === "resume") {
        track("resume_click", { path: window.location.pathname });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
