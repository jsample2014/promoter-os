import { NextRequest, NextResponse } from "next/server";
import { query, execute } from "@/lib/db";

export async function GET() {
  return NextResponse.json(await query("SELECT * FROM briefs ORDER BY date DESC, created_at DESC"));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = await execute(`INSERT INTO briefs (date, type, title, markdown_body, structured_json) VALUES (?, ?, ?, ?, ?)`,
    body.date || null, body.type || "daily", body.title, body.markdown_body || null,
    body.structured_json ? JSON.stringify(body.structured_json) : null
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
