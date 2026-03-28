"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

export default function VenueProfile() {
  const { id } = useParams();
  const router = useRouter();
  const [venue, setVenue] = useState<any>(null);
  const [feeForm, setFeeForm] = useState({ fee_type: "quoted", amount: "", source_of_quote: "", notes: "" });
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    fetch(`/api/venues/${id}`).then(r => r.json()).then(setVenue);
  }, [id]);

  if (!venue) return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading...</p>
      </main>
    </div>
  );

  const deleteVenue = async () => {
    if (!confirm(`Delete ${venue.venue_name} and all related data?`)) return;
    await fetch(`/api/venues/${id}`, { method: "DELETE" });
    router.push("/database");
  };

  const startEditing = () => {
    setEditForm({
      venue_name: venue.venue_name || "", city: venue.city || "", state: venue.state || "",
      capacity: venue.capacity || "", venue_type: venue.venue_type || "", genre_fit: venue.genre_fit || "",
      contact_email: venue.contact_email || "", talent_buyer_name: venue.talent_buyer_name || "",
      quoted_venue_fee: venue.quoted_venue_fee || "", website: venue.website || "", notes: venue.notes || "",
      booking_status: venue.booking_status || "new_lead",
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    await fetch(`/api/venues/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editForm,
        capacity: editForm.capacity ? parseInt(editForm.capacity) : null,
        quoted_venue_fee: editForm.quoted_venue_fee ? parseFloat(editForm.quoted_venue_fee) : null,
      }),
    });
    setEditing(false);
    const updated = await fetch(`/api/venues/${id}`).then(r => r.json());
    setVenue(updated);
  };

  const logFee = async () => {
    if (!feeForm.amount) return;
    await fetch("/api/fee-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "venue", venue_id: venue.id, venue_name: venue.venue_name,
        fee_type: feeForm.fee_type, amount: parseFloat(feeForm.amount),
        source_of_quote: feeForm.source_of_quote, notes: feeForm.notes,
      }),
    });
    setFeeForm({ fee_type: "quoted", amount: "", source_of_quote: "", notes: "" });
    const updated = await fetch(`/api/venues/${id}`).then(r => r.json());
    setVenue(updated);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem", maxWidth: 1000 }}>
        <Link href="/database" style={{ color: "var(--text-muted)", fontSize: "0.75rem", textDecoration: "none" }}>← Database</Link>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, marginBottom: "1.5rem" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>{venue.venue_name}</h1>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <span className="badge badge-purple">{venue.capacity || "?"} capacity</span>
              <span className="badge badge-cyan">{venue.city}, {venue.state}</span>
              <span className="badge badge-blue">{venue.genre_fit}</span>
              <span className={`badge ${venue.booking_status === "booked_before" || venue.booking_status === "hosted_before" ? "badge-sustained" : "badge-purple"}`}>
                {venue.booking_status?.replace(/_/g, " ")}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {venue.website && (
              <a href={venue.website} target="_blank" rel="noopener" className="btn-secondary" style={{ textDecoration: "none" }}>
                Website ↗
              </a>
            )}
            <button className="btn-secondary" onClick={startEditing} style={{ fontSize: "0.8rem" }}>Edit</button>
            <button onClick={deleteVenue} style={{ fontSize: "0.8rem", padding: "0.4rem 0.75rem", background: "rgba(239,68,68,0.1)", color: "var(--accent-red)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, cursor: "pointer" }}>Delete</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
          <div className="card">
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Venue Details</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem" }}>
              {[
                ["Market", venue.market || venue.city],
                ["Type", venue.venue_type],
                ["Genre Fit", venue.genre_fit],
                ["Contact", venue.contact_email || "—"],
                ["Talent Buyer", venue.talent_buyer_name || "—"],
                ["Confidence", venue.source_confidence],
              ].map(([l, v]) => (
                <div key={l as string}>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase" }}>{l}</div>
                  <div style={{ fontWeight: 500 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Fees</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase" }}>Quoted Fee</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 700 }}>{fmt(venue.quoted_venue_fee)}</div>
              </div>
              <div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase" }}>Previously Paid</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 700 }}>{fmt(venue.previously_paid_venue_fee)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Fee History */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Fee History</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: "1rem", alignItems: "end" }}>
            <select value={feeForm.fee_type} onChange={e => setFeeForm({ ...feeForm, fee_type: e.target.value })} style={{ padding: "0.5rem" }}>
              <option value="quoted">Quoted</option>
              <option value="offered">Offered</option>
              <option value="paid">Paid</option>
            </select>
            <input type="number" placeholder="Amount" value={feeForm.amount} onChange={e => setFeeForm({ ...feeForm, amount: e.target.value })} style={{ width: 120 }} />
            <input placeholder="Source" value={feeForm.source_of_quote} onChange={e => setFeeForm({ ...feeForm, source_of_quote: e.target.value })} style={{ width: 150 }} />
            <input placeholder="Notes" value={feeForm.notes} onChange={e => setFeeForm({ ...feeForm, notes: e.target.value })} style={{ flex: 1 }} />
            <button className="btn-primary" onClick={logFee}>Log</button>
          </div>
          {venue.fee_history?.length > 0 ? (
            <table>
              <thead><tr><th>Type</th><th>Amount</th><th>Date</th><th>Source</th><th>Notes</th></tr></thead>
              <tbody>
                {venue.fee_history.map((f: any) => (
                  <tr key={f.id}>
                    <td><span className={`badge ${f.fee_type === "paid" ? "badge-sustained" : f.fee_type === "offered" ? "badge-cyan" : "badge-purple"}`}>{f.fee_type}</span></td>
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
        {venue.events?.length > 0 && (
          <div className="card" style={{ marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Linked Events</h3>
            {venue.events.map((e: any) => (
              <Link key={e.id} href={`/events/${e.id}`} style={{ textDecoration: "none" }}>
                <div style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)", fontSize: "0.85rem" }}>
                  <span style={{ fontWeight: 500, color: "var(--text-primary)" }}>{e.event_name}</span>
                  <span style={{ color: "var(--text-secondary)", marginLeft: 8 }}>{e.target_date || "TBD"}</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {venue.notes && (
          <div className="card">
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Notes</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>{venue.notes}</p>
          </div>
        )}

        {editing && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div className="card" style={{ width: 600, maxHeight: "80vh", overflow: "auto" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Edit Venue</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                {[
                  ["venue_name", "Venue Name", "text"], ["city", "City", "text"], ["state", "State", "text"],
                  ["capacity", "Capacity", "number"], ["venue_type", "Type", "text"], ["genre_fit", "Genre Fit", "text"],
                  ["contact_email", "Contact Email", "email"], ["talent_buyer_name", "Talent Buyer", "text"],
                  ["quoted_venue_fee", "Quoted Fee ($)", "number"], ["website", "Website", "text"],
                  ["booking_status", "Status", "text"],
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
