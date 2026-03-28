import { NextRequest, NextResponse } from "next/server";
import { query, queryOne, execute } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const artist = await queryOne("SELECT * FROM artists WHERE id = ?", id);
  if (!artist) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const feeHistory = await query("SELECT * FROM artist_fee_history WHERE artist_id = ? ORDER BY date_logged DESC", id);
  const offers = await query("SELECT * FROM offer_sheets WHERE artist_name = (SELECT artist_name FROM artists WHERE id = ?) ORDER BY created_at DESC", id);
  const events = await query("SELECT e.* FROM events e JOIN event_artists ea ON ea.event_id = e.id WHERE ea.artist_name = (SELECT artist_name FROM artists WHERE id = ?)", id);

  return NextResponse.json({ ...artist as any, fee_history: feeHistory, offers, events });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id").map(k => body[k]);
  if (fields) {
    await execute(`UPDATE artists SET ${fields} WHERE id = ?`, ...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await execute("DELETE FROM artist_fee_history WHERE artist_id = ?", id);
  await execute("DELETE FROM artist_metrics_daily WHERE artist_id = ?", id);
  await execute("DELETE FROM artist_scores_daily WHERE artist_id = ?", id);
  await execute("DELETE FROM artists WHERE id = ?", id);
  return NextResponse.json({ success: true });
}
