import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const venue = db.prepare("SELECT * FROM venues WHERE id = ?").get(id);
  if (!venue) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const feeHistory = db.prepare("SELECT * FROM venue_fee_history WHERE venue_id = ? ORDER BY date_logged DESC").all(id);
  const offers = db.prepare("SELECT * FROM offer_sheets WHERE venue_name = (SELECT venue_name FROM venues WHERE id = ?) ORDER BY created_at DESC").all(id);
  const events = db.prepare("SELECT * FROM events WHERE venue_name = (SELECT venue_name FROM venues WHERE id = ?) ORDER BY target_date DESC").all(id);

  return NextResponse.json({ ...venue as any, fee_history: feeHistory, offers, events });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id").map(k => body[k]);
  if (fields) {
    db.prepare(`UPDATE venues SET ${fields} WHERE id = ?`).run(...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare("DELETE FROM venue_fee_history WHERE venue_id = ?").run(id);
  db.prepare("DELETE FROM venues WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
