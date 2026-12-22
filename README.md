# Afroz Sheikh — Portfolio v3

A scroll-driven WebGL portfolio. A single field of ~18,000 GPU particles spells **AFROZ**, then morphs as you scroll — into a planet, a `</>` glyph, a galaxy, a DNA helix and finally a portal around the contact CTA. Push the particles with your cursor (or finger), click/tap for a shockwave.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS with custom tokens (ember `#FF5B23`, ultraviolet `#8C6CFF`, mint `#3DF5C8` on `#07060B`)
- **WebGL:** raw `three` with a custom vertex/fragment shader — all six formations are morphed on the GPU in one draw call
- **Motion:** `gsap` + ScrollTrigger, `lenis` smooth scroll
- **Fonts:** `Archivo` (variable width + weight), `Instrument Serif` (italic accents), `JetBrains Mono` via `next/font/google`

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

```bash
npm run typecheck
npm run build
npm run start
```

## Editing Content

All copy lives in [`src/data/content.ts`](src/data/content.ts): profile, manifesto (wrap words in `*stars*` to accent them), the stack layers, featured projects (each with a generative `visual`), the archive list and the timeline. Blank optional fields are hidden in the UI.

Live numbers — public repos, the GitHub contribution heatmap and LeetCode counts — are fetched server-side in [`src/lib/stats.ts`](src/lib/stats.ts) and revalidated daily. If an API is unreachable the page falls back to the last known values.

## Sections

1. **Preloader** — boot counter while shaders compile; the curtain lifts and the particles assemble into the name. Shortened on repeat visits.
2. **Hero** — particle name, rotating "currently into", live IST clock, magnetic CTAs.
3. **Tapes** — crossing marquee bands that speed up and reverse with scroll velocity.
4. **About** — scroll-scrubbed manifesto, count-up live stats with spotlight hover, real GitHub heatmap.
5. **Stack — "Follow one request"** — a packet travels through Client → API → Logic → Data → AI → Cloud; each node lights up and a network console logs the hop. Ends in `200 OK`.
6. **Work** — pinned horizontal gallery with 3D tilt and parallax on desktop; sticky stacking cards on mobile. Every card has bespoke animated SVG artwork. Click for a full-screen case study (circular reveal from the click point, Esc to close, next-project flow).
7. **Archive** — expandable rows with a cursor-following preview card on desktop.
8. **Journey** — experience, education and achievements as a `git log --graph`, with a scroll-drawn graph line.
9. **Contact** — variable-font headline that swells around the cursor (auto-waves on touch), magnetic email CTA, copy-to-clipboard, socials, giant gradient sign-off.

Also: `/quick-view` (print-friendly summary), custom 404, fullscreen menu, scroll progress bar, custom cursor on fine pointers.

**Accessibility & resilience:** `prefers-reduced-motion` skips WebGL, the loader and smooth scroll, and makes entrance animations resolve instantly. If WebGL is unavailable or the context is lost, a static gradient name is shown. Particle count and pixel ratio drop on phones and low-core devices.

**SEO:** metadata, Open Graph/Twitter cards, Schema.org JSON-LD, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest`, `/opengraph-image`.

## Deploying on Vercel

1. Push your changes to GitHub (`main` branch).
2. In Vercel, import or open the connected repository (`Afroz_Portfolio`).
3. Framework preset is auto-detected as **Next.js**.
4. Add the environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables** (`MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `IP_HASH_SALT`).
5. Deploy — Vercel automatically serves `/`, `/quick-view`, `/admin`, `/api/*`, custom 404, `/icon.svg`, `/apple-icon`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, and `/opengraph-image`.

## Visitor Analytics & `/admin` Dashboard

- **Database schema:** [`src/models/Visit.ts`](src/models/Visit.ts) stores `visitorHash`, `ipMasked`, `country`, `countryCode`, `city`, `region`, `deviceType`, `browser`, `os`, `path`, `referrer`, `screen`, `userAgent`, and timestamps.
- **API routes:**
  - `POST /api/analytics/track` — tracks non-bot visits (skips `/admin` and `/api`) and sets a 24-hour `HttpOnly` cookie (`ev_portfolio_visited`, `maxAge: 86400`) so repeat visits from the same browser within 24 hours are not double-counted.
  - `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session` — backend-only credential check with HMAC-signed `HttpOnly` cookie.
  - `GET /api/admin/analytics` & `DELETE /api/admin/analytics?id=...` — protected dashboard metrics, filters, pagination, and row deletion.
- **MongoDB Atlas setup:** Copy your cluster host from **Atlas → Database → Connect → Drivers** and replace `<YOUR_CLUSTER_HOST>` inside `.env`, and allow Vercel/your IP under **Network Access** (e.g. `0.0.0.0/0` for serverless Vercel deployments).
- **SEO isolation:** `/admin` sets `noindex, nofollow` and is excluded in `src/app/robots.ts`.
