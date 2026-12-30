import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker, { type Env } from "../worker/index";

interface ShortRow {
  code: string;
  original_url: string;
  expires_at: string | null;
  clicks: number;
}

interface RateRow {
  ip: string;
  count: number;
  reset_at: number;
}

function createMockCache() {
  const store = new Map<string, Response>();
  const cache = {
    match: vi.fn(async (req: Request | string) => {
      const key = typeof req === "string" ? req : req.url;
      const hit = store.get(key);
      return hit ? hit.clone() : undefined;
    }),
    put: vi.fn(async (req: Request | string, res: Response) => {
      const key = typeof req === "string" ? req : req.url;
      store.set(key, res.clone());
    }),
    delete: vi.fn(async (req: Request | string) => {
      const key = typeof req === "string" ? req : req.url;
      return store.delete(key);
    }),
  };
  return { cache, store };
}

function createMockDb() {
  const shortUrls = new Map<string, ShortRow>();
  const rateLimits = new Map<string, RateRow>();
  const stats = { selectShortUrlCount: 0, updateClickCount: 0 };

  const db = {
    prepare(query: string) {
      let args: unknown[] = [];
      const stmt = {
        bind(...values: unknown[]) {
          args = values;
          return stmt;
        },
        async first<T = unknown>(): Promise<T | null> {
          if (query.includes("FROM rate_limits")) {
            const ip = String(args[0]);
            const row = rateLimits.get(ip);
            return (row ? { count: row.count, reset_at: row.reset_at } : null) as T | null;
          }
          if (query.includes("FROM short_urls")) {
            stats.selectShortUrlCount += 1;
            const code = String(args[0]);
            const nowIso = String(args[1]);
            const row = shortUrls.get(code);
            if (!row) return null;
            if (row.expires_at !== null && row.expires_at <= nowIso) return null;
            return { original_url: row.original_url, expires_at: row.expires_at } as T;
          }
          return null;
        },
        async run(): Promise<unknown> {
          if (query.includes("INSERT OR REPLACE INTO rate_limits")) {
            const ip = String(args[0]);
            const resetAt = Number(args[1]);
            rateLimits.set(ip, { ip, count: 1, reset_at: resetAt });
            return { success: true };
          }
          if (query.includes("UPDATE rate_limits SET count = count + 1")) {
            const ip = String(args[0]);
            const row = rateLimits.get(ip);
            if (row) row.count += 1;
            return { success: true };
          }
          if (query.includes("INSERT INTO short_urls")) {
            const code = String(args[0]);
            const originalUrl = String(args[1]);
            const expiresAt = (args[2] as string | null) ?? null;
            if (shortUrls.has(code)) {
              throw new Error("UNIQUE constraint failed: short_urls.code");
            }
            shortUrls.set(code, {
              code,
              original_url: originalUrl,
              expires_at: expiresAt,
              clicks: 0,
            });
            return { success: true };
          }
          if (query.includes("UPDATE short_urls SET clicks = clicks + 1")) {
            stats.updateClickCount += 1;
            const code = String(args[0]);
            const row = shortUrls.get(code);
            if (row) row.clicks += 1;
            return { success: true };
          }
          return { success: true };
        },
      };
      return stmt;
    },
  };

  return { db, shortUrls, rateLimits, stats };
}

function createCtx() {
  const tasks: Promise<unknown>[] = [];
  return {
    ctx: {
      waitUntil(promise: Promise<unknown>) {
        tasks.push(promise);
      },
    },
    async flush() {
      await Promise.all(tasks);
      tasks.length = 0;
    },
  };
}

