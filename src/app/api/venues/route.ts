import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = getDb();
  const search = req.nextUrl.searchParams.get("search") || "";
  const city = req.nextUrl.searchParams.get("city") || "";

  let query = "SELECT * FROM venues WHERE 1=1";
  const params: any[] = [];
  if (search) { query += " AND venue_name LIKE ?"; params.push(`%${search}%`); }
  if (city) { query += " AND city LIKE ?"; params.push(`%${city}%`); }
  query += " ORDER BY capacity DESC";

  return NextResponse.json(db.prepare(query).all(...params));
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const result = db.prepare(`
    INSERT INTO venues (venue_name, city, state, market, website, capacity, venue_type, genre_fit,
      contact_email, talent_buyer_name, quoted_venue_fee, previously_paid_venue_fee, booking_status, notes, source_confidence)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.venue_name, body.city || null, body.state || null, body.market || null,
    body.website || null, body.capacity || null, body.venue_type || "club",
    body.genre_fit || "hip-hop", body.contact_email || null, body.talent_buyer_name || null,
    body.quoted_venue_fee || null, body.previously_paid_venue_fee || null,
    body.booking_status || "never_used", body.notes || null, body.source_confidence || "low"
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
