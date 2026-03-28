"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

function ScoreBar({ value, color = "var(--accent-purple)" }: { value: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ width: 60, height: 5, background: "var(--bg-primary)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(100, value)}%`, height: "100%", background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>{Math.round(value)}</span>
    </div>
  );
}

export default function DatabasePage() {
  const [tab, setTab] = useState("artists");
  const [artists, setArtists] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  // Add forms
  const [showAddArtist, setShowAddArtist] = useState(false);
  const [newArtist, setNewArtist] = useState({ artist_name: "", genre: "hip-hop", home_market: "", quoted_price: "", spotify_url: "", instagram_url: "" });
  const [showAddVenue, setShowAddVenue] = useState(false);
  const [newVenue, setNewVenue] = useState({ venue_name: "", city: "", state: "", capacity: "", contact_email: "", quoted_venue_fee: "" });
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", company: "", role: "", email: "", notes: "" });

  useEffect(() => {
    fetch("/api/artists").then(r => r.json()).then(setArtists);
    fetch("/api/venues").then(r => r.json()).then(setVenues);
    fetch("/api/offers").then(r => r.json()).then(setOffers);
    fetch("/api/contacts").then(r => r.json()).then(setContacts);
  }, []);

  const TABS = ["artists", "venues", "offers", "contacts"];

  const filteredArtists = artists.filter(a => a.artist_name.toLowerCase().includes(search.toLowerCase()));
  const filteredVenues = venues.filter(v => v.venue_name.toLowerCase().includes(search.toLowerCase()) || (v.city || "").toLowerCase().includes(search.toLowerCase()));

  const addArtist = async () => {
    await fetch("/api/artists", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newArtist, quoted_price: newArtist.quoted_price ? parseFloat(newArtist.quoted_price) : null }) });
    setShowAddArtist(false);
    setNewArtist({ artist_name: "", genre: "hip-hop", home_market: "", quoted_price: "", spotify_url: "", instagram_url: "" });
    fetch("/api/artists").then(r => r.json()).then(setArtists);
  };

  const addVenue = async () => {
    await fetch("/api/venues", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newVenue, capacity: newVenue.capacity ? parseInt(newVenue.capacity) : null, quoted_venue_fee: newVenue.quoted_venue_fee ? parseFloat(newVenue.quoted_venue_fee) : null }) });
    setShowAddVenue(false);
    setNewVenue({ venue_name: "", city: "", state: "", capacity: "", contact_email: "", quoted_venue_fee: "" });
    fetch("/api/venues").then(r => r.json()).then(setVenues);
  };

  const addContact = async () => {
    await fetch("/api/contacts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newContact) });
    setShowAddContact(false);
    setNewContact({ name: "", company: "", role: "", email: "", notes: "" });
    fetch("/api/contacts").then(r => r.json()).then(setContacts);
  };

  const inputStyle = { width: "100%", padding: "0.5rem 0.75rem" } as const;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Database</h1>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 250 }} />
            <a href={`/api/export?type=${tab}`} download className="btn-secondary" style={{ fontSize: "0.75rem", textDecoration: "none", whiteSpace: "nowrap" }}>Export CSV</a>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: "1.5rem" }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "0.6rem 1.5rem", background: "none", border: "none",
              color: tab === t ? "var(--accent-purple)" : "var(--text-secondary)",
              borderBottom: tab === t ? "2px solid var(--accent-purple)" : "2px solid transparent",
              fontWeight: tab === t ? 600 : 400, cursor: "pointer", fontSize: "0.85rem", textTransform: "capitalize",
            }}>
              {t} ({t === "artists" ? artists.length : t === "venues" ? venues.length : t === "offers" ? offers.length : contacts.length})
            </button>
          ))}
        </div>

        {/* Artists */}
        {tab === "artists" && (
          <div>
            <div style={{ marginBottom: "1rem" }}>
              <button className="btn-primary" onClick={() => setShowAddArtist(!showAddArtist)}>+ Add Artist</button>
              <button className="btn-secondary" style={{ marginLeft: 8 }} onClick={async () => {
                await fetch("/api/scoring", { method: "POST" });
                const updated = await fetch("/api/artists").then(r => r.json());
                setArtists(updated);
              }}>Rescore All</button>
            </div>
            {showAddArtist && (
              <div className="card" style={{ marginBottom: "1rem", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", alignItems: "end" }}>
                <input style={inputStyle} placeholder="Artist name *" value={newArtist.artist_name} onChange={e => setNewArtist({ ...newArtist, artist_name: e.target.value })} />
                <input style={inputStyle} placeholder="Genre" value={newArtist.genre} onChange={e => setNewArtist({ ...newArtist, genre: e.target.value })} />
                <input style={inputStyle} placeholder="Home market" value={newArtist.home_market} onChange={e => setNewArtist({ ...newArtist, home_market: e.target.value })} />
                <input style={inputStyle} placeholder="Quoted price ($)" type="number" value={newArtist.quoted_price} onChange={e => setNewArtist({ ...newArtist, quoted_price: e.target.value })} />
                <input style={inputStyle} placeholder="Spotify URL" value={newArtist.spotify_url} onChange={e => setNewArtist({ ...newArtist, spotify_url: e.target.value })} />
                <button className="btn-primary" onClick={addArtist}>Save Artist</button>
              </div>
            )}
            <table>
              <thead>
                <tr><th>#</th><th>Artist</th><th>Genre</th><th>Market</th><th>Momentum</th><th>Booking Ready</th><th>Stage</th><th>Quoted</th><th>Paid</th></tr>
              </thead>
              <tbody>
                {filteredArtists.map((a, i) => (
                  <tr key={a.id}>
                    <td style={{ color: "var(--text-muted)" }}>{i + 1}</td>
                    <td>
                      <Link href={`/database/artists/${a.id}`} style={{ color: "var(--text-primary)", textDecoration: "none", fontWeight: 600 }}>
                        {a.artist_name}
                      </Link>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{a.genre}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{a.home_market || "—"}</td>
                    <td><ScoreBar value={a.overall_rising_score || 0} /></td>
                    <td><ScoreBar value={a.booking_readiness_score || 0} color="var(--accent-cyan)" /></td>
                    <td><span className="badge badge-purple">{a.lifecycle_stage || "—"}</span></td>
                    <td>{fmt(a.quoted_price)}</td>
                    <td>{fmt(a.previously_paid_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Venues */}
        {tab === "venues" && (
          <div>
            <button className="btn-primary" onClick={() => setShowAddVenue(!showAddVenue)} style={{ marginBottom: "1rem" }}>+ Add Venue</button>
            {showAddVenue && (
              <div className="card" style={{ marginBottom: "1rem", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", alignItems: "end" }}>
                <input style={inputStyle} placeholder="Venue name *" value={newVenue.venue_name} onChange={e => setNewVenue({ ...newVenue, venue_name: e.target.value })} />
                <input style={inputStyle} placeholder="City" value={newVenue.city} onChange={e => setNewVenue({ ...newVenue, city: e.target.value })} />
                <input style={inputStyle} placeholder="State" value={newVenue.state} onChange={e => setNewVenue({ ...newVenue, state: e.target.value })} />
                <input style={inputStyle} placeholder="Capacity" type="number" value={newVenue.capacity} onChange={e => setNewVenue({ ...newVenue, capacity: e.target.value })} />
                <input style={inputStyle} placeholder="Contact email" value={newVenue.contact_email} onChange={e => setNewVenue({ ...newVenue, contact_email: e.target.value })} />
                <input style={inputStyle} placeholder="Quoted fee ($)" type="number" value={newVenue.quoted_venue_fee} onChange={e => setNewVenue({ ...newVenue, quoted_venue_fee: e.target.value })} />
                <button className="btn-primary" onClick={addVenue}>Save Venue</button>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
              {filteredVenues.map(v => (
                <Link key={v.id} href={`/database/venues/${v.id}`} style={{ textDecoration: "none" }}>
                  <div className="card card-hover">
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontWeight: 600 }}>{v.venue_name}</span>
                      <span className="badge badge-purple">{v.capacity || "?"} cap</span>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{v.city}, {v.state} • {v.genre_fit}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: "0.8rem" }}>
                      <span>Quoted: {fmt(v.quoted_venue_fee)}</span>
                      <span>Paid: {fmt(v.previously_paid_venue_fee)}</span>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <span className={`badge ${v.booking_status === "booked_before" || v.booking_status === "hosted_before" ? "badge-sustained" : "badge-cyan"}`}>
                        {v.booking_status?.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Offers */}
        {tab === "offers" && (
          <div>
            {offers.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>No offer sheets yet. Use the Booking Agent to generate drafts.</p>
            ) : (
              <table>
                <thead><tr><th>Artist</th><th>Venue</th><th>City</th><th>Date</th><th>Guarantee</th><th>Venue Fee</th><th>Status</th></tr></thead>
                <tbody>
                  {offers.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 500 }}>{o.artist_name}</td>
                      <td>{o.venue_name || "—"}</td>
                      <td>{o.city || "—"}</td>
                      <td>{o.proposed_date || "—"}</td>
                      <td>{fmt(o.guarantee)}</td>
                      <td>{fmt(o.venue_fee)}</td>
                      <td><span className={`badge ${o.approval_status === "approved" ? "badge-sustained" : o.approval_status === "pending" ? "badge-cyan" : "badge-purple"}`}>{o.approval_status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Contacts */}
        {tab === "contacts" && (
          <div>
            <button className="btn-primary" onClick={() => setShowAddContact(!showAddContact)} style={{ marginBottom: "1rem" }}>+ Add Contact</button>
            {showAddContact && (
              <div className="card" style={{ marginBottom: "1rem", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", alignItems: "end" }}>
                <input style={inputStyle} placeholder="Name *" value={newContact.name} onChange={e => setNewContact({ ...newContact, name: e.target.value })} />
                <input style={inputStyle} placeholder="Company" value={newContact.company} onChange={e => setNewContact({ ...newContact, company: e.target.value })} />
                <input style={inputStyle} placeholder="Role" value={newContact.role} onChange={e => setNewContact({ ...newContact, role: e.target.value })} />
                <input style={inputStyle} placeholder="Email" value={newContact.email} onChange={e => setNewContact({ ...newContact, email: e.target.value })} />
                <input style={inputStyle} placeholder="Notes" value={newContact.notes} onChange={e => setNewContact({ ...newContact, notes: e.target.value })} />
                <button className="btn-primary" onClick={addContact}>Save Contact</button>
              </div>
            )}
            <table>
              <thead><tr><th>Name</th><th>Company</th><th>Role</th><th>Email</th><th>Last Outreach</th></tr></thead>
              <tbody>
                {contacts.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td>{c.company || "—"}</td>
                    <td><span className="badge badge-purple">{c.role || "—"}</span></td>
                    <td style={{ color: "var(--text-secondary)" }}>{c.email || "—"}</td>
                    <td style={{ color: "var(--text-muted)" }}>{c.last_outreach || "Never"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
