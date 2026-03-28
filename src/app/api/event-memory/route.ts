import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  return NextResponse.json(db.prepare("SELECT * FROM event_memory ORDER BY created_at DESC").all());
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const result = db.prepare(`INSERT INTO event_memory (event_id, event_name, venue_name, venue_fee_projected, venue_fee_actual,
    artist_name, artist_fee_projected, artist_fee_actual, ticket_price, target_capacity, tickets_sold,
    gross_revenue, total_expenses, net_profit, breakeven_attendance, marketing_spend, production_cost,
    city, event_date, deal_type, notes, what_worked, what_failed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    body.event_id || null, body.event_name, body.venue_name, body.venue_fee_projected || null,
    body.venue_fee_actual || null, body.artist_name, body.artist_fee_projected || null,
    body.artist_fee_actual || null, body.ticket_price || null, body.target_capacity || null,
    body.tickets_sold || null, body.gross_revenue || null, body.total_expenses || null,
    body.net_profit || null, body.breakeven_attendance || null, body.marketing_spend || null,
    body.production_cost || null, body.city || null, body.event_date || null,
    body.deal_type || null, body.notes || null, body.what_worked || null, body.what_failed || null
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
