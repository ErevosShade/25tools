interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
}

const BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;
const RESERVED_ALIASES = new Set(["api", "tools", "about", "privacy", "terms", "admin", "s"]);
const BOT_UA_REGEX =
  /whatsapp|facebookexternalhit|facebot|twitterbot|discordbot|linkedinbot|slackbot|telegrambot|pinterest|applebot|skypeuripreview|vkshare|redditbot|embedly|quora link preview|outbrain|flipboard|nuzzel|bitlybot/i;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function generateBase62Code(length = 7): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < length; i++) {
    code += BASE62[bytes[i] % BASE62.length];
  }
  return code;
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.message.includes("UNIQUE constraint failed") || err.message.includes("SQLITE_CONSTRAINT"))
  );
}

async function checkRateLimit(db: D1Database, ip: string, limit: number, windowMinutes: number): Promise<boolean> {
  const now = Date.now();
  const windowMs = windowMinutes * 60 * 1000;
  const row = await db
    .prepare("SELECT count, reset_at FROM rate_limits WHERE ip = ?")
    .bind(ip)
    .first<{ count: number; reset_at: number }>();

  if (!row || now > row.reset_at) {
    await db
      .prepare("INSERT OR REPLACE INTO rate_limits (ip, count, reset_at) VALUES (?, 1, ?)")
      .bind(ip, now + windowMs)
      .run();
    return true;
  }

  if (row.count >= limit) return false;

  await db.prepare("UPDATE rate_limits SET count = count + 1 WHERE ip = ?").bind(ip).run();
  return true;
}

async function handleShorten(request: Request, env: Env): Promise<Response> {
  try {
    const ip =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const allowed = await checkRateLimit(env.DB, ip, 20, 60);
    if (!allowed) {
      return json({ error: "Rate limit exceeded. You can create up to 20 short links per hour." }, 429);
    }

    const body = (await request.json()) as {
      url?: unknown;
      customAlias?: unknown;
      expiresInDays?: unknown;
    };
    const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
    const rawAlias = typeof body.customAlias === "string" ? body.customAlias.trim() : "";
    const allowedDays = new Set([1, 7, 30, 90]);
    const expiresInDays =
      typeof body.expiresInDays === "number" && allowedDays.has(body.expiresInDays) ? body.expiresInDays : null;

    if (!rawUrl) {
      return json({ error: "Please enter a URL to shorten." }, 400);
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return json({ error: "Please enter a valid URL (including https:// or http://)." }, 400);
    }

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return json({ error: "Only http:// and https:// URLs are supported." }, 400);
    }

    const requestHost = request.headers.get("host");
    if (requestHost && parsedUrl.host === requestHost && parsedUrl.pathname.startsWith("/s/")) {
      return json({ error: "Cannot shorten an already shortened link from this site." }, 400);
    }

    if (rawAlias) {
      if (!ALIAS_REGEX.test(rawAlias)) {
        return json(
          { error: "Custom alias must be 3–32 characters using letters, numbers, hyphens, or underscores." },
          400
        );
      }
      if (RESERVED_ALIASES.has(rawAlias.toLowerCase())) {
        return json({ error: "That custom alias is reserved. Please choose another." }, 400);
      }
    }

    const normalizedUrl = parsedUrl.toString();
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    if (rawAlias) {
      try {
        await env.DB.prepare("INSERT INTO short_urls (code, original_url, expires_at) VALUES (?, ?, ?)")
          .bind(rawAlias, normalizedUrl, expiresAt)
          .run();
        return json({ code: rawAlias, shortPath: `/s/${rawAlias}`, originalUrl: normalizedUrl });
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          return json({ error: "That custom alias is already taken. Try another." }, 409);
        }
        throw err;
      }
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateBase62Code(7);
      try {
        await env.DB.prepare("INSERT INTO short_urls (code, original_url, expires_at) VALUES (?, ?, ?)")
          .bind(code, normalizedUrl, expiresAt)
          .run();
        return json({ code, shortPath: `/s/${code}`, originalUrl: normalizedUrl });
      } catch (err) {
        if (isUniqueConstraintError(err)) continue;
        throw err;
      }
    }

    return json({ error: "Failed to generate a unique short code. Please try again." }, 500);
  } catch (err) {
    console.error("POST /api/shorten error:", err);
    return json({ error: "Internal server error." }, 500);
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractMetaContent(html: string, attr: "property" | "name", key: string): string | null {
  const re1 = new RegExp(
    `<meta[^>]+${attr}=["']${key}["'][^>]+content=(?:"([^"]*)"|'([^']*)')`,
    "i"
  );
  const m1 = html.match(re1);
  const val1 = m1?.[1] ?? m1?.[2];
  if (val1) return val1.trim();

  const re2 = new RegExp(
    `<meta[^>]+content=(?:"([^"]*)"|'([^']*)')[^>]+${attr}=["']${key}["']`,
    "i"
  );
  const m2 = html.match(re2);
  const val2 = m2?.[1] ?? m2?.[2];
  return val2?.trim() || null;
}

async function fetchOgMetadata(targetUrl: string): Promise<{
  title: string;
  description: string;
  image: string | null;
}> {
  const fallbackHost = new URL(targetUrl).hostname;
  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(2500),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GriffinKitBot/1.0; +https://griffinkit.tech)",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("text/html")) {
      return { title: fallbackHost, description: targetUrl, image: null };
    }

    const html = (await res.text()).slice(0, 65536);
    const ogTitle = extractMetaContent(html, "property", "og:title");
    const twitterTitle = extractMetaContent(html, "name", "twitter:title");
    const titleTag = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() || null;

    const ogDesc = extractMetaContent(html, "property", "og:description");
    const metaDesc = extractMetaContent(html, "name", "description");

    const ogImage =
      extractMetaContent(html, "property", "og:image") ||
      extractMetaContent(html, "name", "twitter:image");

    let resolvedImage: string | null = null;
    if (ogImage) {
      try {
        resolvedImage = new URL(ogImage, targetUrl).toString();
      } catch {
        resolvedImage = null;
      }
    }

    return {
      title: ogTitle || twitterTitle || titleTag || fallbackHost,
      description: ogDesc || metaDesc || targetUrl,
      image: resolvedImage,
    };
  } catch {
    return { title: fallbackHost, description: targetUrl, image: null };
  }
}

