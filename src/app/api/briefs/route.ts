import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  return NextResponse.json(db.prepare("SELECT * FROM briefs ORDER BY date DESC, created_at DESC").all());
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const result = db.prepare(`INSERT INTO briefs (date, type, title, markdown_body, structured_json) VALUES (?, ?, ?, ?, ?)`).run(
    body.date || null, body.type || "daily", body.title, body.markdown_body || null,
    body.structured_json ? JSON.stringify(body.structured_json) : null
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
