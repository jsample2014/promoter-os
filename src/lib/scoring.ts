// Momentum Score (0-100): measures virality + growth velocity
// Booking Readiness Score (0-100): measures real-world bookability

interface ArtistMetrics {
  spotify_monthly_listeners: number;
  youtube_views_30d: number;
  instagram_growth_30d: number;
  tiktok_growth_30d: number;
  x_growth_30d: number;
  songkick_event_count_90d: number;
  bandsintown_event_count_90d: number;
  streaming_momentum_score?: number;
  social_growth_score?: number;
  live_activity_score?: number;
}

interface ScoreResult {
  momentum_score: number;
  booking_readiness_score: number;
  trend_label: "spike" | "sustained" | "cooling" | "unknown";
  confidence: number;
  components: {
    streaming: number;
    youtube: number;
    live_intent: number;
    social_velocity: number;
    impact: number;
  };
  drivers: string[];
}

// Percentile rank within a set
function percentileRank(value: number, allValues: number[]): number {
  if (allValues.length === 0) return 50;
  const sorted = [...allValues].sort((a, b) => a - b);
  const idx = sorted.findIndex((v) => v >= value);
  if (idx === -1) return 100;
  return Math.round((idx / sorted.length) * 100);
}

export function computeMomentumScore(
  artist: ArtistMetrics,
  allArtists: ArtistMetrics[]
): ScoreResult {
  const allListeners = allArtists.map((a) => a.spotify_monthly_listeners);
  const allYtViews = allArtists.map((a) => a.youtube_views_30d);
  const allIgGrowth = allArtists.map((a) => a.instagram_growth_30d);
  const allEvents = allArtists.map(
    (a) => a.songkick_event_count_90d + a.bandsintown_event_count_90d
  );

  // Component scores (0-100 each)
  const streaming = percentileRank(
    artist.spotify_monthly_listeners,
    allListeners
  );
  const youtube = percentileRank(artist.youtube_views_30d, allYtViews);
  const social_velocity = percentileRank(
    artist.instagram_growth_30d + artist.tiktok_growth_30d,
    allArtists.map((a) => a.instagram_growth_30d + a.tiktok_growth_30d)
  );
  const live_intent = percentileRank(
    artist.songkick_event_count_90d + artist.bandsintown_event_count_90d,
    allEvents
  );
  const impact = Math.min(
    100,
    (streaming * 0.4 + youtube * 0.3 + social_velocity * 0.3)
  );

  // Weighted score: streaming 35%, youtube 20%, live 20%, social 15%, impact 10%
  let available = 0;
  let weighted = 0;
  const components = { streaming, youtube, live_intent, social_velocity, impact };

  if (artist.spotify_monthly_listeners > 0) {
    weighted += streaming * 0.35;
    available += 0.35;
  }
  if (artist.youtube_views_30d > 0) {
    weighted += youtube * 0.2;
    available += 0.2;
  }
  if (
    artist.songkick_event_count_90d + artist.bandsintown_event_count_90d >
    0
  ) {
    weighted += live_intent * 0.2;
    available += 0.2;
  }
  if (artist.instagram_growth_30d + artist.tiktok_growth_30d > 0) {
    weighted += social_velocity * 0.15;
    available += 0.15;
  }
  weighted += impact * 0.1;
  available += 0.1;

  const momentum_score =
    available > 0 ? Math.round((weighted / available) * 10) / 10 : 0;
  const confidence = Math.round(available * 100);

  // Trend detection
  let trend_label: ScoreResult["trend_label"] = "unknown";
  if (artist.instagram_growth_30d > 15 || artist.tiktok_growth_30d > 20) {
    trend_label = "spike";
  } else if (artist.instagram_growth_30d > 0 && artist.spotify_monthly_listeners > 50000) {
    trend_label = "sustained";
  } else if (artist.instagram_growth_30d < 0) {
    trend_label = "cooling";
  }

  // Drivers
  const drivers: string[] = [];
  if (streaming > 70) drivers.push("Strong streaming numbers");
  if (youtube > 70) drivers.push("High YouTube engagement");
  if (social_velocity > 70) drivers.push("Rapid social growth");
  if (live_intent > 70) drivers.push("Active touring/live intent");
  if (drivers.length === 0) drivers.push("Building momentum");

  return {
    momentum_score,
    booking_readiness_score: computeBookingReadiness(artist, momentum_score),
    trend_label,
    confidence,
    components,
    drivers,
  };
}

