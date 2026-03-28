import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const event = db.prepare("SELECT * FROM events WHERE id = ?").get(id) as any;
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const artists = db.prepare("SELECT * FROM event_artists WHERE event_id = ?").all(id);
  const offers = db.prepare("SELECT * FROM offer_sheets WHERE event_id = ?").all(id);
  const tasks = db.prepare("SELECT * FROM tasks WHERE linked_event_id = ? ORDER BY due_date ASC").all(id);
  const approvals = db.prepare("SELECT * FROM approvals WHERE event_id = ? ORDER BY requested_at DESC").all(id);
  const agentState = db.prepare("SELECT * FROM agent_states WHERE event_id = ? ORDER BY updated_at DESC LIMIT 1").get(id);
  const memory = db.prepare("SELECT * FROM event_memory WHERE event_id = ?").get(id);

  return NextResponse.json({ ...event, artists, offers, tasks, approvals, agent_state: agentState, memory });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id" && k !== "artists").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id" && k !== "artists").map(k => body[k]);
  if (fields) {
    db.prepare(`UPDATE events SET ${fields} WHERE id = ?`).run(...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM event_artists WHERE event_id = ?").run(id);
  db.prepare("DELETE FROM tasks WHERE linked_event_id = ?").run(id);
  db.prepare("DELETE FROM approvals WHERE event_id = ?").run(id);
  db.prepare("DELETE FROM offer_sheets WHERE event_id = ?").run(id);
  db.prepare("DELETE FROM event_memory WHERE event_id = ?").run(id);
  db.prepare("DELETE FROM events WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
