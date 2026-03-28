import { NextRequest, NextResponse } from "next/server";
import { query, execute } from "@/lib/db";

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("event_id");
  const status = req.nextUrl.searchParams.get("status");
  let sql = "SELECT t.*, e.event_name FROM tasks t LEFT JOIN events e ON t.linked_event_id = e.id WHERE 1=1";
  const params: any[] = [];
  if (eventId) { sql += " AND t.linked_event_id = ?"; params.push(eventId); }
  if (status) { sql += " AND t.status = ?"; params.push(status); }
  sql += " ORDER BY CASE t.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.due_date ASC";
  return NextResponse.json(await query(sql, ...params));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = await execute(`
    INSERT INTO tasks (title, description, linked_event_id, linked_offer_id, linked_contact_id,
      assignee, due_date, priority, status, category, blockers, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    body.title, body.description || null, body.linked_event_id || null,
    body.linked_offer_id || null, body.linked_contact_id || null,
    body.assignee || null, body.due_date || null,
    body.priority || "medium", body.status || "not_started",
    body.category || "operations", body.blockers || null, body.notes || null
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
