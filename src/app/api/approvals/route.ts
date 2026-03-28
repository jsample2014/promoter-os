import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = getDb();
  const eventId = req.nextUrl.searchParams.get("event_id");
  let query = "SELECT a.*, e.event_name FROM approvals a LEFT JOIN events e ON a.event_id = e.id WHERE 1=1";
  const params: any[] = [];
  if (eventId) { query += " AND a.event_id = ?"; params.push(eventId); }
  query += " ORDER BY a.requested_at DESC";
  return NextResponse.json(db.prepare(query).all(...params));
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const result = db.prepare(`INSERT INTO approvals (event_id, approval_type, title, description, status) VALUES (?, ?, ?, ?, ?)`).run(
    body.event_id || null, body.approval_type, body.title, body.description || null, body.status || "pending"
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
