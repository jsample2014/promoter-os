"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

const EMPTY = {
  event_name: "", venue_name: "", artist_name: "", city: "", event_date: "", deal_type: "guarantee",
  ticket_price: "", target_capacity: "", tickets_sold: "",
  gross_revenue: "", total_expenses: "", net_profit: "",
  venue_fee_projected: "", venue_fee_actual: "",
  artist_fee_projected: "", artist_fee_actual: "",
  marketing_spend: "", production_cost: "",
  what_worked: "", what_failed: "", notes: "",
};

export default function SettlementsPage() {
  const [settlements, setSettlements] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [linkedEventId, setLinkedEventId] = useState("");

  useEffect(() => {
    fetch("/api/event-memory").then(r => r.json()).then(setSettlements);
    fetch("/api/events").then(r => r.json()).then(setEvents);
  }, []);

  const linkEvent = (eventId: string) => {
    setLinkedEventId(eventId);
    if (eventId) {
      const ev = events.find((e: any) => String(e.id) === eventId);
      if (ev) {
        setForm(f => ({
          ...f,
          event_name: ev.event_name || "",
          venue_name: ev.venue_name || "",
          city: ev.city || "",
          event_date: ev.target_date || "",
          ticket_price: ev.ticket_price ? String(ev.ticket_price) : "",
          target_capacity: ev.target_capacity || "",
          venue_fee_projected: ev.venue_fee ? String(ev.venue_fee) : "",
        }));
      }
    }
  };

  const submit = async () => {
    if (!form.event_name) return alert("Event name is required");
    const payload: any = { ...form, event_id: linkedEventId ? parseInt(linkedEventId) : null };
    for (const k of ["ticket_price", "target_capacity", "tickets_sold", "gross_revenue", "total_expenses", "net_profit",
      "venue_fee_projected", "venue_fee_actual", "artist_fee_projected", "artist_fee_actual", "marketing_spend", "production_cost"]) {
      payload[k] = payload[k] ? parseFloat(payload[k]) : null;
    }
    await fetch("/api/event-memory", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    if (linkedEventId) {
      await fetch(`/api/events/${linkedEventId}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });
    }
    setForm({ ...EMPTY });
    setLinkedEventId("");
    setShowForm(false);
    fetch("/api/event-memory").then(r => r.json()).then(setSettlements);
  };

  const inputStyle = { width: "100%", padding: "0.5rem 0.75rem" } as const;
  const labelStyle = { fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase" as const, letterSpacing: "0.05em", fontWeight: 600, display: "block" as const, marginBottom: 3 };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem", maxWidth: 1100 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Settlements</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Log show outcomes and build your historical database</p>
          </div>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "+ Log Settlement"}
          </button>
        </div>

        {showForm && (
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem" }}>New Settlement</h2>

            <div style={{ marginBottom: "1rem" }}>
              <label style={labelStyle}>Link to Existing Event</label>
              <select style={inputStyle} value={linkedEventId} onChange={e => linkEvent(e.target.value)}>
                <option value="">None — standalone entry</option>
                {events.filter((e: any) => e.status !== "completed").map((e: any) => (
                  <option key={e.id} value={e.id}>{e.event_name} ({e.target_date || "TBD"})</option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
              <div><label style={labelStyle}>Event Name *</label><input style={inputStyle} value={form.event_name} onChange={e => setForm({ ...form, event_name: e.target.value })} /></div>
              <div><label style={labelStyle}>Venue</label><input style={inputStyle} value={form.venue_name} onChange={e => setForm({ ...form, venue_name: e.target.value })} /></div>
              <div><label style={labelStyle}>Artist</label><input style={inputStyle} value={form.artist_name} onChange={e => setForm({ ...form, artist_name: e.target.value })} /></div>
              <div><label style={labelStyle}>City</label><input style={inputStyle} value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} /></div>
              <div><label style={labelStyle}>Event Date</label><input type="date" style={inputStyle} value={form.event_date} onChange={e => setForm({ ...form, event_date: e.target.value })} /></div>
              <div>
                <label style={labelStyle}>Deal Type</label>
                <select style={inputStyle} value={form.deal_type} onChange={e => setForm({ ...form, deal_type: e.target.value })}>
                  <option value="guarantee">Guarantee</option>
                  <option value="door_deal">Door Deal</option>
                  <option value="co_promote">Co-Promote</option>
                  <option value="vs_deal">VS Deal (guarantee vs %)</option>
                  <option value="flat_fee">Flat Fee</option>
                </select>
              </div>
            </div>

            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem", marginTop: "0.5rem" }}>Ticket Sales</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
              <div><label style={labelStyle}>Ticket Price ($)</label><input type="number" style={inputStyle} value={form.ticket_price} onChange={e => setForm({ ...form, ticket_price: e.target.value })} /></div>
              <div><label style={labelStyle}>Capacity</label><input style={inputStyle} value={form.target_capacity} onChange={e => setForm({ ...form, target_capacity: e.target.value })} /></div>
              <div><label style={labelStyle}>Tickets Sold</label><input type="number" style={inputStyle} value={form.tickets_sold} onChange={e => setForm({ ...form, tickets_sold: e.target.value })} /></div>
            </div>

            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Financials</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
              <div><label style={labelStyle}>Gross Revenue ($)</label><input type="number" style={inputStyle} value={form.gross_revenue} onChange={e => setForm({ ...form, gross_revenue: e.target.value })} /></div>
              <div><label style={labelStyle}>Total Expenses ($)</label><input type="number" style={inputStyle} value={form.total_expenses} onChange={e => setForm({ ...form, total_expenses: e.target.value })} /></div>
              <div><label style={labelStyle}>Net Profit ($)</label><input type="number" style={inputStyle} value={form.net_profit} onChange={e => setForm({ ...form, net_profit: e.target.value })} /></div>
            </div>

            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Fee Breakdown</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
              <div><label style={labelStyle}>Venue Fee (Projected)</label><input type="number" style={inputStyle} value={form.venue_fee_projected} onChange={e => setForm({ ...form, venue_fee_projected: e.target.value })} /></div>
              <div><label style={labelStyle}>Venue Fee (Actual)</label><input type="number" style={inputStyle} value={form.venue_fee_actual} onChange={e => setForm({ ...form, venue_fee_actual: e.target.value })} /></div>
              <div><label style={labelStyle}>Artist Fee (Projected)</label><input type="number" style={inputStyle} value={form.artist_fee_projected} onChange={e => setForm({ ...form, artist_fee_projected: e.target.value })} /></div>
              <div><label style={labelStyle}>Artist Fee (Actual)</label><input type="number" style={inputStyle} value={form.artist_fee_actual} onChange={e => setForm({ ...form, artist_fee_actual: e.target.value })} /></div>
              <div><label style={labelStyle}>Marketing Spend ($)</label><input type="number" style={inputStyle} value={form.marketing_spend} onChange={e => setForm({ ...form, marketing_spend: e.target.value })} /></div>
              <div><label style={labelStyle}>Production Cost ($)</label><input type="number" style={inputStyle} value={form.production_cost} onChange={e => setForm({ ...form, production_cost: e.target.value })} /></div>
            </div>

            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Learnings</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
              <div><label style={labelStyle}>What Worked</label><textarea style={{ ...inputStyle, minHeight: 60 }} value={form.what_worked} onChange={e => setForm({ ...form, what_worked: e.target.value })} /></div>
              <div><label style={labelStyle}>What Failed</label><textarea style={{ ...inputStyle, minHeight: 60 }} value={form.what_failed} onChange={e => setForm({ ...form, what_failed: e.target.value })} /></div>
            </div>
            <div style={{ marginBottom: "1rem" }}>
              <label style={labelStyle}>Notes</label>
              <textarea style={{ ...inputStyle, minHeight: 40 }} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>

            <button className="btn-primary" onClick={submit}>Save Settlement</button>
          </div>
        )}

        {/* Settlement History */}
        {settlements.length > 0 ? (
          <table>
            <thead>
              <tr><th>Event</th><th>Venue</th><th>City</th><th>Date</th><th>Deal</th><th>Tickets</th><th>Gross</th><th>Net</th><th>Margin</th></tr>
            </thead>
            <tbody>
              {settlements.map((s: any) => {
                const margin = s.gross_revenue ? Math.round((s.net_profit / s.gross_revenue) * 100) : null;
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>
                      {s.event_id ? <Link href={`/events/${s.event_id}`} style={{ color: "var(--text-primary)", textDecoration: "none" }}>{s.event_name}</Link> : s.event_name}
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{s.venue_name || "—"}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{s.city || "—"}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{s.event_date || "—"}</td>
                    <td><span className="badge badge-purple">{s.deal_type || "—"}</span></td>
                    <td>{s.tickets_sold ? `${s.tickets_sold}/${s.target_capacity || "?"}` : "—"}</td>
                    <td style={{ fontWeight: 600 }}>{fmt(s.gross_revenue)}</td>
                    <td style={{ fontWeight: 600, color: (s.net_profit || 0) >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>{fmt(s.net_profit)}</td>
                    <td>{margin != null ? <span className={`badge ${margin >= 10 ? "badge-sustained" : margin >= 0 ? "badge-cyan" : "badge-spike"}`}>{margin}%</span> : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
            <p style={{ color: "var(--text-muted)", marginBottom: "1rem" }}>No settlements logged yet.</p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>Log Your First Settlement</button>
          </div>
        )}
      </main>
    </div>
  );
}
