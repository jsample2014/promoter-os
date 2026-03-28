import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const artist = db.prepare("SELECT * FROM artists WHERE id = ?").get(id);
  if (!artist) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const feeHistory = db.prepare("SELECT * FROM artist_fee_history WHERE artist_id = ? ORDER BY date_logged DESC").all(id);
  const offers = db.prepare("SELECT * FROM offer_sheets WHERE artist_name = (SELECT artist_name FROM artists WHERE id = ?) ORDER BY created_at DESC").all(id);
  const events = db.prepare("SELECT e.* FROM events e JOIN event_artists ea ON ea.event_id = e.id WHERE ea.artist_name = (SELECT artist_name FROM artists WHERE id = ?)").all(id);

  return NextResponse.json({ ...artist as any, fee_history: feeHistory, offers, events });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id").map(k => body[k]);
  if (fields) {
    db.prepare(`UPDATE artists SET ${fields} WHERE id = ?`).run(...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM artist_fee_history WHERE artist_id = ?").run(id);
  db.prepare("DELETE FROM artist_metrics_daily WHERE artist_id = ?").run(id);
  db.prepare("DELETE FROM artist_scores_daily WHERE artist_id = ?").run(id);
  db.prepare("DELETE FROM artists WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
