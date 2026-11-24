import { NextRequest, NextResponse } from "next/server";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";

/**
 * GET /api/marketplace/purchases/:id/download
 * Cookie-forwarding proxy that streams the purchased bundle ZIP through.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = req.cookies.get("folium_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  }
  const { id } = await params;

  const res = await fetch(
    `${API}/api/v1/marketplace/purchases/${encodeURIComponent(id)}/download`,
    { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
  );
  if (!res.ok || !res.body) {
    const json = await res.json().catch(() => ({ message: "Download failed" }));
    return NextResponse.json(json, { status: res.status });
  }

  return new NextResponse(res.body, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition":
        res.headers.get("content-disposition") ?? 'attachment; filename="design.zip"',
      "Cache-Control": "no-store",
    },
  });
}
