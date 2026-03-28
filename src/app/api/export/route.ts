import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type") || "artists";
  const db = getDb();

  let rows: any[] = [];
  let headers: string[] = [];

  if (type === "artists") {
    rows = db.prepare("SELECT artist_name, genre, home_market, lifecycle_stage, overall_rising_score, booking_readiness_score, quoted_price, previously_paid_price, spotify_monthly_listeners, booking_status, source_confidence FROM artists ORDER BY overall_rising_score DESC").all();
    headers = ["Artist", "Genre", "Market", "Lifecycle", "Momentum", "Booking Ready", "Quoted", "Paid", "Spotify Listeners", "Status", "Confidence"];
  } else if (type === "venues") {
    rows = db.prepare("SELECT venue_name, city, state, capacity, venue_type, genre_fit, quoted_venue_fee, previously_paid_venue_fee, contact_email, booking_status FROM venues ORDER BY venue_name ASC").all();
    headers = ["Venue", "City", "State", "Capacity", "Type", "Genre Fit", "Quoted Fee", "Paid Fee", "Contact", "Status"];
  } else if (type === "events") {
    rows = db.prepare("SELECT event_name, venue_name, city, state, target_date, event_type, genre, status, target_capacity, ticket_price, total_budget FROM events ORDER BY target_date DESC").all();
    headers = ["Event", "Venue", "City", "State", "Date", "Type", "Genre", "Status", "Capacity", "Ticket Price", "Budget"];
  }

  const escape = (v: any) => {
    if (v == null) return "";
    const s = String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const csv = [headers.join(","), ...rows.map(r => Object.values(r).map(escape).join(","))].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${type}-export.csv"`,
    },
  });
}
