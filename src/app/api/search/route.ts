import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) return NextResponse.json({ artists: [], venues: [], events: [], contacts: [] });

  const like = `%${q}%`;

  const artists = await query("SELECT id, artist_name, genre, home_market, overall_rising_score FROM artists WHERE artist_name LIKE ? LIMIT 8", like);
  const venues = await query("SELECT id, venue_name, city, state, capacity FROM venues WHERE venue_name LIKE ? OR city LIKE ? LIMIT 8", like, like);
  const events = await query("SELECT id, event_name, venue_name, target_date, status FROM events WHERE event_name LIKE ? OR venue_name LIKE ? LIMIT 8", like, like);
  const contacts = await query("SELECT id, name, company, role, email FROM contacts WHERE name LIKE ? OR company LIKE ? OR email LIKE ? LIMIT 5", like, like, like);

  return NextResponse.json({ artists, venues, events, contacts });
}