type WorkerCtx = { waitUntil(promise: Promise<unknown>): void };

const MAX_EDGE_CACHE_TTL_SEC = 86400;

const inFlightRedirects = new Map<string, Promise<{ originalUrl: string; expiresAt: string | null } | null>>();
const inFlightBotPreviews = new Map<string, Promise<{ html: string; expiresAt: string | null } | null>>();

function getDefaultCache(): Cache {
  return (caches as unknown as { default: Cache }).default;
}

async function singleflight<T>(
  inFlight: Map<string, Promise<T>>,
  key: string,
  ctx: WorkerCtx | undefined,
  fill: () => Promise<{ value: T; cacheWrite?: Promise<void> }>
): Promise<T> {
  const existing = inFlight.get(key);
  if (existing) {
    return existing;
  }

  const pendingFill = Promise.resolve().then(fill);
  const result = pendingFill.then(({ value }) => value);
  inFlight.set(key, result);

  // Keep the shared result available until the background cache write settles.
  const cacheWrite = pendingFill.then(({ cacheWrite }) => cacheWrite, () => undefined);
  await runInBackground(ctx, cacheWrite.finally(() => inFlight.delete(key)));
  return result;
}

async function runInBackground(ctx: WorkerCtx | undefined, promise: Promise<unknown>): Promise<void> {
  const safe = promise.catch((err) => {
    console.error("Background task error:", err);
  });
  if (ctx) {
    ctx.waitUntil(safe);
  } else {
    await safe;
  }
}

async function lookupActiveShortUrl(
  code: string,
  env: Env
): Promise<{ original_url: string; expires_at: string | null } | null> {
  const nowIso = new Date().toISOString();
  return env.DB.prepare(
    `SELECT original_url, expires_at FROM short_urls
     WHERE code = ? AND (expires_at IS NULL OR expires_at > ?)`
  )
    .bind(code, nowIso)
    .first<{ original_url: string; expires_at: string | null }>();
}

function getCacheTtlSeconds(expiresAt: string | null): number {
  if (!expiresAt) return MAX_EDGE_CACHE_TTL_SEC;
  const remainingSec = Math.floor((Date.parse(expiresAt) - Date.now()) / 1000);
  if (!Number.isFinite(remainingSec) || remainingSec <= 0) return 0;
  return Math.min(MAX_EDGE_CACHE_TTL_SEC, remainingSec);
}

async function incrementClickCount(code: string, env: Env): Promise<void> {
  await env.DB.prepare("UPDATE short_urls SET clicks = clicks + 1 WHERE code = ?").bind(code).run();
}

function buildRedirectResponse(targetUrl: string): Response {
  return new Response(null, {
    status: 307,
    headers: {
      Location: targetUrl,
      "Cache-Control": "no-store",
    },
  });
}

function buildBotPreviewResponse(html: string, ttlSeconds: number): Response {
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": `public, max-age=${Math.min(3600, ttlSeconds)}, s-maxage=${ttlSeconds}`,
    },
  });
}

