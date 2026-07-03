import { NextResponse } from "next/server";

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";
const KEY = process.env.FOLIUM_API_KEY ?? "";

/** Proxies the contact form to Folium so the API key stays on the server. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  }

  const res = await fetch(`${API}/api/v1/public/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": KEY,
    },
    body: JSON.stringify({
      name: body.name,
      email: body.email,
      subject: body.subject || undefined,
      body: body.body,
    }),
  }).catch(() => null);

  if (!res) {
    return NextResponse.json(
      { message: "The contact service is unreachable right now." },
      { status: 502 },
    );
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = Array.isArray(json.message)
      ? json.message.join(", ")
      : (json.message ?? "Could not send the message.");
    return NextResponse.json({ message }, { status: res.status });
  }
  return NextResponse.json(json, { status: 201 });
}
