import type { BlogPost, Paginated, Profile, Project } from "./types";

/**
 * Server-side client for the Folium public API. The API key never
 * reaches the browser — pages fetch here, and the contact form goes
 * through /api/contact.
 */
const API = process.env.FOLIUM_API_URL ?? "http://localhost:3000";
const KEY = process.env.FOLIUM_API_KEY ?? "";

async function fetchPublic<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}/api/v1/public${path}`, {
      headers: { "x-api-key": KEY },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const getProfile = () => fetchPublic<Profile>("/profile");

export const getProjects = (query = "?limit=50&sort=order") =>
  fetchPublic<Paginated<Project>>(`/projects${query}`);

export const getPosts = (query = "?limit=20&sort=-publishedAt") =>
  fetchPublic<Paginated<BlogPost>>(`/posts${query}`);

export const getPost = (slug: string) =>
  fetchPublic<BlogPost>(`/posts/${encodeURIComponent(slug)}`);

/* ---- Marketplace (anonymous public catalog) ---- */

export interface MarketplaceListing {
  _id: string;
  designId: string;
  sellerId: string;
  title: string;
  category?: string;
  tags?: string[];
  price: number;
  license?: string;
  takeRate?: number;
  status: string;
  stats: { views: number; purchases: number };
  featured?: boolean;
  rating?: { value: number; count: number } | null;
  previewUrl?: string;
  createdAt: string;
}

export interface MarketplaceCatalog {
  data: MarketplaceListing[];
  meta: { total: number; page: number; limit: number };
}

const EMPTY_CATALOG: MarketplaceCatalog = {
  data: [],
  meta: { total: 0, page: 1, limit: 50 },
};

/** Public catalog — anonymous, no API key. */
export async function getMarketplaceListings(): Promise<MarketplaceCatalog> {
  try {
    const res = await fetch(`${API}/api/v1/marketplace/listings?limit=50`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return EMPTY_CATALOG;
    return ((await res.json()) as MarketplaceCatalog) ?? EMPTY_CATALOG;
  } catch {
    return EMPTY_CATALOG;
  }
}

export async function getMarketplaceListing(
  id: string,
): Promise<MarketplaceListing | null> {
  try {
    const res = await fetch(`${API}/api/v1/marketplace/listings/${id}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as MarketplaceListing;
  } catch {
    return null;
  }
}

/** Minimal fallback so the site stays presentable when the API is unreachable. */
export const fallbackProfile: Profile = {
  displayName: "Onyedikachi Onu",
  headline: "Software Engineer · DevOps · Cloud & Infrastructure",
  bio: "Backend systems, cloud infrastructure and automation.",
  location: "Enugu, Nigeria",
  skills: ["TypeScript", "NestJS", "AWS", "Kubernetes", "Terraform"],
  socials: {
    github: "https://github.com/St-Pardon",
    linkedin: "https://www.linkedin.com/in/onyedikachi-onu-374a8512a/",
    twitter: "https://twitter.com/st_Pardon",
  },
  experience: [],
  education: [],
  certifications: [],
  availableForHire: true,
};
