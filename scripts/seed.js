const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "..", "promoter-os.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Create schema first (same as db.ts init)
db.exec(`
  CREATE TABLE IF NOT EXISTS artists (id INTEGER PRIMARY KEY AUTOINCREMENT, artist_name TEXT NOT NULL, genre TEXT DEFAULT 'hip-hop', home_market TEXT, spotify_url TEXT, youtube_url TEXT, instagram_url TEXT, tiktok_url TEXT, x_url TEXT, spotify_monthly_listeners INTEGER DEFAULT 0, youtube_views_30d INTEGER DEFAULT 0, instagram_growth_30d REAL DEFAULT 0, tiktok_growth_30d REAL DEFAULT 0, x_growth_30d REAL DEFAULT 0, songkick_event_count_90d INTEGER DEFAULT 0, bandsintown_event_count_90d INTEGER DEFAULT 0, streaming_momentum_score REAL DEFAULT 0, social_growth_score REAL DEFAULT 0, live_activity_score REAL DEFAULT 0, overall_rising_score REAL DEFAULT 0, booking_readiness_score REAL DEFAULT 0, quoted_price REAL, previously_paid_price REAL, booking_status TEXT DEFAULT 'never_booked', lifecycle_stage TEXT DEFAULT 'unknown', source_confidence TEXT DEFAULT 'low', notes TEXT, last_synced_at TEXT, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS venues (id INTEGER PRIMARY KEY AUTOINCREMENT, venue_name TEXT NOT NULL, city TEXT, state TEXT, market TEXT, website TEXT, capacity INTEGER, venue_type TEXT DEFAULT 'club', genre_fit TEXT DEFAULT 'hip-hop', contact_email TEXT, talent_buyer_name TEXT, quoted_venue_fee REAL, previously_paid_venue_fee REAL, booking_status TEXT DEFAULT 'never_used', source_confidence TEXT DEFAULT 'low', notes TEXT, last_synced_at TEXT, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS contacts (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, company TEXT, role TEXT, email TEXT, phone TEXT, related_artist_id INTEGER, related_venue_id INTEGER, related_event_id INTEGER, notes TEXT, last_outreach TEXT, relationship_owner TEXT, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, event_name TEXT NOT NULL, city TEXT, state TEXT, venue_name TEXT, venue_fee REAL, venue_contact_email TEXT, target_date TEXT, event_type TEXT DEFAULT 'concert', genre TEXT DEFAULT 'hip-hop', target_capacity TEXT, ticket_price REAL, total_budget REAL, desired_margin REAL, status TEXT DEFAULT 'idea', notes TEXT, google_sheets_url TEXT, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS event_artists (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER NOT NULL, artist_name TEXT NOT NULL, artist_fee REAL, artist_contact_email TEXT, role TEXT DEFAULT 'headliner', FOREIGN KEY (event_id) REFERENCES events(id));
  CREATE TABLE IF NOT EXISTS offer_sheets (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER, artist_name TEXT NOT NULL, venue_name TEXT, city TEXT, proposed_date TEXT, offer_type TEXT DEFAULT 'guarantee', guarantee REAL, backend_split TEXT, ticket_price REAL, venue_fee REAL, projected_gross REAL, projected_net REAL, breakeven_attendance INTEGER, notes TEXT, formatted_text TEXT, approval_status TEXT DEFAULT 'draft', created_at TEXT DEFAULT (datetime('now')), FOREIGN KEY (event_id) REFERENCES events(id));
  CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT, linked_event_id INTEGER, linked_offer_id INTEGER, linked_contact_id INTEGER, assignee TEXT, due_date TEXT, priority TEXT DEFAULT 'medium', status TEXT DEFAULT 'not_started', category TEXT DEFAULT 'operations', blockers TEXT, notes TEXT, created_at TEXT DEFAULT (datetime('now')), completed_at TEXT, FOREIGN KEY (linked_event_id) REFERENCES events(id));
  CREATE TABLE IF NOT EXISTS artist_fee_history (id INTEGER PRIMARY KEY AUTOINCREMENT, artist_id INTEGER, artist_name TEXT NOT NULL, price_type TEXT NOT NULL, amount REAL NOT NULL, date_logged TEXT DEFAULT (date('now')), source_of_quote TEXT, entered_by TEXT DEFAULT 'system', notes TEXT, FOREIGN KEY (artist_id) REFERENCES artists(id));
  CREATE TABLE IF NOT EXISTS venue_fee_history (id INTEGER PRIMARY KEY AUTOINCREMENT, venue_id INTEGER, venue_name TEXT NOT NULL, fee_type TEXT NOT NULL, amount REAL NOT NULL, date_logged TEXT DEFAULT (date('now')), source_of_quote TEXT, entered_by TEXT DEFAULT 'system', notes TEXT, FOREIGN KEY (venue_id) REFERENCES venues(id));
  CREATE TABLE IF NOT EXISTS event_memory (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER, event_name TEXT, venue_name TEXT, venue_fee_projected REAL, venue_fee_actual REAL, artist_name TEXT, artist_fee_projected REAL, artist_fee_actual REAL, ticket_price REAL, target_capacity INTEGER, tickets_sold INTEGER, gross_revenue REAL, total_expenses REAL, net_profit REAL, breakeven_attendance INTEGER, marketing_spend REAL, production_cost REAL, city TEXT, event_date TEXT, deal_type TEXT, notes TEXT, what_worked TEXT, what_failed TEXT, created_at TEXT DEFAULT (datetime('now')), FOREIGN KEY (event_id) REFERENCES events(id));
  CREATE TABLE IF NOT EXISTS briefs (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT DEFAULT (date('now')), type TEXT DEFAULT 'daily', title TEXT NOT NULL, markdown_body TEXT, structured_json TEXT, created_at TEXT DEFAULT (datetime('now')));
  CREATE TABLE IF NOT EXISTS artist_metrics_daily (id INTEGER PRIMARY KEY AUTOINCREMENT, artist_id INTEGER NOT NULL, date TEXT NOT NULL, spotify_followers INTEGER DEFAULT 0, spotify_monthly_listeners INTEGER DEFAULT 0, youtube_subs INTEGER DEFAULT 0, youtube_views_1d INTEGER DEFAULT 0, youtube_views_7d INTEGER DEFAULT 0, songkick_event_count_90d INTEGER DEFAULT 0, bandsintown_event_count_90d INTEGER DEFAULT 0, chartmetric_score REAL DEFAULT 0, ig_followers INTEGER DEFAULT 0, x_followers INTEGER DEFAULT 0, engagement_rate REAL DEFAULT 0, FOREIGN KEY (artist_id) REFERENCES artists(id), UNIQUE(artist_id, date));
  CREATE TABLE IF NOT EXISTS artist_scores_daily (id INTEGER PRIMARY KEY AUTOINCREMENT, artist_id INTEGER NOT NULL, date TEXT NOT NULL, momentum_score REAL DEFAULT 0, booking_readiness_score REAL DEFAULT 0, trend_label TEXT DEFAULT 'unknown', confidence_score REAL DEFAULT 0.5, components_json TEXT, drivers_json TEXT, FOREIGN KEY (artist_id) REFERENCES artists(id), UNIQUE(artist_id, date));
  CREATE TABLE IF NOT EXISTS agent_states (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER, current_phase TEXT DEFAULT 'intake', confidence_level TEXT DEFAULT 'medium', next_best_action TEXT, blocked_items TEXT, pending_approvals TEXT, last_agent_summary TEXT, aggressive_plan_json TEXT, conservative_plan_json TEXT, updated_at TEXT DEFAULT (datetime('now')), FOREIGN KEY (event_id) REFERENCES events(id));
  CREATE TABLE IF NOT EXISTS approvals (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id INTEGER, approval_type TEXT NOT NULL, title TEXT NOT NULL, description TEXT, status TEXT DEFAULT 'pending', requested_at TEXT DEFAULT (datetime('now')), resolved_at TEXT, resolved_by TEXT, notes TEXT, FOREIGN KEY (event_id) REFERENCES events(id));
`);

