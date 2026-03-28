import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { computeMomentumScore, classifyLifecycle } from "@/lib/scoring";

export async function POST() {
  const db = getDb();
  const artists = db.prepare("SELECT * FROM artists").all() as any[];

  const metrics = artists.map(a => ({
    spotify_monthly_listeners: a.spotify_monthly_listeners || 0,
    youtube_views_30d: a.youtube_views_30d || 0,
    instagram_growth_30d: a.instagram_growth_30d || 0,
    tiktok_growth_30d: a.tiktok_growth_30d || 0,
    x_growth_30d: a.x_growth_30d || 0,
    songkick_event_count_90d: a.songkick_event_count_90d || 0,
    bandsintown_event_count_90d: a.bandsintown_event_count_90d || 0,
  }));

  const updateStmt = db.prepare(`UPDATE artists SET
    streaming_momentum_score = ?, social_growth_score = ?, live_activity_score = ?,
    overall_rising_score = ?, booking_readiness_score = ?, lifecycle_stage = ?
    WHERE id = ?`);

  const scoreStmt = db.prepare(`INSERT OR REPLACE INTO artist_scores_daily
    (artist_id, date, momentum_score, booking_readiness_score, trend_label, confidence_score, components_json, drivers_json)
    VALUES (?, date('now'), ?, ?, ?, ?, ?, ?)`);

  const results: any[] = [];

  for (let i = 0; i < artists.length; i++) {
    const score = computeMomentumScore(metrics[i], metrics);
    const lifecycle = classifyLifecycle(
      score.momentum_score, score.booking_readiness_score,
      metrics[i].spotify_monthly_listeners,
      metrics[i].songkick_event_count_90d + metrics[i].bandsintown_event_count_90d
    );

    updateStmt.run(
      score.components.streaming, score.components.social_velocity,
      score.components.live_intent, score.momentum_score,
      score.booking_readiness_score, lifecycle, artists[i].id
    );

    scoreStmt.run(
      artists[i].id, score.momentum_score, score.booking_readiness_score,
      score.trend_label, score.confidence,
      JSON.stringify(score.components), JSON.stringify(score.drivers)
    );

    results.push({ artist: artists[i].artist_name, ...score, lifecycle });
  }

  return NextResponse.json({ scored: results.length, results });
}
