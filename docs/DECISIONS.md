# Architectural & SEO Decisions

## 2026-12-26 — Metadata, Canonical, Structured Data & Static OG Image Overhaul

### 1. What Decision Was Taken
1. **Fixed double-branded and truncated `<title>` / `<meta name="description">` generation** in `lib/generateToolMetadata.ts`, `app/layout.tsx`, category pages (`developer`, `pdf`, `image`, `text`), and static pages (`tools`, `about`, `privacy`, `terms`):
   - `formatSeoTitle()` now strips trailing `| GriffinKit` / `— GriffinKit` before applying a 47-character core limit, so Next.js's root `title.template` (`"%s | GriffinKit"`) produces a single-branded `<= 60` character `<title>` without mid-word `G... | GriffinKit` truncation.
   - `formatSeoDescription()` strips redundant `— GriffinKit` suffixes and avoids duplicating "free" / "no sign-up" / "browser" phrases, keeping descriptions cleanly within 140–160 characters.
2. **Replaced non-existent `/api/og?tool=...` with static `public/og-image.png` (1200×630)**:
   - Generated a static 1200×630 PNG at `public/og-image.png` using `sharp` and pointed all `openGraph.images` and `twitter.images` to `/og-image.png`.
3. **Closed metadata & sitemap gaps for 5 tool routes**:
   - Added `coin-flip`, `dice-roller`, `list-randomizer`, and `random-number-generator` to `lib/tools.ts` (so they appear in `app/sitemap.ts`, search, and JSON-LD).
   - Added `layout.tsx` with `generateToolMetadata(slug)` to all 5 routes that were missing it (`coin-flip`, `dice-roller`, `list-randomizer`, `random-number-generator`, `url-shortener`), fixing their missing canonicals and homepage title inheritance.
4. **Emitted `SoftwareApplication` and `FAQPage` JSON-LD in `ToolPageWrapper.tsx`**:
   - Rendered the already-computed `softwareSchema` and `faqSchema` `<script type="application/ld+json">` tags alongside `breadcrumbSchema`, and mapped all 7 `ToolCategory` values in `CATEGORY_ROUTES`.
5. **Aligned high-impression GSC query metadata**:
   - Updated titles, descriptions, and keywords in `lib/tools.ts` for `word-frequency-counter`, `speed-converter`, `chmod-calculator`, `aspect-ratio-calculator`, `timestamp-converter`, and `slug-generator` based on Google Search Console query data.

### 2. Why It Was Taken
- **Performance & Cost**: The app uses `output: "export"` hosted on Cloudflare Workers + static assets. A static `public/og-image.png` (32.9 KB) is served directly from the edge with zero compute cost and 0ms cold start, whereas `/api/og?tool=...` was returning 404s on static export.
- **Simplicity & Scale**: Normalizing titles/descriptions inside `formatSeoTitle` / `formatSeoDescription` fixes all 109 tool pages from a single code path without per-page boilerplate, while keeping static HTML generation fast.
- **SEO**: Eliminating double-branded `<title>` tags, truncated meta descriptions, missing canonicals on 5 tool pages, and 404 OG images directly addresses low CTR and poor SERP ranking signals.

### 3. Alternatives Rejected & Why
- **Dynamic Edge OG Image Worker (`/api/og` via `@vercel/og`)**: Rejected because `output: "export"` does not support Next.js Route Handlers, and adding Satori/resvg WASM to the Cloudflare Worker would increase bundle size, latency, and complexity for minimal ranking benefit over a crisp, valid 1200×630 static OG image.
- **Rewriting all 109 `metaTitle`/`metaDescription` entries by hand**: Rejected in favor of fixing `formatSeoTitle`/`formatSeoDescription` centrally (plus targeted edits for top GSC-impression tools), which is simpler, less error-prone, and enforces the 60-char title / 160-char description invariants for future tools.
