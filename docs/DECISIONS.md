# Architectural & SEO Decisions

## 2026-12-31 — Graph & Chart Generator

Draft restoration finishes before autosave starts so a delayed first paint cannot replace an existing project with the sample. Table cells preserve spaces during edits and trim them for plotting. Trimming on every keystroke prevented typing multiword labels. Imported projects restrict fonts, markers, canvas dimensions, precision and bin counts to supported values because passing arbitrary settings to the renderer can break previews and downloads.

The static graph page loads modular ECharts on demand in the browser. It renders one fixed-size SVG for preview and vector download. Canvas handles scaled PNG and JPEG output, and the existing jsPDF dependency loads only for PDF. A canvas-only renderer would need separate vector support. A server renderer would require uploading users' data and running extra infrastructure.

Direct input and the table share a single project with raw strings so incomplete edits survive validation. Papa Parse handles quoting in spreadsheet and CSV data where splitting on commas would corrupt labels. JSON preserves styling for later editing. One local draft and a bounded undo history avoid accounts and remote storage. The editor limits charts to 500 points per series, 12 series and 32 million raster pixels to bound browser memory. Automatic bar widths use a percentage gap. A fixed width derives the remaining gap from the plot size to prevent contradictory settings.

## 2026-12-30 — Client-Side PSD to JPG/PNG Converter with Layer Preview & Export (`ag-psd` + Web Worker)

### 1. What Decision Was Taken
Added a 100% browser-based **PSD to JPG & PNG Converter** (`/tools/psd-converter`) using `ag-psd` with `useImageData: true` inside a dedicated Web Worker (`workers/psd.worker.ts`, `lib/psdOps.ts`, `lib/psdWorkerClient.ts`, `lib/psdCanvas.ts`):
1. **Pure `ImageData` Decoding in Web Worker**: Configures `ag-psd` via `initializeCanvas` so RLE/ZIP decompression and color-mode conversion (RGB, CMYK, Grayscale, 16-bit, 32-bit float) run off the main thread and transfer raw RGBA buffers back with zero-copy `Transferable` `ArrayBuffer`s. Sending the `File` handle directly to `workers/psd.worker.ts` avoids main-thread `arrayBuffer()` + `slice(0)` RAM duplication.
2. **Automatic Device- & Size-Aware Heavy Mode with On-Demand Layer Decoding**: Automatically selects **Standard Mode** or **Heavy Mode** based on device capability and file size, surfaced via a read-only status badge (`Standard Mode`, `Heavy Mode · Low-RAM / Mobile` above `40 MB` on mobile/touch or `deviceMemory <= 4`, and `Heavy Mode · Large File` above `200 MB` on desktop). Heavy Mode passes `useRawData: true`, `skipLinkedFilesData: true`, and `imageResourcesWhitelist: []` to `readPsd`, decodes only the flattened composite via `getCompositeImageData`, and decodes individual layers one at a time on demand via `getLayerImageData` (`decodePsdLayerInWorker`) when the user previews or downloads a specific layer.
3. **Mobile-Safe Canvas Downscaling & Chunked Thumbnails**: Uses `createImageBitmap(..., { resizeWidth, resizeHeight })` in `lib/psdCanvas.ts` to scale oversized previews and `Max 2048px` / `Max 1280px` exports without allocating full-resolution GPU `<canvas>` surfaces first, and generates Standard Mode thumbnails in small batches of 3.
4. **Composite & Custom Layer Stack Rendering**: Uses the PSD's embedded composite when present, falls back automatically to painter's-order layer compositing when a PSD lacks an embedded composite, and lets users toggle individual layer visibility to customize the flattened export.
5. **Individual Layer Preview & Export**: Displays the full layer hierarchy (top-most first) with thumbnails, an interactive inspector preview, search filtering, batch download, and a choice between **Trimmed** (layer bounds) or **Full Canvas** (document-aligned) export in PNG, JPG, or WebP.

### 2. Why It Was Taken
- **Zero-Backend & Privacy**: Browsers cannot natively decode `.psd`/`.psb` files via `<img>`/`<canvas>`. Parsing locally in a Web Worker preserves GriffinKit's static-export (`output: "export"`), zero-server-upload architecture and avoids server bandwidth/compute costs for large Photoshop files.
- **UI Responsiveness**: Offloading PSD channel decompression to `workers/psd.worker.ts` prevents main-thread freezes on multi-layer, multi-megabyte `.psd` documents, matching the existing `workers/pdf.worker.ts` pattern.
- **Color Mode Coverage**: `ag-psd` handles RGB, CMYK, Grayscale, Indexed, Lab, and 16/32-bit PSDs out of the box with a small dependency footprint (`pako` + `base64-js`, MIT license).

### 3. Alternatives Rejected & Why
- **Server-Side Conversion (ImageMagick / `sharp` API route)**: Rejected because GriffinKit builds as a static export (`output: "export"`) with no file-processing backend, and uploading large PSDs would add server cost and violate client-side privacy.
- **`@webtoon/psd`**: Rejected because it has narrower support for older/non-8-bit/CMYK PSD variants and lacks active maintenance compared to `ag-psd`.
- **Main-Thread-Only PSD Parsing**: Rejected because decoding large multi-layer PSDs synchronously blocks UI interactions and animations.

## 2026-12-28 — Singleflight Request Coalescing on URL Shortener Cache Misses

### 1. What Decision Was Taken
Added an in-isolate `singleflight()` helper in `worker/index.ts` (`inFlightRedirects` and `inFlightBotPreviews` `Map`s) to coalesce concurrent cache-miss lookups on `/s/[code]`:
1. Concurrent redirect misses for the same short code share a D1 read and a cache write. Each successful redirect schedules its own click update via `ctx.waitUntil()`.
2. Concurrent crawler misses for the same short code and short URL also share the Open Graph fetch.
3. The shared result can serve requests as soon as the lookup or preview generation finishes. The map retains that result until the background cache write succeeds or fails. Each request checks the link expiry before using a shared result.

### 2. Why It Was Taken
- Keeping the result available through the cache write prevents another miss in the same isolate from repeating the D1 read or Open Graph fetch while that write is pending. Cleaning up after a failed write lets the next miss retry.
- Sharing plain data lets each request construct its own response and track each redirect independently. The maps live in Worker memory, so different isolates may each perform their own lookup.

### 3. Alternatives Rejected & Why
- Clearing the map when the lookup finishes leaves a window before the cache write completes. Waiting for the cache write before responding closes that window but adds write latency to the first redirect or preview.
- Durable Objects could coordinate across isolates. That adds a service dependency and a network hop for a workload that currently needs only per-isolate coalescing.
- Sharing the click update would undercount simultaneous redirects.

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
