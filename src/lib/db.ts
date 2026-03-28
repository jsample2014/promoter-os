import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "promoter-os.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
  }
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    -- Artists
    CREATE TABLE IF NOT EXISTS artists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      artist_name TEXT NOT NULL,
      genre TEXT DEFAULT 'hip-hop',
      home_market TEXT,
      spotify_url TEXT,
      youtube_url TEXT,
      instagram_url TEXT,
      tiktok_url TEXT,
      x_url TEXT,
      spotify_monthly_listeners INTEGER DEFAULT 0,
      youtube_views_30d INTEGER DEFAULT 0,
      instagram_growth_30d REAL DEFAULT 0,
      tiktok_growth_30d REAL DEFAULT 0,
      x_growth_30d REAL DEFAULT 0,
      songkick_event_count_90d INTEGER DEFAULT 0,
      bandsintown_event_count_90d INTEGER DEFAULT 0,
      streaming_momentum_score REAL DEFAULT 0,
      social_growth_score REAL DEFAULT 0,
      live_activity_score REAL DEFAULT 0,
      overall_rising_score REAL DEFAULT 0,
      booking_readiness_score REAL DEFAULT 0,
      quoted_price REAL,
      previously_paid_price REAL,
      booking_status TEXT DEFAULT 'never_booked',
      lifecycle_stage TEXT DEFAULT 'unknown',
      source_confidence TEXT DEFAULT 'low',
      notes TEXT,
      last_synced_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Venues
    CREATE TABLE IF NOT EXISTS venues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      venue_name TEXT NOT NULL,
      city TEXT,
      state TEXT,
      market TEXT,
      website TEXT,
      capacity INTEGER,
      venue_type TEXT DEFAULT 'club',
      genre_fit TEXT DEFAULT 'hip-hop',
      contact_email TEXT,
      talent_buyer_name TEXT,
      quoted_venue_fee REAL,
      previously_paid_venue_fee REAL,
      booking_status TEXT DEFAULT 'never_used',
      source_confidence TEXT DEFAULT 'low',
      notes TEXT,
      last_synced_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Contacts
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      company TEXT,
      role TEXT,
      email TEXT,
      phone TEXT,
      related_artist_id INTEGER,
      related_venue_id INTEGER,
      related_event_id INTEGER,
      notes TEXT,
      last_outreach TEXT,
      relationship_owner TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Event Briefs (Events)
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_name TEXT NOT NULL,
      city TEXT,
      state TEXT,
      venue_name TEXT,
      venue_fee REAL,
      venue_contact_email TEXT,
      target_date TEXT,
      event_type TEXT DEFAULT 'concert',
      genre TEXT DEFAULT 'hip-hop',
      target_capacity TEXT,
      ticket_price REAL,
      total_budget REAL,
      desired_margin REAL,
      status TEXT DEFAULT 'idea',
      notes TEXT,
      google_sheets_url TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Event Artists (multiple artists per event)
    CREATE TABLE IF NOT EXISTS event_artists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      artist_name TEXT NOT NULL,
      artist_fee REAL,
      artist_contact_email TEXT,
      role TEXT DEFAULT 'headliner',
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    -- Offer Sheets
    CREATE TABLE IF NOT EXISTS offer_sheets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER,
      artist_name TEXT NOT NULL,
      venue_name TEXT,
      city TEXT,
      proposed_date TEXT,
      offer_type TEXT DEFAULT 'guarantee',
      guarantee REAL,
      backend_split TEXT,
      ticket_price REAL,
      venue_fee REAL,
      projected_gross REAL,
      projected_net REAL,
      breakeven_attendance INTEGER,
      notes TEXT,
      formatted_text TEXT,
      approval_status TEXT DEFAULT 'draft',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    -- Tasks
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      linked_event_id INTEGER,
      linked_offer_id INTEGER,
      linked_contact_id INTEGER,
      assignee TEXT,
      due_date TEXT,
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'not_started',
      category TEXT DEFAULT 'operations',
      blockers TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT,
      FOREIGN KEY (linked_event_id) REFERENCES events(id)
    );

    -- Artist Fee History
    CREATE TABLE IF NOT EXISTS artist_fee_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      artist_id INTEGER,
      artist_name TEXT NOT NULL,
      price_type TEXT NOT NULL,
      amount REAL NOT NULL,
      date_logged TEXT DEFAULT (date('now')),
      source_of_quote TEXT,
      entered_by TEXT DEFAULT 'system',
      notes TEXT,
      FOREIGN KEY (artist_id) REFERENCES artists(id)
    );

    -- Venue Fee History
    CREATE TABLE IF NOT EXISTS venue_fee_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      venue_id INTEGER,
      venue_name TEXT NOT NULL,
      fee_type TEXT NOT NULL,
      amount REAL NOT NULL,
      date_logged TEXT DEFAULT (date('now')),
      source_of_quote TEXT,
      entered_by TEXT DEFAULT 'system',
      notes TEXT,
      FOREIGN KEY (venue_id) REFERENCES venues(id)
    );

    -- Event Memory (historical outcomes)
    CREATE TABLE IF NOT EXISTS event_memory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER,
      event_name TEXT,
      venue_name TEXT,
      venue_fee_projected REAL,
      venue_fee_actual REAL,
      artist_name TEXT,
      artist_fee_projected REAL,
      artist_fee_actual REAL,
      ticket_price REAL,
      target_capacity INTEGER,
      tickets_sold INTEGER,
      gross_revenue REAL,
      total_expenses REAL,
      net_profit REAL,
      breakeven_attendance INTEGER,
      marketing_spend REAL,
      production_cost REAL,
      city TEXT,
      event_date TEXT,
      deal_type TEXT,
      notes TEXT,
      what_worked TEXT,
      what_failed TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    -- Briefs (AI-generated)
    CREATE TABLE IF NOT EXISTS briefs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT DEFAULT (date('now')),
      type TEXT DEFAULT 'daily',
      title TEXT NOT NULL,
      markdown_body TEXT,
      structured_json TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Artist Metrics Daily
    CREATE TABLE IF NOT EXISTS artist_metrics_daily (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      artist_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      spotify_followers INTEGER DEFAULT 0,
      spotify_monthly_listeners INTEGER DEFAULT 0,
      youtube_subs INTEGER DEFAULT 0,
      youtube_views_1d INTEGER DEFAULT 0,
      youtube_views_7d INTEGER DEFAULT 0,
      songkick_event_count_90d INTEGER DEFAULT 0,
      bandsintown_event_count_90d INTEGER DEFAULT 0,
      chartmetric_score REAL DEFAULT 0,
      ig_followers INTEGER DEFAULT 0,
      x_followers INTEGER DEFAULT 0,
      engagement_rate REAL DEFAULT 0,
      FOREIGN KEY (artist_id) REFERENCES artists(id),
      UNIQUE(artist_id, date)
    );

    -- Artist Scores Daily
    CREATE TABLE IF NOT EXISTS artist_scores_daily (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      artist_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      momentum_score REAL DEFAULT 0,
      booking_readiness_score REAL DEFAULT 0,
      trend_label TEXT DEFAULT 'unknown',
      confidence_score REAL DEFAULT 0.5,
      components_json TEXT,
      drivers_json TEXT,
      FOREIGN KEY (artist_id) REFERENCES artists(id),
      UNIQUE(artist_id, date)
    );

    -- Agent States
    CREATE TABLE IF NOT EXISTS agent_states (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER,
      current_phase TEXT DEFAULT 'intake',
      confidence_level TEXT DEFAULT 'medium',
      next_best_action TEXT,
      blocked_items TEXT,
      pending_approvals TEXT,
      last_agent_summary TEXT,
      aggressive_plan_json TEXT,
      conservative_plan_json TEXT,
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    -- Approvals
    CREATE TABLE IF NOT EXISTS approvals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER,
      approval_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'pending',
      requested_at TEXT DEFAULT (datetime('now')),
      resolved_at TEXT,
      resolved_by TEXT,
      notes TEXT,
      FOREIGN KEY (event_id) REFERENCES events(id)
    );
  `);
}
