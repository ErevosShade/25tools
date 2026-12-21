import { NextRequest, NextResponse } from "next/server";
import { getD1 } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;

  if (!code || code.length > 64) {
    return new NextResponse("Short link not found.", { status: 404 });
  }

  try {
    const db = getD1();
    const nowIso = new Date().toISOString();

    const row = await db
      .prepare(
        `UPDATE short_urls
         SET clicks = clicks + 1
         WHERE code = ? AND (expires_at IS NULL OR expires_at > ?)
         RETURNING original_url`
      )
      .bind(code, nowIso)
      .first<{ original_url: string }>();

    if (!row?.original_url) {
      return new NextResponse("Short link not found.", { status: 404 });
    }

    return NextResponse.redirect(row.original_url, 307);
  } catch (err) {
    console.error("GET /s/[code] error:", err);
    return new NextResponse("Internal server error.", { status: 500 });
  }
}
