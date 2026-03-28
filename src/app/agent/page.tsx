"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

const CAPACITY_RANGES = ["200-400", "400-600", "500-750", "750-1000", "1000-1500", "1500-2500", "2500-5000"];

export default function BookingAgent() {
  const [step, setStep] = useState<"intake" | "results">("intake");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [params, setParams] = useState({
    genre: "hip-hop",
    city: "",
    budget: "",
    capacity: "",
    event_type: "concert",
    ticket_price: "",
  });

  const runAgent = async () => {
    setLoading(true);
    const cap = params.capacity.split("-");
    const res = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        genre: params.genre,
        city: params.city,
        budget: params.budget ? parseFloat(params.budget) : null,
        capacity_min: cap[0] ? parseInt(cap[0]) : null,
        capacity_max: cap[1] ? parseInt(cap[1]) : cap[0] ? parseInt(cap[0]) : null,
        event_type: params.event_type,
        ticket_price: params.ticket_price ? parseFloat(params.ticket_price) : null,
      }),
    });
    setResult(await res.json());
    setStep("results");
    setLoading(false);
  };

  const saveArtistToDb = async (artist: any) => {
    await fetch("/api/artists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        artist_name: artist.artist_name,
        genre: artist.genre,
        spotify_monthly_listeners: artist.spotify_listeners,
        quoted_price: artist.quoted_price,
        previously_paid_price: artist.previously_paid,
      }),
    });
    alert(`${artist.artist_name} added to database`);
  };

  const createOffer = async (artist: any, venue: any, plan: any) => {
    const res = await fetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        artist_name: artist.artist_name,
        venue_name: venue?.venue_name || null,
        city: venue?.city || params.city || null,
        proposed_date: null,
        offer_type: "guarantee",
        guarantee: artist.quoted_price || plan.artist_fee,
        ticket_price: plan.recommended_ticket_price || plan.ticket_price || (params.ticket_price ? parseFloat(params.ticket_price) : null),
        venue_fee: venue?.quoted_fee || plan.venue_fee,
        projected_gross: plan.gross_revenue,
        projected_net: plan.net_revenue,
        breakeven_attendance: plan.breakeven_attendance,
        notes: `Generated from Booking Agent - ${plan.label}`,
        approval_status: "draft",
      }),
    });
    const data = await res.json();
    alert(`Offer sheet #${data.id} created for ${artist.artist_name}`);
  };

  const saveVenueToDb = async (venue: any) => {
    await fetch("/api/venues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        venue_name: venue.venue_name,
        city: venue.city,
        state: venue.state,
        capacity: venue.capacity,
        quoted_venue_fee: venue.quoted_fee,
        previously_paid_venue_fee: venue.previously_paid,
      }),
    });
    alert(`${venue.venue_name} added to database`);
  };

  const inputStyle = { width: "100%", padding: "0.6rem 0.75rem" } as const;
  const labelStyle = { fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: 4, display: "block" as const, textTransform: "uppercase" as const, letterSpacing: "0.05em", fontWeight: 600 };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem", maxWidth: 1100 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.25rem" }}>Booking Agent</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1.5rem" }}>
          AI-powered event planning. Describe your event and get two financial plans: Momentum/Upside and Capital Preservation.
        </p>

        {/* Intake Form (always visible at top) */}
        <div className="card" style={{ marginBottom: "1.5rem", position: "sticky", top: 16, zIndex: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "0.75rem", alignItems: "end" }}>
            <div>
              <label style={labelStyle}>Genre</label>
              <input style={inputStyle} value={params.genre} onChange={e => setParams({ ...params, genre: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>City / Market</label>
              <input style={inputStyle} placeholder="e.g. Atlanta" value={params.city} onChange={e => setParams({ ...params, city: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Budget ($)</label>
              <input type="number" style={inputStyle} placeholder="25000" value={params.budget} onChange={e => setParams({ ...params, budget: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Capacity</label>
              <select style={inputStyle} value={params.capacity} onChange={e => setParams({ ...params, capacity: e.target.value })}>
                <option value="">Select</option>
                {CAPACITY_RANGES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Ticket Price ($)</label>
              <input type="number" style={inputStyle} placeholder="35" value={params.ticket_price} onChange={e => setParams({ ...params, ticket_price: e.target.value })} />
            </div>
            <button className="btn-primary" onClick={runAgent} disabled={loading} style={{ height: 40 }}>
              {loading ? "Analyzing..." : "Run Agent"}
            </button>
          </div>
        </div>

        {/* Results below chat */}
        {result && step === "results" && (
          <div>
            {/* Brief Summary */}
            <div className="card" style={{ marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.75rem" }}>Event Brief Summary</h2>
              <div style={{ display: "flex", gap: "2rem", fontSize: "0.85rem" }}>
                {Object.entries(result.brief_summary).map(([k, v]) => (
                  <div key={k}>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.65rem", textTransform: "uppercase" }}>{k.replace(/_/g, " ")}</div>
                    <div style={{ fontWeight: 600 }}>{v as string}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Observed Facts */}
            <div className="card" style={{ marginBottom: "1rem", borderLeft: "3px solid var(--accent-blue)" }}>
              <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Observed Facts</h3>
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                {result.observed_facts.artists_in_db} artists in database • {result.observed_facts.venues_in_db} venues in database • {result.observed_facts.historical_comps} historical comps available
              </div>
            </div>

            {/* Two Plans Side by Side */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
              {[result.aggressive_plan, result.conservative_plan].map((plan: any) => {
                const isAggressive = plan.label.includes("Momentum");
                return (
                  <div key={plan.label} className="card" style={{ borderTop: `3px solid ${isAggressive ? "var(--accent-green)" : "var(--accent-orange)"}` }}>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>{plan.label}</h3>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.8rem" }}>
                      {[
                        ["Ticket Price", fmt(plan.recommended_ticket_price || plan.ticket_price)],
                        ["Attendance", `${plan.tickets_sold} (${Math.round(plan.attendance_pct * 100)}%)`],
                        ["Gross Revenue", fmt(plan.gross_revenue)],
                        ["Artist Fee", fmt(plan.artist_fee)],
                        ["Venue Fee", fmt(plan.venue_fee)],
                        ["Production", fmt(plan.production_cost)],
                        ["Marketing", fmt(plan.marketing_spend)],
                        ["Total Expenses", fmt(plan.total_expenses)],
                      ].map(([l, v]) => (
                        <div key={l as string}>
                          <div style={{ color: "var(--text-muted)", fontSize: "0.65rem", textTransform: "uppercase" }}>{l}</div>
                          <div style={{ fontWeight: 500 }}>{v}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ marginTop: "1rem", padding: "0.75rem", background: "var(--bg-primary)", borderRadius: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                        <div>
                          <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Net Revenue</div>
                          <div style={{ fontSize: "1.2rem", fontWeight: 700, color: plan.net_revenue >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                            {fmt(plan.net_revenue)}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Margin</div>
                          <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{plan.margin_pct}%</div>
                        </div>
                        <div>
                          <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Breakeven</div>
                          <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{plan.breakeven_attendance} tix</div>
                        </div>
                      </div>
                      <span className={`badge ${plan.risk_level === "low" ? "badge-sustained" : plan.risk_level === "medium" ? "badge-cyan" : "badge-spike"}`}>
                        {plan.risk_level} risk
                      </span>
                    </div>

                    {plan.assumptions?.length > 0 && (
                      <div style={{ marginTop: "0.75rem" }}>
                        <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 4 }}>Assumptions</div>
                        {plan.assumptions.map((a: string, i: number) => (
                          <div key={i} style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginBottom: 2 }}>• {a}</div>
                        ))}
                      </div>
                    )}
                    {plan.warnings?.filter(Boolean).length > 0 && (
                      <div style={{ marginTop: "0.75rem" }}>
                        <div style={{ fontSize: "0.65rem", color: "var(--accent-orange)", textTransform: "uppercase", marginBottom: 4 }}>Warnings</div>
                        {plan.warnings.filter(Boolean).map((w: string, i: number) => (
                          <div key={i} style={{ fontSize: "0.7rem", color: "var(--accent-orange)", marginBottom: 2 }}>⚠ {w}</div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Recommended Artists */}
            <div className="card" style={{ marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.75rem" }}>Recommended Artists</h3>
              {result.aggressive_plan?.recommended_artists?.map((a: any, i: number) => (
                <div key={i} style={{ padding: "0.75rem 0", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontWeight: 600 }}>{a.artist_name}</span>
                      <span className={`badge ${a.confidence === "high" ? "badge-sustained" : a.confidence === "medium" ? "badge-cyan" : "badge-purple"}`}>
                        {a.confidence}
                      </span>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Fit: {a.fit_score}/100</span>
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: 2 }}>
                      {a.why_fits?.join(" • ")}
                    </div>
                    <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: 2 }}>
                      Source: {a.source?.replace("_", " ")} | {a.lifecycle} | {a.spotify_listeners?.toLocaleString()} monthly listeners
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {a.quoted_price && <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>{fmt(a.quoted_price)}</span>}
                    <button className="btn-primary" style={{ fontSize: "0.7rem" }} onClick={() => createOffer(a, result.aggressive_plan?.recommended_venues?.[0], result.aggressive_plan)}>Offer</button>
                    <button className="btn-secondary" style={{ fontSize: "0.7rem" }} onClick={() => saveArtistToDb(a)}>+ DB</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Recommended Venues */}
            <div className="card" style={{ marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.75rem" }}>Recommended Venues</h3>
              {result.aggressive_plan?.recommended_venues?.map((v: any, i: number) => (
                <div key={i} style={{ padding: "0.75rem 0", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>{v.venue_name}</span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginLeft: 8 }}>{v.city}, {v.state} • {v.capacity} cap</span>
                    <span className={`badge ${v.confidence === "high" ? "badge-sustained" : "badge-cyan"}`} style={{ marginLeft: 8 }}>{v.confidence}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {v.quoted_fee && <span style={{ fontSize: "0.8rem" }}>Fee: {fmt(v.quoted_fee)}</span>}
                    <button className="btn-secondary" style={{ fontSize: "0.7rem" }} onClick={() => saveVenueToDb(v)}>+ DB</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Historical Comps */}
            {result.historical_comps?.length > 0 && (
              <div className="card" style={{ marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.75rem" }}>Historical Comps</h3>
                <table>
                  <thead><tr><th>Event</th><th>Venue</th><th>City</th><th>Gross</th><th>Net</th></tr></thead>
                  <tbody>
                    {result.historical_comps.map((c: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 500 }}>{c.event_name}</td>
                        <td>{c.venue}</td>
                        <td>{c.city}</td>
                        <td>{fmt(c.gross)}</td>
                        <td style={{ color: (c.net || 0) >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>{fmt(c.net)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Next Best Actions */}
            <div className="card">
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.75rem" }}>Next Best Actions</h3>
              {result.aggressive_plan?.next_actions?.map((a: string, i: number) => (
                <div key={i} style={{ padding: "0.4rem 0", fontSize: "0.85rem", color: "var(--text-secondary)", borderBottom: "1px solid rgba(42,42,58,0.3)" }}>
                  <span style={{ color: "var(--accent-purple)", fontWeight: 600, marginRight: 8 }}>{i + 1}.</span>{a}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
