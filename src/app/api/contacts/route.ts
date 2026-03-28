import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  return NextResponse.json(db.prepare("SELECT * FROM contacts ORDER BY name ASC").all());
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const result = db.prepare(`
    INSERT INTO contacts (name, company, role, email, phone, related_artist_id, related_venue_id, related_event_id, notes, relationship_owner)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(body.name, body.company || null, body.role || null, body.email || null, body.phone || null,
    body.related_artist_id || null, body.related_venue_id || null, body.related_event_id || null,
    body.notes || null, body.relationship_owner || null);
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
