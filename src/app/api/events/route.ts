import { NextRequest, NextResponse } from "next/server";
import { query, execute } from "@/lib/db";

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status") || "";
  let sql = "SELECT * FROM events WHERE 1=1";
  const params: any[] = [];
  if (status) { sql += " AND status = ?"; params.push(status); }
  sql += " ORDER BY target_date ASC";
  const events = await query(sql, ...params);

  // Attach artists to each event
  const enriched = await Promise.all((events as any[]).map(async (e) => {
    const artists = await query("SELECT * FROM event_artists WHERE event_id = ?", e.id);
    return { ...e, artists };
  }));

  return NextResponse.json(enriched);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const result = await execute(`
    INSERT INTO events (event_name, city, state, venue_name, venue_fee, venue_contact_email,
      target_date, event_type, genre, target_capacity, ticket_price, total_budget, desired_margin, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    body.event_name, body.city || null, body.state || null,
    body.venue_name, body.venue_fee || null, body.venue_contact_email || null,
    body.target_date || null, body.event_type || "concert", body.genre || "hip-hop",
    body.target_capacity || null, body.ticket_price || null,
    body.total_budget || null, body.desired_margin || null,
    body.status || "idea", body.notes || null
  );

  const eventId = result.lastInsertRowid;

  // Insert artists
  if (body.artists && Array.isArray(body.artists)) {
    for (const a of body.artists) {
      await execute(`
        INSERT INTO event_artists (event_id, artist_name, artist_fee, artist_contact_email, role)
        VALUES (?, ?, ?, ?, ?)
      `, eventId, a.artist_name, a.artist_fee || null, a.artist_contact_email || null, a.role || "headliner");

      // Log to fee history
      if (a.artist_fee) {
        await execute(`INSERT INTO artist_fee_history (artist_name, price_type, amount, source_of_quote, notes)
          VALUES (?, 'quoted', ?, 'event_creation', ?)`, a.artist_name, a.artist_fee, `Event: ${body.event_name}`);
      }
    }
  }

  // Log venue fee history
  if (body.venue_fee && body.venue_name) {
    await execute(`INSERT INTO venue_fee_history (venue_name, fee_type, amount, source_of_quote, notes)
      VALUES (?, 'quoted', ?, 'event_creation', ?)`, body.venue_name, body.venue_fee, `Event: ${body.event_name}`);
  }

  // Log to event memory
  await execute(`INSERT INTO event_memory (event_id, event_name, venue_name, venue_fee_projected, artist_name, artist_fee_projected,
    ticket_price, city, event_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    eventId, body.event_name, body.venue_name, body.venue_fee,
    body.artists?.[0]?.artist_name || null, body.artists?.[0]?.artist_fee || null,
    body.ticket_price, body.city, body.target_date
  );

  return NextResponse.json({ id: eventId }, { status: 201 });
}
