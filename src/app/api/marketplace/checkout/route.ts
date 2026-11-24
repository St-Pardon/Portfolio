import { NextRequest, NextResponse } from "next/server";
import { rejectCrossOrigin } from "@/lib/same-origin";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";

/**
 * POST /api/marketplace/checkout
 * Cookie-forwarding proxy for the (JWT-gated) checkout endpoint. On success
 * the backend returns { order, key, payment, hostedSiteId } — `key` is the
 * full read-only key, revealed exactly once.
 */
export async function POST(req: NextRequest) {
  const refused = rejectCrossOrigin(req);
  if (refused) return refused;

  const token = req.cookies.get("folium_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  }

  let body: { listingId?: string; fulfillment?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  }

  const res = await fetch(`${API}/api/v1/marketplace/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      listingId: body.listingId ?? "",
      fulfillment: body.fulfillment ?? "hosted",
    }),
    cache: "no-store",
  });

  const json = await res.json().catch(() => ({}));
  return NextResponse.json(json, { status: res.status });
}
