import { NextResponse } from "next/server";

/** POST /api/auth/signout — clears the session cookie. */
export async function POST() {
  const out = NextResponse.json({ success: true });
  out.cookies.set("folium_token", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return out;
}
