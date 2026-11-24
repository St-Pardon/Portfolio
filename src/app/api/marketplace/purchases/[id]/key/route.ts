import { NextRequest, NextResponse } from "next/server";
import { rejectCrossOrigin } from "@/lib/same-origin";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";

/**
 * POST /api/marketplace/purchases/:id/key
 * Cookie-forwarding proxy for key reissue. The backend revokes the old
 * read-only key and returns the new one — shown to the buyer exactly once.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const refused = rejectCrossOrigin(req);
  if (refused) return refused;

  const token = req.cookies.get("folium_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  }
  const { id } = await params;

  const res = await fetch(
    `${API}/api/v1/marketplace/purchases/${encodeURIComponent(id)}/key`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );
  const json = await res.json().catch(() => ({}));
  return NextResponse.json(json, {
    status: res.status,
    headers: { "Cache-Control": "no-store" },
  });
}
