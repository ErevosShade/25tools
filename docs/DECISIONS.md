# Architectural & SEO Decisions

## 2026-12-30 — Guides on individual tool pages

### Decision

- Store instructions, a use case, five practical questions and related tool identifiers beside each tool. The shared layout adds processing and pricing answers, displays all seven answers in full and generates the FAQ schema from that same list.
- Keep the working tool above the guide. Follow the guide with an email feedback link, related tools and eight curated popular tools. Resolve links against the catalog and skip the current page and previous suggestions. Expand the active sidebar category and link to the full list.
- On PDF pages, compare browser processing with the upload and storage workflows described by [iLovePDF](https://www.ilovepdf.com/help/faq) and [Smallpdf](https://smallpdf.com/support). The comparison concerns the web services and links to the providers so readers can check changing policies. Explain limitations of each tool in its own guide.

### Rationale

- Keeping the copy with each route lets contributors check the instructions against the controls without shipping every answer in the shared search catalog. Visible answers support scanning, browser search and static export. React memoization avoids regenerating the guide and schema for every keystroke or stopwatch tick. The table stacks and control rows wrap on narrow screens.
- Explicit handling notes cover exceptions such as redirect storage, remote speech voices and linked images. Curated links work without collecting visits. The catalog provides the category and tool names.

### Alternatives considered

- A separate content service would add hosting and network requests to an otherwise static site. Maintaining separate structured data would make it easy for the visible and indexed answers to drift apart.
- Collapsed questions would hide the answers on first reading. Live popularity rankings would add tracking. Broad speed or quality claims would need comparable measurements across files, devices and providers.

## 2026-12-30 — GriffinKit homepage and tool navigation

### Decision

- Use Jellykit’s compact sidebar, Inter typography, warm neutrals and yellow emphasis as visual references. GriffinKit opens in dark mode and honors a saved light theme before the first paint. The headline reads the tool count from the catalog. An original inline SVG illustrates the file picker.
- Render the homepage as a static page with interactive controls for search, file selection, navigation and favorites. A single command dialog serves the sidebar, hero and keyboard shortcuts. The library still supports inline search. The Favorites filter uses the existing fragment navigation and saves only tool identifiers in browser storage.
- Match PDF, JPEG, PNG, WebP, CSV, JSON and TXT files locally. Pass the selection in memory to the chosen tool on client navigation. The destination consumes the selection once. Unclaimed selections expire after one minute. Multiple images route to compression and multiple PDFs to merging. Text previews accept a single file up to 1 MB to bound live parsing.

### Rationale

- The header, directory and tool controls use a common palette. The mobile drawer preserves space for the actual tool. Reusing Inter, the existing search index and native dialogs keeps the static export independent of a new service.
- A file picker gives the hero a useful action. Matching a small set of formats lets each destination reuse its existing file or text handler. File contents stay out of URLs and persistent storage.

### Alternatives considered

- Removing light mode would discard a useful existing preference. A second palette needs only CSS variables and a small toggle.
- A static mockup of a file drop would suggest an action that visitors could not complete. Uploading files to a service or persisting them in IndexedDB would add unnecessary data handling for a single navigation.
- Account-based favorites would require sign-in and backend storage. Browser storage is sufficient for this device-local list.

## 2026-12-30 — Initial GriffinKit workspace redesign

The homepage and tool navigation entry above supersedes the original hero and file picker decisions.

### Decision

- Use a warm paper palette, pastel category colors, and the existing Inter font. The shared shell provides a desktop sidebar, a compact mobile menu, and a theme switch. The homepage puts search and three working quick actions above the popular tools and category lists. The tool library and category pages share cards, and individual tools share a workspace panel.
- Use the existing catalog and one client-side Fuse index for homepage, library, and keyboard search. Use URL fragments for library categories so links and browser history work with the static export. Use native disclosure and dialog elements for the mobile navigation, FAQ, and command search.

### Rationale

- The sidebar exposes the full catalog from any tool page. The mobile menu frees screen space while keeping the same destinations. The quick actions link directly to existing tools, and their CSS panel requires no additional image or font download.
- The shared catalog supplies counts, categories, and links. Search stays in the browser and requires no backend. The existing category landing pages keep their indexable routes, and native controls provide built-in disclosure, dialog focus management, and Escape behavior.

### Alternatives considered

- A close copy of the reference dashboard would make GriffinKit harder to distinguish and introduce sections that need new features. The redesign uses the reference's color and layout principles with GriffinKit's own content and navigation.
- A universal drop zone would require routing files and sharing state across tools. Links to existing actions let each tool handle inputs through its established interface.
- Query-driven server filtering would require runtime infrastructure or client rendering behind a Suspense boundary. Fragments provide shareable category filters while letting the static library export render its complete catalog.

## 2026-12-28 — PDF Web Worker Offloading, ESLint/Vitest Hardening & GitHub CI/CD

### 1. What Decision Was Taken
1. **Extracted Pure PDF Engine & Offloaded Heavy Operations to a Dedicated Web Worker**:
   - Created `lib/pdfOps.ts` (pure `ArrayBuffer` / `Uint8Array` operations using `pdf-lib`), `workers/pdf.worker.ts` (dedicated Web Worker using Transferable `ArrayBuffer`s via `postMessage(res, transferables)`), and `lib/pdfWorkerClient.ts` (Promise-based singleton worker client with automatic main-thread fallback if `Worker` is unavailable).
   - Migrated `pdf-merger`, `pdf-splitter`, `pdf-rotator`, and `pdf-watermark` to `lib/pdfWorkerClient.ts`.
2. **Resolved All 22 ESLint Errors Across the Codebase**:
   - Fixed React 19 Compiler/hook violations (`react-hooks/set-state-in-effect`, `react-hooks/preserve-manual-memoization`, `react-hooks/purity`), replaced `any` in `app/tools/page-trim/page.tsx`, and replaced empty interfaces in `components/ui/Card.tsx` (`npm run lint` now passes with 0 errors).
3. **Added Automated Testing & GitHub Actions CI/CD (`.github/workflows/ci.yml`)**:
   - Added `vitest` (`vitest.config.ts`) with unit/integration suites covering `worker/index.ts` (edge cache hits/misses, `ctx.waitUntil` click counting, `expires_at` invalidation, 20 req/hr IP rate limiting, bot OG preview XSS escaping, malformed URIs) and `lib/pdfOps.ts`.
   - Configured `.github/workflows/ci.yml` with a `verify` CI job (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`) and a gated `deploy` CD job (`cloudflare/wrangler-action@v3`) triggered on `main` pushes when `vars.ENABLE_CF_DEPLOY == 'true'`.

### 2. Why It Was Taken
- **UI Responsiveness**: Running `pdf-lib` (`load`, `copyPages`, `save`) in a background Web Worker with zero-copy `ArrayBuffer` transfers keeps the UI main thread unblocked during multi-MB PDF processing.
- **Reliability & Regression Prevention**: Automated Vitest coverage caught a real bug in `extractMetaContent()` in `worker/index.ts` (single-quoted OG meta attributes containing double quotes were truncated). Enforcing `typecheck`, `lint`, `test`, and static `build` in CI blocks broken builds before deploying to Cloudflare.
- **Cost & Simplicity**: Reusing a single shared Worker module bundled by Next.js/Turbopack and running free GitHub Actions minutes with Cloudflare Workers CD avoids external build servers and keeps infrastructure cost at $0.

### 3. Alternatives Rejected & Why
- **Server-Side PDF Processing API**: Rejected because uploading user PDFs breaks GriffinKit's 100% client-side privacy guarantee, adds bandwidth/compute cost, and violates the zero-backend tool architecture.
- **Per-Tool Inline Blob Workers**: Rejected in favor of one typed `workers/pdf.worker.ts` + `lib/pdfOps.ts` shared across all 4 PDF tools, eliminating duplicated `pdf-lib` logic and enabling direct Node/Vitest unit testing.
- **Unconditional CD on Every Push**: Rejected because deploying without `CLOUDFLARE_API_TOKEN` configured would fail CI for forks/unconfigured repos; gating the `deploy` job behind `vars.ENABLE_CF_DEPLOY == 'true'` keeps CI green immediately while enabling one-toggle CD.

## 2026-12-28 — Edge-Cached URL Redirects (`caches.default`) & Non-Blocking Click Tracking (`ctx.waitUntil`)

### 1. What Decision Was Taken
Updated `handleRedirect()` in `worker/index.ts` (along with shared helpers `lookupActiveShortUrl`, `getCacheTtlSeconds`, `incrementClickCount`, and `runInBackground` used by both `handleRedirect` and `handleBotPreview`):
1. **Edge Cache on Redirect Hot Path (`caches.default`)**: Checks `https://redirect-cache.internal/s/${code}` in Cloudflare's `caches.default` before querying D1. On a cache miss, resolves `original_url` and `expires_at` via a read-only D1 `SELECT`, computes a bounded TTL (`min(86400s, secondsUntilExpiry)`), and stores the `307` entry in `caches.default`.
2. **Non-Blocking Click Tracking (`ctx.waitUntil`)**: Moved `UPDATE short_urls SET clicks = clicks + 1` off the critical redirect path into `ctx.waitUntil(...)`, returning the `307` response (`Cache-Control: no-store` for browsers so every click is still counted) immediately without waiting on a cross-region primary D1 write.
3. **Expiration Enforcement Across Both Redirects & Bot Previews**: Both `handleRedirect` and `handleBotPreview` cap cache TTL by `expires_at`, and `handleRedirect` validates `X-Expires-At` on cached entries before redirecting.

### 2. Why It Was Taken
- **Latency**: Eliminating the synchronous D1 write on `/s/[code]` and serving repeat hits from `caches.default` cuts redirect time on cache hits from a single-region D1 write round-trip (~30–200+ ms globally) to local PoP edge cache latency (~5–20 ms), and removes the blocking write from cache misses.
- **Cost & Free Tier Safety**: `caches.default` has $0 cost and no separate daily read/write quota (unlike Workers KV's 1,000 writes/day free cap), while reducing D1 row reads (5M/day free limit) and staying within the 100k req/day and 10 ms CPU/invocation Workers Free tier.

### 3. Alternatives Rejected & Why
- **Workers KV Write-Through Cache**: Rejected because Cloudflare Workers KV's free plan caps writes at 1,000/day (and adds an extra binding), whereas `caches.default` provides unlimited PoP cache writes for $0 and zero extra infrastructure.
- **Synchronous `UPDATE ... RETURNING` in D1**: Rejected because it forced every redirect globally to wait for a single-region primary SQLite write before issuing the `307`.
- **Browser-Side `Cache-Control: max-age` on `307`**: Rejected because browser caching would bypass the Worker on repeat visits, breaking `clicks` analytics and early expiration checks.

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
