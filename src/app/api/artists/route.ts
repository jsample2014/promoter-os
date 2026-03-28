import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const db = getDb();
  const search = req.nextUrl.searchParams.get("search") || "";
  const genre = req.nextUrl.searchParams.get("genre") || "";
  const sort = req.nextUrl.searchParams.get("sort") || "overall_rising_score";

  let query = "SELECT * FROM artists WHERE 1=1";
  const params: any[] = [];

  if (search) {
    query += " AND artist_name LIKE ?";
    params.push(`%${search}%`);
  }
  if (genre) {
    query += " AND genre LIKE ?";
    params.push(`%${genre}%`);
  }

  const validSorts = ["overall_rising_score", "streaming_momentum_score", "booking_readiness_score", "artist_name", "spotify_monthly_listeners"];
  const sortCol = validSorts.includes(sort) ? sort : "overall_rising_score";
  query += ` ORDER BY ${sortCol} DESC`;

  const artists = db.prepare(query).all(...params);
  return NextResponse.json(artists);
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const stmt = db.prepare(`
    INSERT INTO artists (artist_name, genre, home_market, spotify_url, youtube_url, instagram_url, tiktok_url, x_url,
      spotify_monthly_listeners, quoted_price, previously_paid_price, booking_status, notes, source_confidence)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    body.artist_name, body.genre || "hip-hop", body.home_market || null,
    body.spotify_url || null, body.youtube_url || null, body.instagram_url || null,
    body.tiktok_url || null, body.x_url || null,
    body.spotify_monthly_listeners || 0, body.quoted_price || null,
    body.previously_paid_price || null, body.booking_status || "never_booked",
    body.notes || null, body.source_confidence || "low"
  );
  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
