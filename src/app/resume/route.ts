import { NextResponse } from "next/server";
import { getProfile } from "@/lib/folium";

export const revalidate = 300;

/**
 * Serves the résumé as a same-origin download. The profile's resumeUrl is
 * fetched server-side and streamed back with an attachment disposition, so
 * visitors get a file instead of being bounced to wherever it's hosted.
 * Non-document URLs (a GitHub profile, a Notion page…) still redirect.
 */
export async function GET() {
  const profile = await getProfile();
  const url = profile?.resumeUrl;
  if (!url) {
    return NextResponse.json({ error: "No résumé published" }, { status: 404 });
  }

  try {
    const upstream = await fetch(url, { next: { revalidate: 300 } });
    const type = upstream.headers.get("content-type") ?? "";

    // an HTML "résumé" is a page, not a file — send the visitor there
    if (!upstream.ok || type.includes("text/html")) {
      return NextResponse.redirect(url);
    }

    const name = (profile.displayName ?? "resume").replace(/\s+/g, "-");
    const ext = type.includes("pdf")
      ? "pdf"
      : (url.split("?")[0].split(".").pop() ?? "pdf");

    return new NextResponse(upstream.body, {
      headers: {
        "Content-Type": type || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${name}-Resume.${ext}"`,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return NextResponse.redirect(url);
  }
}
