"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

function fmt(n: number | null) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

function ScoreBar({ value, max = 100, color = "var(--accent-purple)" }: { value: number; max?: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 6, background: "var(--bg-primary)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(100, (value / max) * 100)}%`, height: "100%", background: color, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", minWidth: 28, textAlign: "right" }}>{Math.round(value)}</span>
    </div>
  );
}

export default function Dashboard() {
  const [events, setEvents] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [artists, setArtists] = useState<any[]>([]);
  const [showTasks, setShowTasks] = useState(false);

  useEffect(() => {
    fetch("/api/events").then(r => r.json()).then(setEvents);
    fetch("/api/tasks").then(r => r.json()).then(setTasks);
    fetch("/api/artists").then(r => r.json()).then(setArtists);
  }, []);

  const upcomingEvents = events.filter(e => e.status !== "completed" && e.status !== "canceled");
  const overdueTasks = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== "completed");
  const pendingApproval = tasks.filter(t => t.status === "awaiting_approval");
  const topArtists = [...artists].sort((a, b) => (b.overall_rising_score || 0) - (a.overall_rising_score || 0)).slice(0, 5);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Command Center</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Box Boys Rising Radar — Live Booking Intelligence</p>
          </div>
          <Link href="/events/new" className="btn-primary" style={{ textDecoration: "none" }}>+ New Event</Link>
        </div>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
          {[
            { label: "Active Events", value: upcomingEvents.length, color: "var(--accent-purple)" },
            { label: "Open Tasks", value: tasks.filter(t => t.status !== "completed").length, color: "var(--accent-cyan)" },
            { label: "Awaiting Approval", value: pendingApproval.length, color: "var(--accent-orange)" },
            { label: "Artists Tracked", value: artists.length, color: "var(--accent-green)" },
          ].map(kpi => (
            <div key={kpi.label} className="card" style={{ borderLeft: `3px solid ${kpi.color}` }}>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{kpi.label}</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 700, marginTop: 4 }}>{kpi.value}</div>
            </div>
          ))}
        </div>

        {/* Event Pipeline (chronological) */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Event Pipeline</h2>
            <Link href="/events" style={{ fontSize: "0.75rem", color: "var(--accent-purple)", textDecoration: "none" }}>View Calendar →</Link>
          </div>
          {upcomingEvents.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No events yet. <Link href="/events/new" style={{ color: "var(--accent-purple)" }}>Create one</Link></p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {upcomingEvents.map(evt => (
                <Link key={evt.id} href={`/events/${evt.id}`} style={{ textDecoration: "none" }}>
                  <div className="card card-hover" style={{ padding: "0.75rem 1rem", display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ width: 48, textAlign: "center" }}>
                      <div style={{ fontSize: "0.6rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
                        {evt.target_date ? new Date(evt.target_date + "T12:00:00").toLocaleDateString("en-US", { month: "short" }) : "TBD"}
                      </div>
                      <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>
                        {evt.target_date ? new Date(evt.target_date + "T12:00:00").getDate() : "—"}
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{evt.event_name}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                        {evt.venue_name || "TBD"} • {evt.city || "TBD"} {evt.artists?.length > 0 && `• ${evt.artists.map((a: any) => a.artist_name).join(", ")}`}
                      </div>
                    </div>
                    <span className={`badge ${evt.status === "confirmed" ? "badge-sustained" : evt.status === "negotiating" ? "badge-spike" : "badge-purple"}`}>
                      {evt.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Tasks (expandable) */}
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <div
            onClick={() => setShowTasks(!showTasks)}
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Tasks</h2>
              {overdueTasks.length > 0 && <span className="badge badge-spike">{overdueTasks.length} overdue</span>}
              {pendingApproval.length > 0 && <span className="badge badge-cyan">{pendingApproval.length} awaiting approval</span>}
            </div>
            <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{showTasks ? "▼" : "▶"}</span>
          </div>
          {showTasks && (
            <div style={{ marginTop: "1rem" }}>
              {tasks.filter(t => t.status !== "completed").length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No open tasks</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Event</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Due</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.filter(t => t.status !== "completed").map(t => (
                      <tr key={t.id}>
                        <td style={{ fontWeight: 500 }}>{t.title}</td>
                        <td style={{ color: "var(--text-secondary)" }}>{t.event_name || "—"}</td>
                        <td>
                          <span className={`badge ${t.priority === "urgent" ? "badge-spike" : t.priority === "high" ? "badge-cyan" : "badge-purple"}`}>
                            {t.priority}
                          </span>
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>{t.status.replace("_", " ")}</td>
                        <td style={{ color: t.due_date && new Date(t.due_date) < new Date() ? "var(--accent-red)" : "var(--text-secondary)", fontSize: "0.8rem" }}>
                          {t.due_date || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>

        {/* Top Rising Artists */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600 }}>Top Rising Artists</h2>
            <Link href="/database" style={{ fontSize: "0.75rem", color: "var(--accent-purple)", textDecoration: "none" }}>View All →</Link>
          </div>
          {topArtists.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No artists tracked yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Artist</th>
                  <th>Momentum</th>
                  <th>Booking Ready</th>
                  <th>Stage</th>
                  <th>Quoted</th>
                </tr>
              </thead>
              <tbody>
                {topArtists.map((a, i) => (
                  <tr key={a.id}>
                    <td style={{ color: "var(--text-muted)", fontWeight: 600 }}>{i + 1}</td>
                    <td>
                      <Link href={`/database/artists/${a.id}`} style={{ color: "var(--text-primary)", textDecoration: "none", fontWeight: 500 }}>
                        {a.artist_name}
                      </Link>
                      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{a.genre} • {a.home_market || "—"}</div>
                    </td>
                    <td style={{ width: 150 }}><ScoreBar value={a.overall_rising_score || 0} /></td>
                    <td style={{ width: 150 }}><ScoreBar value={a.booking_readiness_score || 0} color="var(--accent-cyan)" /></td>
                    <td><span className="badge badge-purple">{a.lifecycle_stage || "—"}</span></td>
                    <td style={{ color: "var(--text-secondary)" }}>{fmt(a.quoted_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
