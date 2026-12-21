import { neon } from "@neondatabase/serverless";

export function getSql() {
  const connectionString = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(connectionString);
}

export async function checkRateLimit(
  ip: string,
  limit = 20,
  windowMinutes = 60
): Promise<boolean> {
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
