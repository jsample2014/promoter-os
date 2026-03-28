import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = getDb();
  const type = req.nextUrl.searchParams.get("type") || "artist";
  if (type === "venue") {
    return NextResponse.json(db.prepare("SELECT * FROM venue_fee_history ORDER BY date_logged DESC").all());
  }
  return NextResponse.json(db.prepare("SELECT * FROM artist_fee_history ORDER BY date_logged DESC").all());
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  if (body.type === "venue") {
    const result = db.prepare(`INSERT INTO venue_fee_history (venue_id, venue_name, fee_type, amount, date_logged, source_of_quote, entered_by, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
      body.venue_id || null, body.venue_name, body.fee_type, body.amount,
      body.date_logged || null, body.source_of_quote || null, body.entered_by || "manual", body.notes || null
    );
    return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
  }
  const result = db.prepare(`INSERT INTO artist_fee_history (artist_id, artist_name, price_type, amount, date_logged, source_of_quote, entered_by, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
    body.artist_id || null, body.artist_name, body.price_type, body.amount,
    body.date_logged || null, body.source_of_quote || null, body.entered_by || "manual", body.notes || null
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
