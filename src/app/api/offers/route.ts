import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  return NextResponse.json(db.prepare("SELECT * FROM offer_sheets ORDER BY created_at DESC").all());
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const result = db.prepare(`
    INSERT INTO offer_sheets (event_id, artist_name, venue_name, city, proposed_date, offer_type,
      guarantee, backend_split, ticket_price, venue_fee, projected_gross, projected_net,
      breakeven_attendance, notes, formatted_text, approval_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.event_id || null, body.artist_name, body.venue_name || null, body.city || null,
    body.proposed_date || null, body.offer_type || "guarantee",
    body.guarantee || null, body.backend_split || null, body.ticket_price || null,
    body.venue_fee || null, body.projected_gross || null, body.projected_net || null,
    body.breakeven_attendance || null, body.notes || null, body.formatted_text || null,
    body.approval_status || "draft"
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
