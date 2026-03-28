import { NextRequest, NextResponse } from "next/server";
import { query, execute } from "@/lib/db";

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("event_id");
  let sql = "SELECT a.*, e.event_name FROM approvals a LEFT JOIN events e ON a.event_id = e.id WHERE 1=1";
  const params: any[] = [];
  if (eventId) { sql += " AND a.event_id = ?"; params.push(eventId); }
  sql += " ORDER BY a.requested_at DESC";
  return NextResponse.json(await query(sql, ...params));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = await execute(`INSERT INTO approvals (event_id, approval_type, title, description, status) VALUES (?, ?, ?, ?, ?)`,
    body.event_id || null, body.approval_type, body.title, body.description || null, body.status || "pending"
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