async function handleBotPreview(
  code: string,
  shortUrl: string,
  env: Env,
  ctx?: WorkerCtx
): Promise<Response> {
  if (!code || code.length > 64) {
    return new Response("Short link not found.", { status: 404 });
  }

  const cache = getDefaultCache();
  const cacheKey = new Request(`https://og-cache.internal/s/${encodeURIComponent(code)}`);
  const cached = await cache.match(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    // Coalesce concurrent cache-miss lookups and external OG fetches per isolate.
    const resolved = await singleflight(inFlightBotPreviews, `${code}\0${shortUrl}`, ctx, async () => {
      const row = await lookupActiveShortUrl(code, env);
      if (!row?.original_url) {
        return { value: null };
      }

      const og = await fetchOgMetadata(row.original_url);
      const ttlSeconds = getCacheTtlSeconds(row.expires_at);
      if (ttlSeconds <= 0) {
        return { value: null };
      }
      const safeTitle = escapeHtml(og.title);
      const safeDesc = escapeHtml(og.description);
      const safeTarget = escapeHtml(row.original_url);
      const safeShort = escapeHtml(shortUrl);
      const safeImage = og.image ? escapeHtml(og.image) : null;

      const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${safeShort}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  ${safeImage ? `<meta property="og:image" content="${safeImage}" />` : ""}
  <meta name="twitter:card" content="${safeImage ? "summary_large_image" : "summary"}" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  ${safeImage ? `<meta name="twitter:image" content="${safeImage}" />` : ""}
  <meta http-equiv="refresh" content="0;url=${safeTarget}" />
</head>
<body>
  <p>Redirecting to <a href="${safeTarget}">${safeTarget}</a>...</p>
</body>
</html>`;

      return {
        value: { html, expiresAt: row.expires_at },
        cacheWrite: cache.put(cacheKey, buildBotPreviewResponse(html, ttlSeconds)),
      };
    });

    if (!resolved) {
      return new Response("Short link not found.", { status: 404 });
    }

    const ttlSeconds = getCacheTtlSeconds(resolved.expiresAt);
    if (ttlSeconds <= 0) {
      return new Response("Short link not found.", { status: 404 });
    }
    return buildBotPreviewResponse(resolved.html, ttlSeconds);
  } catch (err) {
    console.error("Bot OG preview error:", err);
    return new Response("Internal server error.", { status: 500 });
  }
}

async function handleRedirect(code: string, env: Env, ctx?: WorkerCtx): Promise<Response> {
  if (!code || code.length > 64) {
    return new Response("Short link not found.", { status: 404 });
  }

  const cache = getDefaultCache();
  const cacheKey = new Request(`https://redirect-cache.internal/s/${encodeURIComponent(code)}`);

  try {
    const cached = await cache.match(cacheKey);
    const cachedTarget = cached?.headers.get("Location");
    if (cached && cachedTarget) {
      const cachedExpiresAt = cached.headers.get("X-Expires-At");
      if (!cachedExpiresAt || Date.parse(cachedExpiresAt) > Date.now()) {
        await runInBackground(ctx, incrementClickCount(code, env));
        return buildRedirectResponse(cachedTarget);
      }
      await runInBackground(ctx, cache.delete(cacheKey));
    }

    // Coalesce concurrent cache-miss D1 reads while keeping click counting per request.
    const resolved = await singleflight(inFlightRedirects, code, ctx, async () => {
      const row = await lookupActiveShortUrl(code, env);
      if (!row?.original_url) {
        return { value: null };
      }

      const ttlSeconds = getCacheTtlSeconds(row.expires_at);
      if (ttlSeconds <= 0) {
        return { value: null };
      }

      const cacheEntry = new Response(null, {
        status: 307,
        headers: {
          Location: row.original_url,
          "Cache-Control": `public, max-age=${ttlSeconds}`,
          ...(row.expires_at ? { "X-Expires-At": row.expires_at } : {}),
        },
      });

      return {
        value: { originalUrl: row.original_url, expiresAt: row.expires_at },
        cacheWrite: cache.put(cacheKey, cacheEntry),
      };
    });

    if (!resolved || getCacheTtlSeconds(resolved.expiresAt) <= 0) {
      return new Response("Short link not found.", { status: 404 });
    }

    await runInBackground(ctx, incrementClickCount(code, env));
    return buildRedirectResponse(resolved.originalUrl);
  } catch (err) {
    console.error("GET /s/[code] error:", err);
    return new Response("Internal server error.", { status: 500 });
  }
}

export default {
  async fetch(request: Request, env: Env, ctx?: WorkerCtx): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/shorten" && request.method === "POST") {
      return handleShorten(request, env);
    }

    if (url.pathname.startsWith("/s/") && request.method === "GET") {
      let code: string;
      try {
        code = decodeURIComponent(url.pathname.slice(3));
      } catch {
        return new Response("Short link not found.", { status: 404 });
      }
      const ua = request.headers.get("user-agent") || "";
      if (BOT_UA_REGEX.test(ua)) {
        return handleBotPreview(code, url.toString(), env, ctx);
      }
      return handleRedirect(code, env, ctx);
    }

    return env.ASSETS.fetch(request);
  },
};
