import { NextRequest, NextResponse } from "next/server";
import { rejectCrossOrigin } from "@/lib/same-origin";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";

/**
 * POST /api/marketplace/submissions
 * Cookie-forwarding proxy for the (JWT-gated) submission endpoint.
 */
export async function POST(req: NextRequest) {
  const refused = rejectCrossOrigin(req);
  if (refused) return refused;

  const token = req.cookies.get("folium_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  }

  const res = await fetch(`${API}/api/v1/marketplace/submissions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const json = await res.json().catch(() => ({}));
  return NextResponse.json(json, { status: res.status });
}
