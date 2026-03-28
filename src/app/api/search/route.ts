import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) return NextResponse.json({ artists: [], venues: [], events: [], contacts: [] });

  const db = getDb();
  const like = `%${q}%`;

  const artists = db.prepare("SELECT id, artist_name, genre, home_market, overall_rising_score FROM artists WHERE artist_name LIKE ? LIMIT 8").all(like);
  const venues = db.prepare("SELECT id, venue_name, city, state, capacity FROM venues WHERE venue_name LIKE ? OR city LIKE ? LIMIT 8").all(like, like);
  const events = db.prepare("SELECT id, event_name, venue_name, target_date, status FROM events WHERE event_name LIKE ? OR venue_name LIKE ? LIMIT 8").all(like, like);
  const contacts = db.prepare("SELECT id, name, company, role, email FROM contacts WHERE name LIKE ? OR company LIKE ? OR email LIKE ? LIMIT 5").all(like, like, like);

  return NextResponse.json({ artists, venues, events, contacts });
}
