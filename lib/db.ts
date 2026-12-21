export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<{
    success: boolean;
    results?: T[];
    meta?: unknown;
  }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export function getD1(): D1Database {
  const cfContext = (
    globalThis as Record<symbol, { env?: { griffinkit_db?: D1Database } } | undefined>
  )[Symbol.for("__cloudflare-context__")];
  const db = cfContext?.env?.griffinkit_db;
  if (!db) {
    throw new Error("Cloudflare D1 binding 'griffinkit_db' is not available.");
  }
  return db;
}

export async function checkRateLimit(
  ip: string,
  limit = 20,
  windowMinutes = 60
): Promise<boolean> {
  const db = getD1();
  const nowIso = new Date().toISOString();
  const resetIso = new Date(Date.now() + windowMinutes * 60 * 1000).toISOString();

  const row = await db
    .prepare(
      `INSERT INTO rate_limits (ip, count, reset_at)
       VALUES (?, 1, ?)
       ON CONFLICT (ip) DO UPDATE SET
         count = CASE
           WHEN rate_limits.reset_at <= ? THEN 1
           ELSE rate_limits.count + 1
         END,
         reset_at = CASE
           WHEN rate_limits.reset_at <= ? THEN ?
           ELSE rate_limits.reset_at
         END
       RETURNING count`
    )
    .bind(ip, resetIso, nowIso, nowIso, resetIso)
    .first<{ count: number }>();

  return Number(row?.count ?? 1) <= limit;
}
