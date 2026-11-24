import { NextRequest, NextResponse } from "next/server";

/**
 * CSRF guard for cookie-authenticated mutations. `SameSite=Lax` stops
 * cross-site POSTs but not *same-site* ones, and platform-hosted designs run
 * creator JavaScript on sibling subdomains. So a state-changing route only
 * proceeds when the browser says the request came from this exact origin.
 *
 * Returns a 403 response to send back, or null when the request may proceed.
 */
export function rejectCrossOrigin(req: NextRequest): NextResponse | null {
  // Modern browsers send this on every request; only "same-origin" is ours.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return forbidden();

  const origin = req.headers.get("origin");
  if (!origin) {
    // No Origin and no Fetch Metadata: not a browser form/fetch we can vouch for.
    return site === "same-origin" ? null : forbidden();
  }

  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return forbidden();
  }
  return originHost === host ? null : forbidden();
}

const forbidden = () =>
  NextResponse.json({ message: "Cross-origin request refused" }, { status: 403 });
