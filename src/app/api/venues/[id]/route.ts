import { NextRequest, NextResponse } from "next/server";
import { query, queryOne, execute } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const venue = await queryOne("SELECT * FROM venues WHERE id = ?", id);
  if (!venue) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const feeHistory = await query("SELECT * FROM venue_fee_history WHERE venue_id = ? ORDER BY date_logged DESC", id);
  const offers = await query("SELECT * FROM offer_sheets WHERE venue_name = (SELECT venue_name FROM venues WHERE id = ?) ORDER BY created_at DESC", id);
  const events = await query("SELECT * FROM events WHERE venue_name = (SELECT venue_name FROM venues WHERE id = ?) ORDER BY target_date DESC", id);

  return NextResponse.json({ ...venue as any, fee_history: feeHistory, offers, events });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const fields = Object.keys(body).filter(k => k !== "id").map(k => `${k} = ?`).join(", ");
  const values = Object.keys(body).filter(k => k !== "id").map(k => body[k]);
  if (fields) {
    await execute(`UPDATE venues SET ${fields} WHERE id = ?`, ...values, id);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await execute("DELETE FROM venue_fee_history WHERE venue_id = ?", id);
  await execute("DELETE FROM venues WHERE id = ?", id);
  return NextResponse.json({ success: true });
}
