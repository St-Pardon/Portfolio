import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Server-side auth for the marketplace dashboard routes. The token lives in
 * the HttpOnly `folium_token` cookie (set by /api/auth/login), so every
 * server-side fetch just forwards it.
 */

export interface SessionUser {
  _id: string;
  firstname: string;
  lastname: string;
  email: string;
  username: string;
  role: string;
  createdAt: string;
}

const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";

/** Returns the logged-in user, or null. Verifies against the backend. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get("folium_token")?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${API}/api/v1/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as SessionUser;
  } catch {
    return null;
  }
}

/** Server-side fetch with the session cookie attached. Null on failure. */
export async function fetchWithSession<T>(path: string): Promise<T | null> {
  const jar = await cookies();
  const token = jar.get("folium_token")?.value;
  if (!token) return null;
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** Dashboard guard — redirects to /login when unauthenticated. */
export async function requireSession(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/dashboard/marketplace");
  return user;
}
