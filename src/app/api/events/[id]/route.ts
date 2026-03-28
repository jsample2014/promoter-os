import { NextRequest, NextResponse } from "next/server";
import { query, queryOne, execute } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await queryOne("SELECT * FROM events WHERE id = ?", id) as any;
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const artists = await query("SELECT * FROM event_artists WHERE event_id = ?", id);
  const offers = await query("SELECT * FROM offer_sheets WHERE event_id = ?", id);
  const tasks = await query("SELECT * FROM tasks WHERE linked_event_id = ? ORDER BY due_date ASC", id);
  const approvals = await query("SELECT * FROM approvals WHERE event_id = ? ORDER BY requested_at DESC", id);
  const agentState = await queryOne("SELECT * FROM agent_states WHERE event_id = ? ORDER BY updated_at DESC LIMIT 1", id);
  const memory = await queryOne("SELECT * FROM event_memory WHERE event_id = ?", id);

  return NextResponse.json({ ...event, artists, offers, tasks, approvals, agent_state: agentState, memory });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id" && k !== "artists").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id" && k !== "artists").map(k => body[k]);
  if (fields) {
    await execute(`UPDATE events SET ${fields} WHERE id = ?`, ...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await execute("DELETE FROM event_artists WHERE event_id = ?", id);
  await execute("DELETE FROM tasks WHERE linked_event_id = ?", id);
  await execute("DELETE FROM approvals WHERE event_id = ?", id);
  await execute("DELETE FROM offer_sheets WHERE event_id = ?", id);
  await execute("DELETE FROM event_memory WHERE event_id = ?", id);
  await execute("DELETE FROM events WHERE id = ?", id);
  return NextResponse.json({ success: true });
}
