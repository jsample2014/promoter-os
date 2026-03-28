import { NextRequest, NextResponse } from "next/server";
import { query, execute } from "@/lib/db";

export async function GET() {
  return NextResponse.json(await query("SELECT * FROM contacts ORDER BY name ASC"));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const result = await execute(`
    INSERT INTO contacts (name, company, role, email, phone, related_artist_id, related_venue_id, related_event_id, notes, relationship_owner)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, body.name, body.company || null, body.role || null, body.email || null, body.phone || null,
    body.related_artist_id || null, body.related_venue_id || null, body.related_event_id || null,
    body.notes || null, body.relationship_owner || null);
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
