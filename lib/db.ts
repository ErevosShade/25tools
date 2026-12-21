import { neon } from "@neondatabase/serverless";

export function getSql() {
  const raw = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  const connectionString = raw?.trim().replace(/^["']|["']$/g, "");
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(connectionString);
}

let tableInitialized = false;

export async function ensureShortUrlsTable() {
  if (tableInitialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS short_urls (
      id SERIAL PRIMARY KEY,
      code VARCHAR(64) UNIQUE NOT NULL,
      original_url TEXT NOT NULL,
      clicks INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ
    );
  `;
  await sql`
    ALTER TABLE short_urls
    ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_short_urls_code ON short_urls (code);
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS rate_limits (
      ip VARCHAR(64) PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 1,
      reset_at TIMESTAMPTZ NOT NULL
    );
  `;
  tableInitialized = true;
}

export async function checkRateLimit(
  ip: string,
  limit = 20,
  windowMinutes = 60
): Promise<boolean> {
  await ensureShortUrlsTable();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO rate_limits (ip, count, reset_at)
    VALUES (${ip}, 1, NOW() + (${windowMinutes} || ' minutes')::INTERVAL)
    ON CONFLICT (ip) DO UPDATE SET
      count = CASE
        WHEN rate_limits.reset_at <= NOW() THEN 1
        ELSE rate_limits.count + 1
      END,
      reset_at = CASE
        WHEN rate_limits.reset_at <= NOW() THEN NOW() + (${windowMinutes} || ' minutes')::INTERVAL
        ELSE rate_limits.reset_at
      END
    RETURNING count;
  `;
  const count = Number(rows[0]?.count ?? 1);
  return count <= limit;
}
