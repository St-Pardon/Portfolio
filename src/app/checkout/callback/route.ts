import { NextRequest, NextResponse } from "next/server";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";
const PURCHASES = "/dashboard/marketplace/purchases";

/**
 * GET /checkout/callback?reference=…  (Paystack's callback_url)
 * The buyer lands here after paying. Ask the backend to confirm the charge —
 * it re-verifies with Paystack, so this redirect proves nothing on its own —
 * then send them to their purchases. The webhook settles the order too, so a
 * failed verify here is not fatal.
 */
export async function GET(req: NextRequest) {
  const reference =
    req.nextUrl.searchParams.get("reference") ??
    req.nextUrl.searchParams.get("trxref") ??
    "";
  const token = req.cookies.get("folium_token")?.value;

  if (!token) {
    const back = `/checkout/callback?reference=${encodeURIComponent(reference)}`;
    return NextResponse.redirect(
      new URL(`/login?redirect=${encodeURIComponent(back)}`, req.url),
    );
  }

  let status = "pending";
  if (reference) {
    const res = await fetch(
      `${API}/api/v1/marketplace/checkout/verify?reference=${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    ).catch(() => null);
    if (res?.ok) {
      const order = (await res.json().catch(() => ({}))) as { status?: string };
      status = order.status ?? status;
    }
  }

  return NextResponse.redirect(
    new URL(`${PURCHASES}?checkout=${encodeURIComponent(status)}`, req.url),
  );
}
