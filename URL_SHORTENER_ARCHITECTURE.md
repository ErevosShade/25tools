# URL Shortener Architecture & Performance Guide

## 1. What We Fixed
1. **Production 500 Error:** Added `DATABASE_URL` / `DATABASE_URL_POOLED` in Cloudflare Workers **Variables and Secrets** (without surrounding quotes) and switched `generateBase62Code` in `app/api/shorten/route.ts` to standard Web Crypto (`crypto.getRandomValues`) for Cloudflare Workers compatibility.
2. **Abuse & Storage Protection:**
   - Added IP rate limiting (`rate_limits` table, **20 links/hour per IP**).
   - Added an optional **Link Expiration** selector defaulting to **Lifetime (Never expires)**, with `24h`, `7d`, `30d`, and `90d` presets.
3. **Cold-Start Optimization (Neon):**
   - Removed runtime `ensureShortUrlsTable()` DDL queries from `lib/db.ts`, `app/api/shorten/route.ts`, and `app/s/[code]/route.ts` (tables already exist).
   - Added a lightweight `GET /api/shorten` (`SELECT 1`) warm-up ping when `/tools/url-shortener` loads so Neon wakes up while the user is pasting their URL.

---

## 2. Read-Heavy Performance & Storage Comparison

| Option | Read Latency (`GET /s/[code]`) | Write Latency (`POST /api/shorten`) | Free Tier Limits | Cold Start |
| --- | --- | --- | --- | --- |
| **Neon Postgres (Current)** | ~150–300ms (warm) | ~150–400ms (warm) | 0.5 GB, 100 CU-hrs/mo, unlimited reads | ~1–1.9s after 5m idle |
| **Cloudflare D1 (Edge SQLite)** | **~10–30ms** | **~20–60ms** | **5M reads/day**, 100K writes/day, 5 GB | **None (0ms)** |
| **Cloudflare KV** | **<20ms** | ~30–60ms | 100K reads/day, 1K writes/day, 1 GB | **None (0ms)** |
| **Upstash Redis** | ~30–50ms | ~30–50ms | 500K commands/mo (reads+writes), 256 MB | **None (0ms)** |

---

## 3. Upgrading to Cloudflare D1 (When Ready)
`25tools` currently deploys without a `wrangler.jsonc` / `wrangler.toml` binding. To switch to **Cloudflare D1** for ~10–30ms reads and ~20–60ms writes:

1. **Create the D1 database:**
   ```bash
   npx wrangler d1 create 25tools-db
   ```
2. **Create tables in D1:**
   ```bash
   npx wrangler d1 execute 25tools-db --remote --command "
   CREATE TABLE IF NOT EXISTS short_urls (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     code TEXT UNIQUE NOT NULL,
     original_url TEXT NOT NULL,
     clicks INTEGER NOT NULL DEFAULT 0,
     created_at TEXT NOT NULL DEFAULT (datetime('now')),
     expires_at TEXT
   );
   CREATE INDEX IF NOT EXISTS idx_short_urls_code ON short_urls (code);
   CREATE TABLE IF NOT EXISTS rate_limits (
     ip TEXT PRIMARY KEY,
     count INTEGER NOT NULL DEFAULT 1,
     reset_at TEXT NOT NULL
   );"
   ```
3. **Bind `DB` in `wrangler.jsonc`** and use `getCloudflareContext().env.DB` (via `@opennextjs/cloudflare`) in `lib/db.ts`.
4. **Export/Backup anytime:**
   ```bash
   npx wrangler d1 export 25tools-db --remote --output=backup.sql
   ```
