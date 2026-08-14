import { NextRequest, NextResponse } from "next/server";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";

/**
 * POST /api/auth/login
 * Proxies the backend login and sets the folium_token cookie server-side
 * (HttpOnly) so the token never has to live in client JS.
 */
export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid body" }, { status: 400 });
  }

  const res = await fetch(`${API}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: body.email ?? "",
      password: body.password ?? "",
    }),
    cache: "no-store",
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) {
    return NextResponse.json(
      { message: json.message ?? "Login failed" },
      { status: res.status === 401 ? 401 : res.status },
    );
  }

  const out = NextResponse.json({
    user: json.user ?? null,
    userId: json.userId ?? null,
  });
  out.cookies.set("folium_token", json.access_token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
    secure: process.env.NODE_ENV === "production",
  });
  return out;
}
