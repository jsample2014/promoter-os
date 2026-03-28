"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

export default function ArtistProfile() {
  const { id } = useParams();
  const router = useRouter();
  const [artist, setArtist] = useState<any>(null);
  const [feeForm, setFeeForm] = useState({ price_type: "quoted", amount: "", source_of_quote: "", notes: "" });
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    fetch(`/api/artists/${id}`).then(r => r.json()).then(setArtist);
  }, [id]);

  if (!artist) return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading...</p>
      </main>
    </div>
  );

  const logFee = async () => {
    if (!feeForm.amount) return;
    await fetch("/api/fee-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "artist", artist_id: artist.id, artist_name: artist.artist_name,
        price_type: feeForm.price_type, amount: parseFloat(feeForm.amount),
        source_of_quote: feeForm.source_of_quote, notes: feeForm.notes,
      }),
    });
    setFeeForm({ price_type: "quoted", amount: "", source_of_quote: "", notes: "" });
    const updated = await fetch(`/api/artists/${id}`).then(r => r.json());
    setArtist(updated);
  };

  const deleteArtist = async () => {
    if (!confirm(`Delete ${artist.artist_name} and all related data?`)) return;
    await fetch(`/api/artists/${id}`, { method: "DELETE" });
    router.push("/database");
  };

  const startEditing = () => {
    setEditForm({
      artist_name: artist.artist_name || "", genre: artist.genre || "", home_market: artist.home_market || "",
      quoted_price: artist.quoted_price || "", previously_paid_price: artist.previously_paid_price || "",
      spotify_monthly_listeners: artist.spotify_monthly_listeners || "", spotify_url: artist.spotify_url || "",
      instagram_url: artist.instagram_url || "", youtube_url: artist.youtube_url || "",
      tiktok_url: artist.tiktok_url || "", x_url: artist.x_url || "", notes: artist.notes || "",
      booking_status: artist.booking_status || "new_lead", contact_email: artist.contact_email || "",
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    await fetch(`/api/artists/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editForm,
        quoted_price: editForm.quoted_price ? parseFloat(editForm.quoted_price) : null,
        previously_paid_price: editForm.previously_paid_price ? parseFloat(editForm.previously_paid_price) : null,
        spotify_monthly_listeners: editForm.spotify_monthly_listeners ? parseInt(editForm.spotify_monthly_listeners) : null,
      }),
    });
    setEditing(false);
    const updated = await fetch(`/api/artists/${id}`).then(r => r.json());
    setArtist(updated);
  };

  const links = [
    artist.spotify_url && { label: "Spotify", url: artist.spotify_url },
    artist.instagram_url && { label: "Instagram", url: artist.instagram_url },
    artist.youtube_url && { label: "YouTube", url: artist.youtube_url },
    artist.tiktok_url && { label: "TikTok", url: artist.tiktok_url },
    artist.x_url && { label: "X", url: artist.x_url },
  ].filter(Boolean) as { label: string; url: string }[];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem", maxWidth: 1000 }}>
        <Link href="/database" style={{ color: "var(--text-muted)", fontSize: "0.75rem", textDecoration: "none" }}>← Database</Link>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: 8, marginBottom: "1.5rem" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>{artist.artist_name}</h1>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <span className="badge badge-purple">{artist.genre}</span>
              {artist.home_market && <span className="badge badge-cyan">{artist.home_market}</span>}
              <span className="badge badge-blue">{artist.lifecycle_stage || "Unknown"}</span>
              <span className={`badge ${artist.booking_status === "booked_before" ? "badge-sustained" : "badge-purple"}`}>
                {artist.booking_status?.replace(/_/g, " ")}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div style={{ textAlign: "right", marginRight: 12 }}>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Confidence</div>
              <span className={`badge ${artist.source_confidence === "high" ? "badge-sustained" : artist.source_confidence === "medium" ? "badge-cyan" : "badge-spike"}`}>
                {artist.source_confidence}
              </span>
            </div>
            <button className="btn-secondary" onClick={startEditing} style={{ fontSize: "0.8rem" }}>Edit</button>
            <button onClick={deleteArtist} style={{ fontSize: "0.8rem", padding: "0.4rem 0.75rem", background: "rgba(239,68,68,0.1)", color: "var(--accent-red)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, cursor: "pointer" }}>Delete</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
          {/* Scores */}
          <div className="card">
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Scores</h3>
            {[
              { label: "Momentum", value: artist.overall_rising_score || 0, color: "var(--accent-purple)" },
              { label: "Booking Readiness", value: artist.booking_readiness_score || 0, color: "var(--accent-cyan)" },
              { label: "Streaming", value: artist.streaming_momentum_score || 0, color: "var(--accent-blue)" },
              { label: "Social Growth", value: artist.social_growth_score || 0, color: "var(--accent-green)" },
              { label: "Live Activity", value: artist.live_activity_score || 0, color: "var(--accent-orange)" },
            ].map(s => (
              <div key={s.label} style={{ marginBottom: "0.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: 2 }}>
                  <span style={{ color: "var(--text-secondary)" }}>{s.label}</span>
                  <span style={{ fontWeight: 600 }}>{Math.round(s.value)}</span>
                </div>
                <div style={{ height: 6, background: "var(--bg-primary)", borderRadius: 3 }}>
                  <div style={{ width: `${Math.min(100, s.value)}%`, height: "100%", background: s.color, borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>

          {/* Pricing */}
          <div className="card">
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Pricing</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
              <div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase" }}>Quoted Price</div>
                <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{fmt(artist.quoted_price)}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase" }}>Previously Paid</div>
                <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{fmt(artist.previously_paid_price)}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase" }}>Spotify Listeners</div>
                <div style={{ fontWeight: 600 }}>{(artist.spotify_monthly_listeners || 0).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Links */}
        {links.length > 0 && (
          <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem" }}>
            {links.map(l => (
              <a key={l.label} href={l.url} target="_blank" rel="noopener" className="btn-secondary" style={{ fontSize: "0.8rem", textDecoration: "none" }}>
                {l.label} ↗
              </a>
            ))}
          </div>
        )}

        {/* Fee History */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Fee History</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: "1rem", alignItems: "end" }}>
            <select value={feeForm.price_type} onChange={e => setFeeForm({ ...feeForm, price_type: e.target.value })} style={{ padding: "0.5rem" }}>
              <option value="quoted">Quoted</option>
              <option value="offered">Offered</option>
              <option value="paid">Paid</option>
            </select>
            <input type="number" placeholder="Amount" value={feeForm.amount} onChange={e => setFeeForm({ ...feeForm, amount: e.target.value })} style={{ width: 120 }} />
            <input placeholder="Source" value={feeForm.source_of_quote} onChange={e => setFeeForm({ ...feeForm, source_of_quote: e.target.value })} style={{ width: 150 }} />
            <input placeholder="Notes" value={feeForm.notes} onChange={e => setFeeForm({ ...feeForm, notes: e.target.value })} style={{ flex: 1 }} />
            <button className="btn-primary" onClick={logFee}>Log</button>
          </div>
          {artist.fee_history?.length > 0 ? (
            <table>
              <thead><tr><th>Type</th><th>Amount</th><th>Date</th><th>Source</th><th>Notes</th></tr></thead>
              <tbody>
                {artist.fee_history.map((f: any) => (
                  <tr key={f.id}>
                    <td><span className={`badge ${f.price_type === "paid" ? "badge-sustained" : f.price_type === "offered" ? "badge-cyan" : "badge-purple"}`}>{f.price_type}</span></td>
                    <td style={{ fontWeight: 600 }}>{fmt(f.amount)}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{f.date_logged}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{f.source_of_quote || "—"}</td>
                    <td style={{ color: "var(--text-muted)" }}>{f.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No fee history recorded.</p>
          )}
        </div>

        {/* Linked Events */}
        {artist.events?.length > 0 && (
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Linked Events</h3>
            {artist.events.map((e: any) => (
              <Link key={e.id} href={`/events/${e.id}`} style={{ textDecoration: "none" }}>
                <div style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)", fontSize: "0.85rem" }}>
                  <span style={{ fontWeight: 500, color: "var(--text-primary)" }}>{e.event_name}</span>
                  <span style={{ color: "var(--text-secondary)", marginLeft: 8 }}>{e.target_date || "TBD"} • {e.city || "TBD"}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Notes */}
        {artist.notes && (
          <div className="card">
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Notes</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>{artist.notes}</p>
          </div>
        )}
        {editing && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div className="card" style={{ width: 600, maxHeight: "80vh", overflow: "auto" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Edit Artist</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                {[
                  ["artist_name", "Name", "text"], ["genre", "Genre", "text"], ["home_market", "Market", "text"],
                  ["booking_status", "Status", "text"], ["contact_email", "Contact Email", "email"],
                  ["quoted_price", "Quoted Price ($)", "number"], ["previously_paid_price", "Paid Price ($)", "number"],
                  ["spotify_monthly_listeners", "Spotify Listeners", "number"], ["spotify_url", "Spotify URL", "text"],
                  ["instagram_url", "Instagram URL", "text"], ["youtube_url", "YouTube URL", "text"],
                  ["tiktok_url", "TikTok URL", "text"], ["x_url", "X URL", "text"],
                ].map(([key, label, type]) => (
                  <div key={key as string}>
                    <label style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: 4 }}>{label}</label>
                    <input type={type as string} value={editForm[key as string] || ""} onChange={e => setEditForm({ ...editForm, [key as string]: e.target.value })} style={{ width: "100%", padding: "0.5rem 0.75rem" }} />
                  </div>
                ))}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: 4 }}>Notes</label>
                  <textarea value={editForm.notes || ""} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} style={{ width: "100%", padding: "0.5rem 0.75rem", minHeight: 60 }} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: "1rem", justifyContent: "flex-end" }}>
                <button className="btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                <button className="btn-primary" onClick={saveEdit}>Save Changes</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
