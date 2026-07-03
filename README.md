# st—pardon — portfolio frontend

A Next.js 15 scrollytelling portfolio. The homepage tells the story of a
single HTTP request travelling through the stack — "follow the request" —
in seven sections: **boot → dns → auth → svc → db → logs → 200**, rendered
in an amber-phosphor terminal theme.

All content (profile, projects, posts) is fetched server-side from the
[Folium](../backend) headless CMS public API. The API key never reaches the
browser: pages call the API from server components, and the contact form
posts through `/api/contact`, a route handler that proxies to Folium.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in FOLIUM_API_KEY
npm run dev -- --port 3002
```

`FOLIUM_API_KEY` is a read-only key (`flm_...`) minted in the Folium
dashboard under API Keys.

## Requirements

- The Folium backend must be running on `http://localhost:3000`
  (`FOLIUM_API_URL`, no trailing slash).
- Content is created and edited in the Folium admin dashboard; this app
  only reads the public API and falls back to a built-in profile when the
  API is unreachable.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4
