import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getSql } from "@/lib/db";

const BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;
const RESERVED_ALIASES = new Set(["api", "tools", "about", "privacy", "terms", "admin", "s"]);

function generateBase62Code(length = 7): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < length; i++) {
    code += BASE62[bytes[i] % BASE62.length];
  }
  return code;
}

function isPgUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "23505"
  );
}

export async function GET() {
  try {
    const sql = getSql();
    await sql`SELECT 1`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const allowed = await checkRateLimit(ip, 20, 60);
    if (!allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. You can create up to 20 short links per hour." },
        { status: 429 }
      );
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
      typeof body.expiresInDays === "number" && allowedDays.has(body.expiresInDays)
        ? body.expiresInDays
        : null;

    if (!rawUrl) {
      return NextResponse.json({ error: "Please enter a URL to shorten." }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "Please enter a valid URL (including https:// or http://)." }, { status: 400 });
    }

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return NextResponse.json({ error: "Only http:// and https:// URLs are supported." }, { status: 400 });
    }

    const requestHost = request.headers.get("host");
    if (requestHost && parsedUrl.host === requestHost && parsedUrl.pathname.startsWith("/s/")) {
      return NextResponse.json({ error: "Cannot shorten an already shortened link from this site." }, { status: 400 });
    }

    if (rawAlias) {
      if (!ALIAS_REGEX.test(rawAlias)) {
        return NextResponse.json(
          { error: "Custom alias must be 3–32 characters using letters, numbers, hyphens, or underscores." },
          { status: 400 }
        );
      }
      if (RESERVED_ALIASES.has(rawAlias.toLowerCase())) {
        return NextResponse.json({ error: "That custom alias is reserved. Please choose another." }, { status: 400 });
      }
    }

    const sql = getSql();
    const normalizedUrl = parsedUrl.toString();
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString()
      : null;

    if (rawAlias) {
      try {
        await sql`
          INSERT INTO short_urls (code, original_url, expires_at)
          VALUES (${rawAlias}, ${normalizedUrl}, ${expiresAt})
        `;
        return NextResponse.json({
          code: rawAlias,
          shortPath: `/s/${rawAlias}`,
          originalUrl: normalizedUrl,
        });
      } catch (err) {
        if (isPgUniqueViolation(err)) {
          return NextResponse.json({ error: "That custom alias is already taken. Try another." }, { status: 409 });
        }
        throw err;
      }
    }

    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateBase62Code(7);
      try {
        await sql`
          INSERT INTO short_urls (code, original_url, expires_at)
          VALUES (${code}, ${normalizedUrl}, ${expiresAt})
        `;
        return NextResponse.json({
          code,
          shortPath: `/s/${code}`,
          originalUrl: normalizedUrl,
        });
      } catch (err) {
        if (isPgUniqueViolation(err)) continue;
        throw err;
      }
    }

    return NextResponse.json({ error: "Could not generate a unique short code. Please try again." }, { status: 500 });
  } catch (err) {
    console.error("POST /api/shorten error:", err);
    return NextResponse.json({ error: "Failed to shorten URL. Please try again." }, { status: 500 });
  }
}