describe("Cloudflare Worker URL Shortener & Edge Cache", () => {
  let mockCache: ReturnType<typeof createMockCache>;
  let mockDb: ReturnType<typeof createMockDb>;
  let env: Env;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    mockCache = createMockCache();
    mockDb = createMockDb();
    vi.stubGlobal("caches", { default: mockCache.cache });
    env = {
      DB: mockDb.db,
      ASSETS: {
        fetch: vi.fn(async () => new Response("asset ok", { status: 200 })),
      },
    };
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("validates URLs, reserved aliases, duplicate aliases, and creates short links", async () => {
    const badProto = await worker.fetch(
      new Request("https://griffinkit.tech/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "1.1.1.1" },
        body: JSON.stringify({ url: "javascript:alert(1)" }),
      }),
      env
    );
    expect(badProto.status).toBe(400);

    const reserved = await worker.fetch(
      new Request("https://griffinkit.tech/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "1.1.1.1" },
        body: JSON.stringify({ url: "https://example.com", customAlias: "api" }),
      }),
      env
    );
    expect(reserved.status).toBe(400);

    const selfLoop = await worker.fetch(
      new Request("https://griffinkit.tech/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          host: "griffinkit.tech",
          "cf-connecting-ip": "1.1.1.1",
        },
        body: JSON.stringify({ url: "https://griffinkit.tech/s/abc" }),
      }),
      env
    );
    expect(selfLoop.status).toBe(400);

    const created = await worker.fetch(
      new Request("https://griffinkit.tech/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "1.1.1.1" },
        body: JSON.stringify({ url: "https://example.com/docs", customAlias: "my-docs" }),
      }),
      env
    );
    expect(created.status).toBe(200);
    expect(await created.json()).toEqual({
      code: "my-docs",
      shortPath: "/s/my-docs",
      originalUrl: "https://example.com/docs",
    });

    const duplicate = await worker.fetch(
      new Request("https://griffinkit.tech/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "1.1.1.1" },
        body: JSON.stringify({ url: "https://example.com/other", customAlias: "my-docs" }),
      }),
      env
    );
    expect(duplicate.status).toBe(409);
  });

  it("enforces 20 requests/hour IP rate limit with HTTP 429", async () => {
    for (let i = 0; i < 20; i++) {
      const res = await worker.fetch(
        new Request("https://griffinkit.tech/api/shorten", {
          method: "POST",
          headers: { "Content-Type": "application/json", "cf-connecting-ip": "9.9.9.9" },
          body: JSON.stringify({ url: `https://example.com/${i}` }),
        }),
        env
      );
      expect(res.status).toBe(200);
    }

    const blocked = await worker.fetch(
      new Request("https://griffinkit.tech/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": "9.9.9.9" },
        body: JSON.stringify({ url: "https://example.com/21" }),
      }),
      env
    );
    expect(blocked.status).toBe(429);
  });

  it("caches redirects in caches.default and increments clicks asynchronously via ctx.waitUntil", async () => {
    mockDb.shortUrls.set("fast", {
      code: "fast",
      original_url: "https://example.com/target",
      expires_at: new Date(Date.now() + 3600_000).toISOString(),
      clicks: 0,
    });

    const { ctx, flush } = createCtx();

    const first = await worker.fetch(new Request("https://griffinkit.tech/s/fast"), env, ctx);
    expect(first.status).toBe(307);
    expect(first.headers.get("Location")).toBe("https://example.com/target");
    expect(first.headers.get("Cache-Control")).toBe("no-store");
    expect(mockDb.stats.selectShortUrlCount).toBe(1);

    await flush();
    expect(mockDb.shortUrls.get("fast")?.clicks).toBe(1);
    expect(mockCache.cache.put).toHaveBeenCalledTimes(1);

    const second = await worker.fetch(new Request("https://griffinkit.tech/s/fast"), env, ctx);
    expect(second.status).toBe(307);
    expect(second.headers.get("Location")).toBe("https://example.com/target");
    expect(second.headers.get("Cache-Control")).toBe("no-store");
    // Served from edge cache without hitting D1 SELECT again
    expect(mockDb.stats.selectShortUrlCount).toBe(1);

    await flush();
    expect(mockDb.shortUrls.get("fast")?.clicks).toBe(2);
  });

  it("rejects expired links and invalidates stale cached entries", async () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    mockDb.shortUrls.set("expired", {
      code: "expired",
      original_url: "https://example.com/old",
      expires_at: pastIso,
      clicks: 0,
    });

    // Seed stale cache entry manually
    await mockCache.cache.put(
      "https://redirect-cache.internal/s/expired",
      new Response(null, {
        status: 307,
        headers: {
          Location: "https://example.com/old",
          "X-Expires-At": pastIso,
        },
      })
    );

    const { ctx, flush } = createCtx();
    const res = await worker.fetch(new Request("https://griffinkit.tech/s/expired"), env, ctx);
    expect(res.status).toBe(404);
    await flush();
    expect(mockCache.cache.delete).toHaveBeenCalledTimes(1);
  });

  it("returns 404 on malformed URI encoding without throwing 500", async () => {
    const res = await worker.fetch(new Request("https://griffinkit.tech/s/%E0%A4%A"), env);
    expect(res.status).toBe(404);
  });

  it("serves escaped, edge-cached OG previews for social crawlers", async () => {
    mockDb.shortUrls.set("ogtest", {
      code: "ogtest",
      original_url: "https://example.com/post",
      expires_at: null,
      clicks: 0,
    });

    const originFetch = vi.fn(async () => {
      return new Response(
        `<html><head>
          <meta property="og:title" content='Hello "World" <script>' />
          <meta property="og:description" content="Fast edge tools" />
          <meta property="og:image" content="/banner.png" />
        </head></html>`,
        { status: 200, headers: { "Content-Type": "text/html" } }
      );
    });
    vi.stubGlobal("fetch", originFetch);

    const { ctx, flush } = createCtx();
    const botReq = new Request("https://griffinkit.tech/s/ogtest", {
      headers: { "User-Agent": "WhatsApp/2.23.20.0" },
    });

    const first = await worker.fetch(botReq, env, ctx);
    expect(first.status).toBe(200);
    const html = await first.text();
    expect(html).toContain("Hello &quot;World&quot; &lt;script&gt;");
    expect(html).toContain("https://example.com/banner.png");
    expect(originFetch).toHaveBeenCalledTimes(1);
    await flush();

    const second = await worker.fetch(botReq, env, ctx);
    expect(second.status).toBe(200);
    expect(originFetch).toHaveBeenCalledTimes(1);
    expect(mockDb.stats.selectShortUrlCount).toBe(1);
  });

  it("coalesces concurrent cache-miss redirects via singleflight while counting every click", async () => {
    mockDb.shortUrls.set("viral", {
      code: "viral",
      original_url: "https://example.com/viral",
      expires_at: null,
      clicks: 0,
    });

    let releaseSelect!: () => void;
    const selectGate = new Promise<void>((resolve) => {
      releaseSelect = resolve;
    });

    const basePrepare = mockDb.db.prepare.bind(mockDb.db);
    const gatedDb = {
      prepare(query: string) {
        const stmt = basePrepare(query);
        if (query.includes("FROM short_urls")) {
          const origFirst = stmt.first.bind(stmt);
          stmt.first = async <T = unknown>() => {
            await selectGate;
            return origFirst<T>();
          };
        }
        return stmt;
      },
    };
    const gatedEnv: Env = { ...env, DB: gatedDb };
    const { ctx, flush } = createCtx();

    const p1 = worker.fetch(new Request("https://griffinkit.tech/s/viral"), gatedEnv, ctx);
    const p2 = worker.fetch(new Request("https://griffinkit.tech/s/viral"), gatedEnv, ctx);
    const p3 = worker.fetch(new Request("https://griffinkit.tech/s/viral"), gatedEnv, ctx);

    await new Promise((r) => setTimeout(r, 10));
    releaseSelect();

    const responses = await Promise.all([p1, p2, p3]);
    for (const res of responses) {
      expect(res.status).toBe(307);
      expect(res.headers.get("Location")).toBe("https://example.com/viral");
    }

    await flush();
    expect(mockDb.stats.selectShortUrlCount).toBe(1);
    expect(mockCache.cache.put).toHaveBeenCalledTimes(1);
    expect(mockDb.shortUrls.get("viral")?.clicks).toBe(3);
  });

  it("coalesces concurrent cache-miss bot OG fetches via singleflight", async () => {
    mockDb.shortUrls.set("ogviral", {
      code: "ogviral",
      original_url: "https://example.com/og-target",
      expires_at: null,
      clicks: 0,
    });

    let releaseOrigin!: () => void;
    const originGate = new Promise<void>((resolve) => {
      releaseOrigin = resolve;
    });
    const originFetch = vi.fn(async () => {
      await originGate;
      return new Response(
        `<html><head><meta property="og:title" content="Viral Post" /></head></html>`,
        { status: 200, headers: { "Content-Type": "text/html" } }
      );
    });
    vi.stubGlobal("fetch", originFetch);

    const { ctx, flush } = createCtx();
    const makeBotReq = () =>
      new Request("https://griffinkit.tech/s/ogviral", {
        headers: { "User-Agent": "Discordbot/2.0" },
      });

    const p1 = worker.fetch(makeBotReq(), env, ctx);
    const p2 = worker.fetch(makeBotReq(), env, ctx);
    const p3 = worker.fetch(makeBotReq(), env, ctx);

    await new Promise((r) => setTimeout(r, 10));
    releaseOrigin();

    const responses = await Promise.all([p1, p2, p3]);
    for (const res of responses) {
      expect(res.status).toBe(200);
      expect(await res.text()).toContain("Viral Post");
    }

    await flush();
    expect(mockDb.stats.selectShortUrlCount).toBe(1);
    expect(originFetch).toHaveBeenCalledTimes(1);
    expect(mockCache.cache.put).toHaveBeenCalledTimes(1);
  });

  it.each(["redirect", "bot preview"] as const)("shares the %s while its cache write is pending", async (route) => {
    mockDb.shortUrls.set("slow-fill", {
      code: "slow-fill",
      original_url: "https://example.com/target",
      expires_at: null,
      clicks: 0,
    });

    const originFetch = vi.fn(async () => new Response('<meta property="og:title" content="Slow fill">'));
    vi.stubGlobal("fetch", originFetch);

    const originalPut = mockCache.cache.put.getMockImplementation()!;
    let releaseWrite!: () => void;
    const writeGate = new Promise<void>((resolve) => {
      releaseWrite = resolve;
    });
    mockCache.cache.put.mockImplementation(async (request, response) => {
      await writeGate;
      await originalPut(request, response);
    });

    const isBot = route === "bot preview";
    const makeRequest = () => new Request("https://griffinkit.tech/s/slow-fill", {
      headers: { "User-Agent": isBot ? "Discordbot/2.0" : "Mozilla/5.0" },
    });
    const first = createCtx();
    const second = createCtx();

    try {
      expect((await worker.fetch(makeRequest(), env, first.ctx)).status).toBe(isBot ? 200 : 307);
      expect(mockCache.store.size).toBe(0);
      expect((await worker.fetch(makeRequest(), env, second.ctx)).status).toBe(isBot ? 200 : 307);
    } finally {
      releaseWrite();
      await Promise.all([first.flush(), second.flush()]);
    }

    expect(mockDb.stats.selectShortUrlCount).toBe(1);
    expect(mockCache.cache.put).toHaveBeenCalledTimes(1);
    expect(mockCache.store.size).toBe(1);
    expect(originFetch).toHaveBeenCalledTimes(isBot ? 1 : 0);
    expect(mockDb.stats.updateClickCount).toBe(isBot ? 0 : 2);
  });
});
