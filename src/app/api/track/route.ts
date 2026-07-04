import { NextResponse } from "next/server";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";
const KEY = process.env.FOLIUM_API_KEY ?? "";

const TYPES = new Set(["portfolio_view", "project_click", "resume_click"]);
const OPTIONAL_FIELDS = ["slug", "path", "referrer"] as const;

/**
 * Proxies analytics beacons to Folium so the API key stays on the
 * server. Fire-and-forget: invalid payloads get a 400, everything
 * else is accepted with a 202 regardless of what upstream says —
 * analytics must never surface an error to the page.
 */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  if (typeof input.type !== "string" || !TYPES.has(input.type)) {
    return NextResponse.json({ message: "Unknown event type" }, { status: 400 });
  }

  const event: Record<string, string> = { type: input.type };
  for (const key of Object.keys(input)) {
    if (key === "type") continue;
    const allowed = (OPTIONAL_FIELDS as readonly string[]).includes(key);
    const value = input[key];
    if (!allowed || typeof value !== "string" || value.length > 500) {
      return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
    }
    if (value) event[key] = value;
  }

  await fetch(`${API}/api/v1/public/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": KEY,
    },
    body: JSON.stringify(event),
  }).catch(() => null);

  return new NextResponse(null, { status: 202 });
}