console.log("Schema created. Seeding data...");

// ===== VENUES (from actual settlement PDFs) =====
const venues = [
  { venue_name: "Fonda Theatre", city: "Los Angeles", state: "CA", market: "LA", capacity: 1150, venue_type: "theatre", genre_fit: "hip-hop", previously_paid_venue_fee: 4500, booking_status: "hosted_before", source_confidence: "high", notes: "Box Boys Fest venue. Settlement on file." },
  { venue_name: "Irving Plaza", city: "New York", state: "NY", market: "NYC", capacity: 1223, venue_type: "club", genre_fit: "hip-hop", previously_paid_venue_fee: 5000, booking_status: "hosted_before", source_confidence: "high", notes: "Homixide Gang settlement on file." },
  { venue_name: "Hollywood Palladium", city: "Los Angeles", state: "CA", market: "LA", capacity: 3700, venue_type: "theatre", genre_fit: "hip-hop", quoted_venue_fee: 15000, booking_status: "pitched_before", source_confidence: "medium", notes: "Deal sheet on file for Box Boys Fest July 2026." },
  { venue_name: "The Wiltern", city: "Los Angeles", state: "CA", market: "LA", capacity: 2300, venue_type: "theatre", genre_fit: "hip-hop", quoted_venue_fee: 12000, booking_status: "pitched_before", source_confidence: "medium", notes: "Deal sheet on file for Box Boys Fest July 2026." },
  { venue_name: "Brooklyn Monarch", city: "Brooklyn", state: "NY", market: "NYC", capacity: 800, venue_type: "club", genre_fit: "hip-hop", booking_status: "hosted_before", source_confidence: "high", notes: "Settlement sheet on file." },
  { venue_name: "Avondale Music Hall", city: "Chicago", state: "IL", market: "CHI", capacity: 700, venue_type: "club", genre_fit: "hip-hop", previously_paid_venue_fee: 3500, booking_status: "hosted_before", source_confidence: "high", notes: "Glokk40spaz settlement on file. $3,500 venue rental. Co-promoted with SPKRBX + Lyrical Lemonade." },
  { venue_name: "Concord Music Hall", city: "Chicago", state: "IL", market: "CHI", capacity: 1100, venue_type: "club", genre_fit: "hip-hop", booking_status: "never_used", source_confidence: "low" },
  { venue_name: "The Tabernacle", city: "Atlanta", state: "GA", market: "ATL", capacity: 2600, venue_type: "theatre", genre_fit: "hip-hop", booking_status: "never_used", source_confidence: "low" },
  { venue_name: "House of Blues Houston", city: "Houston", state: "TX", market: "HTX", capacity: 1500, venue_type: "club", genre_fit: "hip-hop", booking_status: "never_used", source_confidence: "low" },
  { venue_name: "The Fillmore Philadelphia", city: "Philadelphia", state: "PA", market: "PHL", capacity: 2500, venue_type: "theatre", genre_fit: "hip-hop", booking_status: "never_used", source_confidence: "low" },
];