function computeBookingReadiness(
  artist: ArtistMetrics,
  momentum: number
): number {
  let score = 0;

  // Engagement-to-follower ratio (25%)
  const engagement =
    artist.instagram_growth_30d > 5
      ? 25
      : artist.instagram_growth_30d > 0
      ? 15
      : 5;
  score += engagement;

  // Event frequency (25%)
  const events =
    artist.songkick_event_count_90d + artist.bandsintown_event_count_90d;
  score += events > 10 ? 25 : events > 5 ? 18 : events > 0 ? 10 : 3;

  // Consistency of growth (25%)
  if (artist.spotify_monthly_listeners > 100000 && artist.instagram_growth_30d > 0) {
    score += 25;
  } else if (artist.spotify_monthly_listeners > 50000) {
    score += 15;
  } else {
    score += 8;
  }

  // Momentum correlation (25%)
  score += Math.round(momentum * 0.25);

  return Math.min(100, Math.round(score));
}

export function classifyLifecycle(
  momentum: number,
  bookingReadiness: number,
  listeners: number,
  events90d: number
): string {
  if (momentum > 80 && listeners < 200000) return "Breakout";
  if (momentum > 65 && bookingReadiness > 60) return "Ascending";
  if (momentum > 50 && events90d > 8) return "Touring-Ready";
  if (listeners > 500000 && events90d < 3) return "Streaming-Heavy / Live-Weak";
  if (momentum > 40 && listeners > 100000) return "Regional Star";
  if (momentum < 30 && listeners > 200000) return "Plateauing";
  if (momentum < 20) return "Declining";
  return "Ascending";
}

// Financial projections
export interface FinancialScenario {
  label: string;
  ticket_price: number;
  capacity: number;
  attendance_pct: number;
  tickets_sold: number;
  gross_revenue: number;
  artist_fee: number;
  venue_fee: number;
  production_cost: number;
  marketing_spend: number;
  staffing_cost: number;
  contingency: number;
  total_expenses: number;
  net_revenue: number;
  margin_pct: number;
  breakeven_attendance: number;
  breakeven_revenue: number;
  risk_level: string;
}

export function computeFinancialScenarios(params: {
  capacity: number;
  ticket_price: number;
  artist_fee: number;
  venue_fee: number;
  production_cost?: number;
  marketing_spend?: number;
}): { aggressive: FinancialScenario; conservative: FinancialScenario } {
  const prod = params.production_cost || params.capacity * 2.5;
  const mkt = params.marketing_spend || params.capacity * 3;
  const staffing = params.capacity * 1.5;
  const contingency_rate = 0.08;

  function scenario(
    label: string,
    attendance_pct: number
  ): FinancialScenario {
    const tickets_sold = Math.round(params.capacity * attendance_pct);
    const gross_revenue = tickets_sold * params.ticket_price;
    const contingency = Math.round(
      (params.artist_fee + params.venue_fee + prod + mkt + staffing) *
        contingency_rate
    );
    const total_expenses =
      params.artist_fee + params.venue_fee + prod + mkt + staffing + contingency;
    const net_revenue = gross_revenue - total_expenses;
    const margin_pct =
      gross_revenue > 0 ? Math.round((net_revenue / gross_revenue) * 100) : 0;
    const breakeven_attendance =
      params.ticket_price > 0
        ? Math.ceil(total_expenses / params.ticket_price)
        : 0;
    const breakeven_revenue = total_expenses;
    const risk_level =
      margin_pct > 30 ? "low" : margin_pct > 10 ? "medium" : "high";

    return {
      label,
      ticket_price: params.ticket_price,
      capacity: params.capacity,
      attendance_pct,
      tickets_sold,
      gross_revenue,
      artist_fee: params.artist_fee,
      venue_fee: params.venue_fee,
      production_cost: prod,
      marketing_spend: mkt,
      staffing_cost: staffing,
      contingency,
      total_expenses,
      net_revenue,
      margin_pct,
      breakeven_attendance,
      breakeven_revenue,
      risk_level,
    };
  }

  return {
    aggressive: scenario("Momentum / Upside", 0.85),
    conservative: scenario("Capital Preservation", 0.55),
  };
}
