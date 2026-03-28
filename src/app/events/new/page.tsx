"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Sidebar from "@/components/Sidebar";

const CAPACITY_RANGES = ["200-400", "400-600", "500-750", "750-1000", "1000-1500", "1500-2500", "2500-5000"];

export default function NewEventPage() {
  return (
    <Suspense fallback={<div style={{ display: "flex", minHeight: "100vh" }}><Sidebar /><main style={{ marginLeft: 240, padding: "2rem" }}><p>Loading...</p></main></div>}>
      <NewEvent />
    </Suspense>
  );
}

function NewEvent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillDate = searchParams.get("date") || "";

  const [form, setForm] = useState({
    event_name: "",
    venue_name: "",
    venue_fee: "",
    venue_contact_email: "",
    city: "",
    state: "",
    target_date: prefillDate,
    event_type: "concert",
    genre: "hip-hop",
    target_capacity: "",
    ticket_price: "",
    total_budget: "",
    notes: "",
  });

  const [artists, setArtists] = useState([
    { artist_name: "", artist_fee: "", artist_contact_email: "", role: "headliner" },
  ]);

  const [submitting, setSubmitting] = useState(false);

  const addArtist = () => setArtists([...artists, { artist_name: "", artist_fee: "", artist_contact_email: "", role: "support" }]);
  const removeArtist = (i: number) => setArtists(artists.filter((_, idx) => idx !== i));
  const updateArtist = (i: number, field: string, value: string) => {
    const updated = [...artists];
    (updated[i] as any)[field] = value;
    setArtists(updated);
  };

  const handleSubmit = async () => {
    if (!form.event_name || !form.venue_name || !artists[0]?.artist_name) {
      alert("Event name, venue name, and at least one artist are required.");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        venue_fee: form.venue_fee ? parseFloat(form.venue_fee) : null,
        ticket_price: form.ticket_price ? parseFloat(form.ticket_price) : null,
        total_budget: form.total_budget ? parseFloat(form.total_budget) : null,
        artists: artists.filter(a => a.artist_name).map(a => ({
          ...a,
          artist_fee: a.artist_fee ? parseFloat(a.artist_fee) : null,
        })),
      }),
    });
    const data = await res.json();
    router.push(`/events/${data.id}`);
  };

  const inputStyle = { width: "100%", padding: "0.6rem 0.75rem" } as const;
  const labelStyle = { fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: 4, display: "block", textTransform: "uppercase" as const, letterSpacing: "0.05em", fontWeight: 600 };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem", maxWidth: 900 }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>New Event</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "2rem" }}>Create a new event brief. Required fields marked with *</p>

        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem" }}>Event Details</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Event Name *</label>
              <input style={inputStyle} placeholder="e.g. Box Boys Fest LA" value={form.event_name} onChange={e => setForm({ ...form, event_name: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Target Date</label>
              <input type="date" style={inputStyle} value={form.target_date} onChange={e => setForm({ ...form, target_date: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Event Type</label>
              <select style={inputStyle} value={form.event_type} onChange={e => setForm({ ...form, event_type: e.target.value })}>
                <option value="concert">Concert</option>
                <option value="showcase">Showcase</option>
                <option value="cultural_activation">Cultural Activation</option>
                <option value="branded_event">Branded Event</option>
                <option value="festival">Festival</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Genre</label>
              <input style={inputStyle} value={form.genre} onChange={e => setForm({ ...form, genre: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>City</label>
              <input style={inputStyle} placeholder="e.g. Los Angeles" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>State</label>
              <input style={inputStyle} placeholder="e.g. CA" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Target Capacity</label>
              <select style={inputStyle} value={form.target_capacity} onChange={e => setForm({ ...form, target_capacity: e.target.value })}>
                <option value="">Select range</option>
                {CAPACITY_RANGES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Ticket Price ($)</label>
              <input type="number" style={inputStyle} placeholder="35" value={form.ticket_price} onChange={e => setForm({ ...form, ticket_price: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Total Budget ($)</label>
              <input type="number" style={inputStyle} value={form.total_budget} onChange={e => setForm({ ...form, total_budget: e.target.value })} />
            </div>
          </div>
        </div>

        {/* Venue */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem" }}>Venue *</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={labelStyle}>Venue Name *</label>
              <input style={inputStyle} placeholder="e.g. The Fonda Theatre" value={form.venue_name} onChange={e => setForm({ ...form, venue_name: e.target.value })} />
            </div>
            <div>
              <label style={labelStyle}>Venue Fee ($)</label>
              <input type="number" style={inputStyle} value={form.venue_fee} onChange={e => setForm({ ...form, venue_fee: e.target.value })} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Venue Contact Email *</label>
              <input type="email" style={inputStyle} placeholder="venue@example.com" value={form.venue_contact_email} onChange={e => setForm({ ...form, venue_contact_email: e.target.value })} />
            </div>
          </div>
        </div>

        {/* Artists */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Artists *</h2>
            <button className="btn-secondary" onClick={addArtist} style={{ fontSize: "0.8rem" }}>+ Add Artist</button>
          </div>
          {artists.map((a, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 2fr 1fr auto", gap: "0.75rem", alignItems: "end", marginBottom: "0.75rem" }}>
              <div>
                <label style={labelStyle}>Artist Name *</label>
                <input style={inputStyle} placeholder="Artist name" value={a.artist_name} onChange={e => updateArtist(i, "artist_name", e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Fee ($)</label>
                <input type="number" style={inputStyle} value={a.artist_fee} onChange={e => updateArtist(i, "artist_fee", e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Contact Email</label>
                <input type="email" style={inputStyle} value={a.artist_contact_email} onChange={e => updateArtist(i, "artist_contact_email", e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Role</label>
                <select style={inputStyle} value={a.role} onChange={e => updateArtist(i, "role", e.target.value)}>
                  <option value="headliner">Headliner</option>
                  <option value="co-headliner">Co-Headliner</option>
                  <option value="support">Support</option>
                  <option value="opener">Opener</option>
                  <option value="special_guest">Special Guest</option>
                </select>
              </div>
              {i > 0 && (
                <button onClick={() => removeArtist(i)} style={{ background: "none", border: "none", color: "var(--accent-red)", cursor: "pointer", fontSize: "1.2rem", padding: "0.5rem" }}>×</button>
              )}
            </div>
          ))}
        </div>

        {/* Notes */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <label style={labelStyle}>Notes</label>
          <textarea style={{ ...inputStyle, minHeight: 80 }} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>

        <div style={{ display: "flex", gap: "1rem" }}>
          <button className="btn-primary" onClick={handleSubmit} disabled={submitting} style={{ opacity: submitting ? 0.6 : 1 }}>
            {submitting ? "Creating..." : "Create Event"}
          </button>
          <button className="btn-secondary" onClick={() => router.back()}>Cancel</button>
        </div>
      </main>
    </div>
  );
}
