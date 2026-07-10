import { NextResponse } from "next/server";
import { getProfile } from "@/lib/folium";
import { generateResumePdf } from "@/lib/resume-pdf";

export const revalidate = 300;

/**
 * Serves the résumé as a same-origin download.
 *
 * If resumeUrl points at a real document it is streamed through with an
 * attachment disposition. When it's missing — or is a web page rather than
 * a file (a GitHub profile, say) — the résumé is typeset on the fly from
 * the live Folium profile, so the button always downloads something current.
 */
export async function GET() {
  const profile = await getProfile();
  if (!profile) {
    return NextResponse.json({ error: "No profile published" }, { status: 404 });
  }

  const name = (profile.displayName ?? "resume").replace(/\s+/g, "-");
  const url = profile.resumeUrl;

  if (url) {
    try {
      const upstream = await fetch(url, { next: { revalidate: 300 } });
      const type = upstream.headers.get("content-type") ?? "";
      if (upstream.ok && !type.includes("text/html")) {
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
      }
    } catch {
      // fall through to the generated résumé
    }
  }

  const pdf = await generateResumePdf(profile);
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name}-Resume.pdf"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
