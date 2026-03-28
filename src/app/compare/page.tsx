"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

function ScoreBar({ value, color = "var(--accent-purple)" }: { value: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ flex: 1, height: 6, background: "var(--bg-primary)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(100, value)}%`, height: "100%", background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: "0.8rem", fontWeight: 600, minWidth: 25 }}>{Math.round(value)}</span>
    </div>
  );
}

export default function ComparePage() {
  const [mode, setMode] = useState<"artists" | "venues">("artists");
  const [allArtists, setAllArtists] = useState<any[]>([]);
  const [allVenues, setAllVenues] = useState<any[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/artists").then(r => r.json()).then(setAllArtists);
    fetch("/api/venues").then(r => r.json()).then(setAllVenues);
  }, []);

  useEffect(() => { setSelected([]); setItems([]); setSearch(""); }, [mode]);

  const pool = mode === "artists" ? allArtists : allVenues;
  const nameKey = mode === "artists" ? "artist_name" : "venue_name";
  const filtered = pool.filter((p: any) => p[nameKey].toLowerCase().includes(search.toLowerCase()));

  const addToCompare = async (id: number) => {
    if (selected.includes(id) || selected.length >= 4) return;
    setSelected(prev => [...prev, id]);
    const res = await fetch(`/api/${mode}/${id}`).then(r => r.json());
    setItems(prev => [...prev, res]);
  };

  const removeFromCompare = (id: number) => {
    setSelected(selected.filter(s => s !== id));
    setItems(items.filter(i => i.id !== id));
  };

  const labelStyle = { fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" as const, letterSpacing: "0.05em", fontWeight: 600 };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.25rem" }}>Compare</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "1.5rem" }}>Side-by-side comparison to help you decide who to book</p>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 0, border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
            <button onClick={() => setMode("artists")} style={{
              padding: "0.5rem 1.25rem", border: "none", cursor: "pointer", fontSize: "0.85rem", fontWeight: 500,
              background: mode === "artists" ? "var(--accent-purple)" : "var(--bg-card)", color: mode === "artists" ? "white" : "var(--text-secondary)",
            }}>Artists</button>
            <button onClick={() => setMode("venues")} style={{
              padding: "0.5rem 1.25rem", border: "none", cursor: "pointer", fontSize: "0.85rem", fontWeight: 500,
              background: mode === "venues" ? "var(--accent-purple)" : "var(--bg-card)", color: mode === "venues" ? "white" : "var(--text-secondary)",
            }}>Venues</button>
          </div>
          <input placeholder={`Search ${mode}...`} value={search} onChange={e => setSearch(e.target.value)} style={{ width: 250 }} />
          <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{selected.length}/4 selected</span>
        </div>

        {/* Picker */}
        {selected.length < 4 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: "1.5rem" }}>
            {filtered.slice(0, 20).map((p: any) => (
              <button key={p.id} onClick={() => addToCompare(p.id)} disabled={selected.includes(p.id)} style={{
                padding: "0.35rem 0.75rem", borderRadius: 8, border: "1px solid var(--border)", cursor: "pointer",
                background: selected.includes(p.id) ? "var(--accent-purple)" : "var(--bg-card)",
                color: selected.includes(p.id) ? "white" : "var(--text-primary)", fontSize: "0.8rem",
                opacity: selected.includes(p.id) ? 0.5 : 1,
              }}>
                {p[nameKey]}
              </button>
            ))}
            {filtered.length > 20 && <span style={{ color: "var(--text-muted)", fontSize: "0.8rem", alignSelf: "center" }}>+{filtered.length - 20} more</span>}
          </div>
        )}

        {/* Comparison Table */}
        {items.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: "1rem" }}>
            {items.map((item: any) => (
              <div key={item.id} className="card" style={{ position: "relative" }}>
                <button onClick={() => removeFromCompare(item.id)} style={{
                  position: "absolute", top: 8, right: 8, background: "none", border: "none",
                  color: "var(--accent-red)", cursor: "pointer", fontSize: "1rem",
                }}>x</button>

                {mode === "artists" ? (
                  <>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 4 }}>{item.artist_name}</h3>
                    <div style={{ display: "flex", gap: 6, marginBottom: "1rem", flexWrap: "wrap" }}>
                      <span className="badge badge-purple">{item.genre}</span>
                      {item.home_market && <span className="badge badge-cyan">{item.home_market}</span>}
                      <span className="badge badge-blue">{item.lifecycle_stage || "—"}</span>
                    </div>

                    <div style={{ marginBottom: "1rem" }}>
                      <div style={labelStyle}>Momentum</div>
                      <ScoreBar value={item.overall_rising_score || 0} />
                    </div>
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={labelStyle}>Booking Readiness</div>
                      <ScoreBar value={item.booking_readiness_score || 0} color="var(--accent-cyan)" />
                    </div>
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={labelStyle}>Streaming</div>
                      <ScoreBar value={item.streaming_momentum_score || 0} color="var(--accent-blue)" />
                    </div>
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={labelStyle}>Social Growth</div>
                      <ScoreBar value={item.social_growth_score || 0} color="var(--accent-green)" />
                    </div>
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={labelStyle}>Live Activity</div>
                      <ScoreBar value={item.live_activity_score || 0} color="var(--accent-orange)" />
                    </div>

                    <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                      <div><div style={labelStyle}>Quoted</div><div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{fmt(item.quoted_price)}</div></div>
                      <div><div style={labelStyle}>Paid</div><div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{fmt(item.previously_paid_price)}</div></div>
                      <div><div style={labelStyle}>Spotify</div><div style={{ fontWeight: 600 }}>{(item.spotify_monthly_listeners || 0).toLocaleString()}</div></div>
                      <div><div style={labelStyle}>Status</div><div><span className="badge badge-purple">{item.booking_status?.replace(/_/g, " ")}</span></div></div>
                    </div>

                    {item.fee_history?.length > 0 && (
                      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.75rem" }}>
                        <div style={labelStyle}>Fee History ({item.fee_history.length})</div>
                        {item.fee_history.slice(0, 3).map((f: any) => (
                          <div key={f.id} style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 2 }}>
                            {f.price_type}: {fmt(f.amount)} ({f.date_logged})
                          </div>
                        ))}
                      </div>
                    )}

                    {item.events?.length > 0 && (
                      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.75rem" }}>
                        <div style={labelStyle}>Past Events ({item.events.length})</div>
                        {item.events.slice(0, 3).map((e: any) => (
                          <div key={e.id} style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 2 }}>{e.event_name}</div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 4 }}>{item.venue_name}</h3>
                    <div style={{ display: "flex", gap: 6, marginBottom: "1rem", flexWrap: "wrap" }}>
                      <span className="badge badge-purple">{item.capacity || "?"} cap</span>
                      <span className="badge badge-cyan">{item.city}, {item.state}</span>
                      {item.genre_fit && <span className="badge badge-blue">{item.genre_fit}</span>}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                      <div><div style={labelStyle}>Quoted Fee</div><div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{fmt(item.quoted_venue_fee)}</div></div>
                      <div><div style={labelStyle}>Paid Fee</div><div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{fmt(item.previously_paid_venue_fee)}</div></div>
                      <div><div style={labelStyle}>Type</div><div style={{ fontWeight: 500, fontSize: "0.85rem" }}>{item.venue_type || "—"}</div></div>
                      <div><div style={labelStyle}>Market</div><div style={{ fontWeight: 500, fontSize: "0.85rem" }}>{item.market || item.city || "—"}</div></div>
                      <div><div style={labelStyle}>Contact</div><div style={{ fontWeight: 500, fontSize: "0.85rem" }}>{item.contact_email || "—"}</div></div>
                      <div><div style={labelStyle}>Talent Buyer</div><div style={{ fontWeight: 500, fontSize: "0.85rem" }}>{item.talent_buyer_name || "—"}</div></div>
                      <div><div style={labelStyle}>Status</div><div><span className="badge badge-purple">{item.booking_status?.replace(/_/g, " ")}</span></div></div>
                      <div><div style={labelStyle}>Confidence</div><div><span className={`badge ${item.source_confidence === "high" ? "badge-sustained" : "badge-cyan"}`}>{item.source_confidence}</span></div></div>
                    </div>

                    {item.fee_history?.length > 0 && (
                      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.75rem" }}>
                        <div style={labelStyle}>Fee History ({item.fee_history.length})</div>
                        {item.fee_history.slice(0, 3).map((f: any) => (
                          <div key={f.id} style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 2 }}>
                            {f.fee_type}: {fmt(f.amount)} ({f.date_logged})
                          </div>
                        ))}
                      </div>
                    )}

                    {item.events?.length > 0 && (
                      <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", marginTop: "0.75rem" }}>
                        <div style={labelStyle}>Linked Events ({item.events.length})</div>
                        {item.events.slice(0, 3).map((e: any) => (
                          <div key={e.id} style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 2 }}>{e.event_name}</div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {items.length === 0 && (
          <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
            <p style={{ color: "var(--text-muted)" }}>Select {mode} above to start comparing</p>
          </div>
        )}
      </main>
    </div>
  );
}
