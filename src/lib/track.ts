export type TrackEventType =
  | "portfolio_view"
  | "project_click"
  | "resume_click";

export interface TrackData {
  slug?: string;
  path?: string;
  referrer?: string;
}

/**
 * Fire-and-forget analytics beacon to our own /api/track proxy
 * (which holds the API key server-side). Never throws and never
 * blocks navigation: prefers navigator.sendBeacon so clicks that
 * leave the page still get delivered.
 */
export function track(type: TrackEventType, data: TrackData = {}) {
  try {
    const payload = JSON.stringify({ type, ...data });
    if (
      typeof navigator.sendBeacon === "function" &&
      navigator.sendBeacon(
        "/api/track",
        new Blob([payload], { type: "application/json" }),
      )
    ) {
      return;
    }
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      /* analytics must never break the page */
    });
  } catch {
    /* ignore — analytics is best-effort */
  }
}