const venueStmt = db.prepare(`INSERT INTO venues (venue_name, city, state, market, capacity, venue_type, genre_fit, quoted_venue_fee, previously_paid_venue_fee, booking_status, source_confidence, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
for (const v of venues) {
  venueStmt.run(v.venue_name, v.city, v.state, v.market, v.capacity, v.venue_type, v.genre_fit, v.quoted_venue_fee || null, v.previously_paid_venue_fee || null, v.booking_status, v.source_confidence, v.notes || null);
}
console.log(`Seeded ${venues.length} venues`);

// ===== ARTISTS =====
const artists = [
  { artist_name: "Homixide Gang", genre: "hip-hop", home_market: "Atlanta", spotify_monthly_listeners: 2800000, youtube_views_30d: 5200000, instagram_growth_30d: 8.5, tiktok_growth_30d: 12, songkick_event_count_90d: 12, bandsintown_event_count_90d: 8, quoted_price: 27500, previously_paid_price: 27500, booking_status: "performed_before", source_confidence: "high", notes: "Settlement from Irving Plaza on file. $27,500 guarantee. 1,031 tickets. Promoter lost $172.37. $3,200 deducted for damaged equipment." },
  { artist_name: "Glokk40spaz", genre: "hip-hop", home_market: "Chicago", spotify_monthly_listeners: 850000, youtube_views_30d: 3100000, instagram_growth_30d: 15, tiktok_growth_30d: 22, songkick_event_count_90d: 6, bandsintown_event_count_90d: 4, quoted_price: 15000, previously_paid_price: 15000, booking_status: "performed_before", source_confidence: "high", notes: "Settlement from Avondale Music Hall on file. $15K guarantee. 694 tickets. Co-promoted with SPKRBX + Lyrical Lemonade." },
  { artist_name: "Lucki", genre: "hip-hop", home_market: "Chicago", spotify_monthly_listeners: 5200000, youtube_views_30d: 4800000, instagram_growth_30d: 3.2, tiktok_growth_30d: 5, songkick_event_count_90d: 15, bandsintown_event_count_90d: 10, quoted_price: 35000, previously_paid_price: 35000, booking_status: "performed_before", source_confidence: "high", notes: "Summer Smash Pre Show settlement on file. $35K guarantee. Sold out 1,150 but lost $1,518.74. Artist budget too high vs ticket price." },
  { artist_name: "Destroy Lonely", genre: "hip-hop", home_market: "Atlanta", spotify_monthly_listeners: 8500000, youtube_views_30d: 7200000, instagram_growth_30d: 4.8, tiktok_growth_30d: 8, songkick_event_count_90d: 8, bandsintown_event_count_90d: 5, quoted_price: 35000, booking_status: "booked_before", source_confidence: "medium" },
  { artist_name: "Ken Carson", genre: "hip-hop", home_market: "Atlanta", spotify_monthly_listeners: 7200000, youtube_views_30d: 6100000, instagram_growth_30d: 5.1, tiktok_growth_30d: 9, songkick_event_count_90d: 10, bandsintown_event_count_90d: 7, quoted_price: 30000, booking_status: "booked_before", source_confidence: "medium" },
  { artist_name: "Anycia", genre: "hip-hop", home_market: "Atlanta", spotify_monthly_listeners: 3200000, youtube_views_30d: 4500000, instagram_growth_30d: 18, tiktok_growth_30d: 25, songkick_event_count_90d: 5, bandsintown_event_count_90d: 3, quoted_price: 12000, booking_status: "never_booked", source_confidence: "medium" },
  { artist_name: "4batz", genre: "hip-hop", home_market: "Dallas", spotify_monthly_listeners: 12000000, youtube_views_30d: 8500000, instagram_growth_30d: 10, tiktok_growth_30d: 15, songkick_event_count_90d: 4, bandsintown_event_count_90d: 2, quoted_price: 40000, booking_status: "never_booked", source_confidence: "low" },
  { artist_name: "Bossman Dlow", genre: "hip-hop", home_market: "Tampa", spotify_monthly_listeners: 6800000, youtube_views_30d: 5900000, instagram_growth_30d: 7, tiktok_growth_30d: 11, songkick_event_count_90d: 8, bandsintown_event_count_90d: 6, quoted_price: 20000, booking_status: "never_booked", source_confidence: "low" },
  { artist_name: "Veeze", genre: "hip-hop", home_market: "Detroit", spotify_monthly_listeners: 4100000, youtube_views_30d: 3800000, instagram_growth_30d: 6, tiktok_growth_30d: 10, songkick_event_count_90d: 7, bandsintown_event_count_90d: 4, quoted_price: 15000, booking_status: "never_booked", source_confidence: "low" },
  { artist_name: "Cash Cobain", genre: "hip-hop", home_market: "New York", spotify_monthly_listeners: 5500000, youtube_views_30d: 4200000, instagram_growth_30d: 12, tiktok_growth_30d: 18, songkick_event_count_90d: 6, bandsintown_event_count_90d: 3, quoted_price: 18000, booking_status: "never_booked", source_confidence: "low" },
  { artist_name: "Sexyy Red", genre: "hip-hop", home_market: "St. Louis", spotify_monthly_listeners: 25000000, youtube_views_30d: 15000000, instagram_growth_30d: 4, tiktok_growth_30d: 6, songkick_event_count_90d: 12, bandsintown_event_count_90d: 10, quoted_price: 75000, booking_status: "never_booked", source_confidence: "low" },
  { artist_name: "Luh Tyler", genre: "hip-hop", home_market: "Tallahassee", spotify_monthly_listeners: 3800000, youtube_views_30d: 2900000, instagram_growth_30d: 9, tiktok_growth_30d: 14, songkick_event_count_90d: 5, bandsintown_event_count_90d: 3, quoted_price: 10000, booking_status: "never_booked", source_confidence: "low" },
];

const artistStmt = db.prepare(`INSERT INTO artists (artist_name, genre, home_market, spotify_monthly_listeners, youtube_views_30d, instagram_growth_30d, tiktok_growth_30d, songkick_event_count_90d, bandsintown_event_count_90d, quoted_price, previously_paid_price, booking_status, source_confidence, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
for (const a of artists) {
  artistStmt.run(a.artist_name, a.genre, a.home_market, a.spotify_monthly_listeners, a.youtube_views_30d, a.instagram_growth_30d, a.tiktok_growth_30d, a.songkick_event_count_90d, a.bandsintown_event_count_90d, a.quoted_price, a.previously_paid_price || null, a.booking_status, a.source_confidence, a.notes || null);
}
console.log(`Seeded ${artists.length} artists`);

// ===== EVENTS (from settlements + upcoming) =====
const eventsData = [
  { event_name: "Box Boys Fest at Fonda Theatre", city: "Los Angeles", state: "CA", venue_name: "Fonda Theatre", venue_fee: 8500, target_date: "2023-07-06", status: "completed", target_capacity: "750-1000", ticket_price: 68, artists: [{ artist_name: "Box Boys Fest", artist_fee: 0, role: "headliner" }] },
  { event_name: "Homixide Gang at Irving Plaza", city: "New York", state: "NY", venue_name: "Irving Plaza", venue_fee: 12500, target_date: "2023-11-11", status: "completed", target_capacity: "1000-1500", ticket_price: 53, artists: [{ artist_name: "Homixide Gang", artist_fee: 27500, role: "headliner" }, { artist_name: "Sid Shyne", artist_fee: 5000, role: "support" }] },
  { event_name: "Glokk40spaz at Avondale Music Hall", city: "Chicago", state: "IL", venue_name: "Avondale Music Hall", venue_fee: 3500, target_date: "2025-01-18", status: "completed", target_capacity: "500-750", ticket_price: 35, artists: [{ artist_name: "Glokk40spaz", artist_fee: 15000, role: "headliner" }] },
  { event_name: "Lucki - Summer Smash Pre Show", city: "Chicago", state: "IL", venue_name: "Summer Smash Venue", target_date: "2025-06-20", status: "completed", target_capacity: "750-1000", ticket_price: 38.50, artists: [{ artist_name: "Lucki", artist_fee: 35000, role: "headliner" }, { artist_name: "Lazer Dim", artist_fee: 3000, role: "support" }] },
  { event_name: "Box Boys Fest LA 2026", city: "Los Angeles", state: "CA", venue_name: "Hollywood Palladium", venue_fee: 15000, target_date: "2026-07-25", status: "researching", target_capacity: "2500-5000", ticket_price: 45, total_budget: 80000, artists: [{ artist_name: "Destroy Lonely", artist_fee: 35000, role: "headliner" }, { artist_name: "Ken Carson", artist_fee: 30000, role: "co-headliner" }, { artist_name: "Homixide Gang", artist_fee: 15000, role: "support" }] },
  { event_name: "ATL Rising Showcase", city: "Atlanta", state: "GA", venue_name: "The Tabernacle", target_date: "2026-08-15", status: "idea", target_capacity: "1500-2500", ticket_price: 35, artists: [{ artist_name: "Anycia", artist_fee: 12000, role: "headliner" }, { artist_name: "Luh Tyler", artist_fee: 10000, role: "support" }] },
  { event_name: "NYC Underground Vol. 3", city: "New York", state: "NY", venue_name: "Irving Plaza", venue_fee: 5000, target_date: "2026-09-12", status: "soft_hold", target_capacity: "1000-1500", ticket_price: 35, artists: [{ artist_name: "Cash Cobain", artist_fee: 18000, role: "headliner" }, { artist_name: "Glokk4spaz", artist_fee: 8000, role: "support" }] },
];

const eventStmt = db.prepare(`INSERT INTO events (event_name, city, state, venue_name, venue_fee, target_date, status, target_capacity, ticket_price, total_budget, genre) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'hip-hop')`);
const artistEvtStmt = db.prepare(`INSERT INTO event_artists (event_id, artist_name, artist_fee, role) VALUES (?, ?, ?, ?)`);
const feeHistStmt = db.prepare(`INSERT INTO artist_fee_history (artist_name, price_type, amount, source_of_quote, notes) VALUES (?, ?, ?, ?, ?)`);
const venueFeeStmt = db.prepare(`INSERT INTO venue_fee_history (venue_name, fee_type, amount, source_of_quote, notes) VALUES (?, ?, ?, ?, ?)`);
const memoryStmt = db.prepare(`INSERT INTO event_memory (event_name, venue_name, venue_fee_projected, artist_name, artist_fee_projected, ticket_price, city, event_date, deal_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'guarantee')`);

for (const evt of eventsData) {
  const r = eventStmt.run(evt.event_name, evt.city, evt.state, evt.venue_name, evt.venue_fee || null, evt.target_date, evt.status, evt.target_capacity, evt.ticket_price, evt.total_budget || null);
  const eid = r.lastInsertRowid;
  for (const a of evt.artists) {
    artistEvtStmt.run(eid, a.artist_name, a.artist_fee, a.role);
    feeHistStmt.run(a.artist_name, evt.status === "completed" ? "paid" : "quoted", a.artist_fee, "event_creation", `Event: ${evt.event_name}`);
  }
  if (evt.venue_fee) {
    venueFeeStmt.run(evt.venue_name, evt.status === "completed" ? "paid" : "quoted", evt.venue_fee, "event_creation", `Event: ${evt.event_name}`);
  }
  memoryStmt.run(evt.event_name, evt.venue_name, evt.venue_fee, evt.artists[0]?.artist_name, evt.artists[0]?.artist_fee, evt.ticket_price, evt.city, evt.target_date);
}
console.log(`Seeded ${eventsData.length} events`);

// ===== SETTLEMENT EVENT MEMORIES (actual results from PDFs) =====
// Fonda Theatre: AEG deal — $0 guarantee vs 100% net. 1,095 of 1,150 sold. Artist earned $53,546.73.
db.prepare(`UPDATE event_memory SET venue_fee_actual = 8500, artist_fee_actual = 0, tickets_sold = 1095, gross_revenue = 74460, total_expenses = 15628.27, net_profit = 53546.73, target_capacity = 1150, deal_type = 'guarantee_vs_100pct_net', what_worked = '95% capacity sold at $68/ticket. AEG-operated. Strong LA draw.', what_failed = 'Promoter earned $0 — deal structure gave 100% net to artist. $2K origination fee deducted.' WHERE event_name = 'Box Boys Fest at Fonda Theatre'`).run();

// Irving Plaza: Live Nation. 1,031 paid of 1,223. Artist guarantee $27,500. Promoter lost $172.37.
db.prepare(`UPDATE event_memory SET venue_fee_actual = 12500, artist_fee_actual = 27500, tickets_sold = 1031, gross_revenue = 44709.50, total_expenses = 17500, net_profit = -172.37, target_capacity = 1223, deal_type = 'guarantee', what_worked = '1,031 tickets sold, 84% capacity. Dynamic pricing used.', what_failed = 'Promoter lost $172.37. Artist guarantee exceeded net. $3,200 deducted from artist for damaged TV/RF mics.' WHERE event_name = 'Homixide Gang at Irving Plaza'`).run();

// Glokk40spaz: Co-promoted. 694 tickets, $26,280 gross. $5,817.52 net profit split 3 ways.
db.prepare(`UPDATE event_memory SET venue_fee_actual = 3500, artist_fee_actual = 15000, tickets_sold = 694, gross_revenue = 26280, total_expenses = 20462.48, net_profit = 5817.52, deal_type = 'co_promotion_33pct', marketing_spend = 395, production_cost = 400, what_worked = 'Co-promotion split risk 3 ways. 694 tickets sold.', what_failed = 'Box Boys share was $3,439.17 total (fee + share). Modest margin.' WHERE event_name = 'Glokk40spaz at Avondale Music Hall'`).run();

// Lucki Summer Smash Pre Show: 1,150 GA at $38.50. Lost $1,518.74.
db.prepare(`UPDATE event_memory SET venue_fee_actual = 6281.11, artist_fee_actual = 38000, tickets_sold = 1150, gross_revenue = 47150, total_expenses = 48668.74, net_profit = -1518.74, target_capacity = 1150, deal_type = 'guarantee', marketing_spend = 150, production_cost = 3871.04, what_worked = 'Sold out at 1,150 tickets.', what_failed = 'Lost $1,518.74 despite selling out. Artist budget ($38K for Lucki + Lazer Dim) too high relative to ticket price.' WHERE event_name = 'Lucki - Summer Smash Pre Show'`).run();

// ===== TASKS =====
const taskData = [
  { title: "Confirm Hollywood Palladium date hold", linked_event_id: 5, priority: "urgent", category: "venue", due_date: "2026-04-01" },
  { title: "Send Destroy Lonely offer sheet", linked_event_id: 5, priority: "high", category: "artist", due_date: "2026-04-05" },
  { title: "Draft ATL Showcase budget", linked_event_id: 6, priority: "medium", category: "finance" },
  { title: "Research Tabernacle availability", linked_event_id: 6, priority: "medium", category: "venue" },
  { title: "Confirm Irving Plaza soft hold", linked_event_id: 7, priority: "high", category: "venue", due_date: "2026-04-10" },
  { title: "Negotiate Cash Cobain fee", linked_event_id: 7, priority: "high", category: "artist" },
  { title: "Prepare Box Boys Fest LA marketing plan", linked_event_id: 5, priority: "medium", category: "marketing" },
  { title: "Review Fonda Theatre settlement final numbers", priority: "low", category: "settlement", status: "completed" },
];

const taskStmt = db.prepare(`INSERT INTO tasks (title, linked_event_id, priority, category, due_date, status) VALUES (?, ?, ?, ?, ?, ?)`);
for (const t of taskData) {
  taskStmt.run(t.title, t.linked_event_id || null, t.priority, t.category, t.due_date || null, t.status || "not_started");
}
console.log(`Seeded ${taskData.length} tasks`);

// ===== CONTACTS =====
const contactData = [
  { name: "Troy", company: "Box Boys", role: "promoter", notes: "Primary operator" },
  { name: "Fonda Theatre Booking", company: "Fonda Theatre", role: "venue_buyer", email: "booking@fondatheatre.com" },
  { name: "Irving Plaza Events", company: "Irving Plaza", role: "venue_buyer" },
];

const contactStmt = db.prepare(`INSERT INTO contacts (name, company, role, email, notes) VALUES (?, ?, ?, ?, ?)`);
for (const c of contactData) {
  contactStmt.run(c.name, c.company, c.role, c.email || null, c.notes || null);
}
console.log(`Seeded ${contactData.length} contacts`);

// ===== BRIEFS =====
db.prepare(`INSERT INTO briefs (date, type, title, markdown_body) VALUES (date('now'), 'daily', 'Daily Intel Brief — System Launch', ?)`).run(
  `## Box Boys Rising Radar — Launch Brief\n\n### Top Movers\n1. **4batz** — 12M monthly listeners, highest streaming in tracked roster. Breakout lifecycle.\n2. **Anycia** — 18% IG growth, 25% TikTok growth. Fastest social velocity.\n3. **Glokk4spaz** — 15% IG growth + settlement data on file. High confidence booking.\n\n### Booking Opportunities\n- **Box Boys Fest LA 2026** — Hollywood Palladium hold pending. Budget: $80K. 3 artists attached.\n- **ATL Rising Showcase** — Idea stage. Tabernacle availability unknown.\n- **NYC Underground Vol. 3** — Soft hold at Irving Plaza. Cash Cobain + Glokk4spaz.\n\n### Action Items\n1. Lock Palladium date hold before April 1\n2. Send Destroy Lonely offer sheet\n3. Research Tabernacle calendar for August\n4. Begin sponsor outreach for LA fest\n\n*Generated by Promoter OS Booking Agent. All numbers from stored records only.*`
);
console.log("Seeded 1 brief");

console.log("\n✅ Seed complete. Database ready.");
db.close();
