import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = getDb();
  const eventId = req.nextUrl.searchParams.get("event_id");
  const status = req.nextUrl.searchParams.get("status");
  let query = "SELECT t.*, e.event_name FROM tasks t LEFT JOIN events e ON t.linked_event_id = e.id WHERE 1=1";
  const params: any[] = [];
  if (eventId) { query += " AND t.linked_event_id = ?"; params.push(eventId); }
  if (status) { query += " AND t.status = ?"; params.push(status); }
  query += " ORDER BY CASE t.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.due_date ASC";
  return NextResponse.json(db.prepare(query).all(...params));
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const result = db.prepare(`
    INSERT INTO tasks (title, description, linked_event_id, linked_offer_id, linked_contact_id,
      assignee, due_date, priority, status, category, blockers, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.title, body.description || null, body.linked_event_id || null,
    body.linked_offer_id || null, body.linked_contact_id || null,
    body.assignee || null, body.due_date || null,
    body.priority || "medium", body.status || "not_started",
    body.category || "operations", body.blockers || null, body.notes || null
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
