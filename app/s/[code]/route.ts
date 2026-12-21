import { NextRequest, NextResponse } from "next/server";
import { ensureShortUrlsTable, getSql } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;

  if (!code || code.length > 64) {
    return new NextResponse("Short link not found.", { status: 404 });
  }

  try {
    await ensureShortUrlsTable();
    const sql = getSql();

    const rows = await sql`
      UPDATE short_urls
      SET clicks = clicks + 1
      WHERE code = ${code} AND (expires_at IS NULL OR expires_at > NOW())
      RETURNING original_url
    `;

    if (!rows.length || !rows[0]?.original_url) {
      return new NextResponse("Short link not found.", { status: 404 });
    }

    return NextResponse.redirect(rows[0].original_url as string, 307);
  } catch (err) {
    console.error("GET /s/[code] error:", err);
    return new NextResponse("Internal server error.", { status: 500 });
  }
}
