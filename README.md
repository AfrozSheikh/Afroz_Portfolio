# Afroz Sheikh — Exploded View Portfolio

An interactive 3D portfolio built around a procedural 6-layer glowing machine core that disassembles as you scroll and reassembles at the contact section. Replaces the previous terminal and chatbot portfolio with a custom editorial design system, React Three Fiber geometry, GSAP ScrollTrigger choreography, and Lenis smooth scrolling.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS (8px scale, custom tokens)
- **3D:** `three`, `@react-three/fiber`, `@react-three/drei` (pure code geometry, no external models or HDRIs)
- **Motion:** `gsap` (ScrollTrigger) + `lenis` smooth scroll
- **Icons:** `lucide-react`
- **Fonts:** `Bebas Neue` (headings), `Inter` (body), `JetBrains Mono` (labels) via `next/font/google`
- **Audio:** Procedural Web Audio API synthesizer (OFF by default, zero audio files)

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Type Check

```bash
npm run typecheck
npm run build
npm run start
```

## Editing Content

All portfolio copy, links, skills, projects, timeline entries, and media paths live in **one single file**:

- [`src/data/content.ts`](src/data/content.ts)

Any blank optional field is **automatically hidden** in the UI — nothing is faked or invented:

| Field | Location | What happens when blank |
| --- | --- | --- |
| `profile.photoUrl` | `src/data/content.ts` | Photo frame is hidden; the open 3D iris shell occupies that space. Drop your real portrait at `public/photo.jpg` and set `photoUrl: '/photo.jpg'` to enable the wireframe-to-photo reveal. |
| `profile.resumeUrl` | `src/data/content.ts` | Resume download button is hidden on both the main site and Quick View. Add `public/resume.pdf` and set `resumeUrl: '/resume.pdf'`. |
| `projects[].problem` | `src/data/content.ts` | Problem section is hidden in the full-screen case study drawer. |
| `projects[].result` | `src/data/content.ts` | Result section is hidden in the full-screen case study drawer. |
| `projects[].githubUrl` / `liveUrl` | `src/data/content.ts` | Individual link button is hidden when empty. |
| `projects[].screenshots` | `src/data/content.ts` | Screenshot gallery is hidden when empty; add images under `public/projects/` and list `{ src, alt, caption }` entries. |

## Pages & Features

- **`/`** — Full 6-section exploded-view 3D experience:
  1. **Loader:** Procedural assembly animation with progress counter (capped under 2s, skipped on repeat visits via `sessionStorage`).
  2. **Hero:** Letter-by-letter name reveal, cursor-reactive & drag-to-spin 3D core, and scroll cue.
  3. **About:** Outer shell & iris blades open on scroll; line-by-line biography reveal; optional wireframe-to-photo reveal.
  4. **Skills:** Orbital layer filters & selectable skill chips (no percentage bars) that trace and highlight matching project modules and 3D cartridges.
  5. **Projects:** Stacked module rows synced to slide-out 3D cartridges; full-screen case studies with unique accents, keyboard arrow navigation, Escape to close, and mobile swipe support.
  6. **Experience & Education:** Scroll-drawn SVG circuit timeline with expandable nodes for experience, hackathon/open-source/DSA milestones, and education.
  7. **Contact:** Reassembled core, magnetic "Let's talk" button, one-click email copy, conditional resume download, and social links.
- **`/quick-view`** — Clean, fast, print-friendly single-page overview of projects, skills, experience/education, and contact.
- **Custom 404** — Scattered broken 3D core with a **"Repair and go home"** reassembly button.
- **Extras:**
  - Desktop right-side progress rail & precision custom cursor (auto-disabled on touch & reduced motion).
  - `Ctrl+K` / `Cmd+K` command menu for instant navigation, project opening, Quick View, copy email, and sound toggle.
  - Mobile bottom thumb dock with 44px+ touch targets.
  - **Easter egg:** Tap or click the 3D core 5 times for a particle burst and magnetic rebuild.
  - **Accessibility & resilience:** Respects `prefers-reduced-motion`, includes WebGL ErrorBoundary + context-loss static SVG fallback, lowers particle count and pixel ratio on weaker/mobile devices, and renders readable text before 3D loads.
- **SEO, AI Search & Social Preview:** Complete metadata (`alternates.canonical`, Open Graph `profile`, Twitter Card, `robots` directives), Schema.org JSON-LD `@graph` (`Person`, `WebSite`, `ProfilePage`, `ItemList` of `SoftwareSourceCode` projects, and `BreadcrumbList` on `/quick-view`), `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/manifest.webmanifest`, `/apple-icon`, `/icon.svg`, and `/opengraph-image`. Set `meta.siteUrl` and optional `meta.googleSiteVerification` inside `src/data/content.ts`.

## Design Choices Made Where Unspecified

- **Framework kept as Next.js 15:** Preserved the existing repository setup and Vercel deployment configuration while removing all legacy terminal, chatbot, Genkit, Firebase, and unused shadcn UI dependencies.
- **Real data migrated from previous repo:** All name, bio, skills, 3 projects, experience, education, achievements, email, and social links were extracted verbatim from the previous `src/lib/data.ts` so zero dummy or invented content is shown.
- **Placeholder stock photos removed:** The old `picsum.photos` and Unsplash portrait references were removed; `photoUrl` defaults to empty so no stranger's portrait is displayed.
- **Third project accent:** Added blueprint cyan (`#4DE1FF`) as the third project cartridge accent alongside the primary electric lime (`#C6FF3D`) and secondary orange (`#FF6A2B`) so every project module has a distinct color identity.
- **Procedural lighting & audio:** Used studio Three.js lights and Web Audio synthesis instead of external HDRI or MP3 downloads so the app loads fast and reliably offline or on restricted networks.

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
