"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}K` : `$${n.toLocaleString()}`;
}

export default function EventDashboard() {
  const { id } = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<any>(null);
  const [tab, setTab] = useState("summary");
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTask, setNewTask] = useState("");
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentResult, setAgentResult] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    fetch(`/api/events/${id}`).then(r => r.json()).then(setEvent);
    fetch(`/api/tasks?event_id=${id}`).then(r => r.json()).then(setTasks);
  }, [id]);

  if (!event) return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading...</p>
      </main>
    </div>
  );

  const TABS = ["summary", "economics", "offers", "tasks", "approvals", "agent", "comps"];

  const statusColor: Record<string, string> = {
    idea: "var(--text-muted)", researching: "var(--accent-blue)", soft_hold: "var(--accent-orange)",
    negotiating: "var(--accent-orange)", contracted: "var(--accent-cyan)", confirmed: "var(--accent-green)",
    completed: "var(--text-muted)", canceled: "var(--accent-red)",
  };

  const updateStatus = async (status: string) => {
    await fetch(`/api/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setEvent({ ...event, status });
  };

  const addTask = async () => {
    if (!newTask.trim()) return;
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTask, linked_event_id: id, priority: "medium" }),
    });
    setNewTask("");
    const updated = await fetch(`/api/tasks?event_id=${id}`).then(r => r.json());
    setTasks(updated);
  };

  const toggleTask = async (taskId: number, currentStatus: string) => {
    const next = currentStatus === "completed" ? "not_started" : "completed";
    await fetch(`/api/tasks/${taskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next, completed_at: next === "completed" ? new Date().toISOString() : null }),
    });
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: next } : t));
  };

  const runAgent = async () => {
    setAgentLoading(true);
    const cap = event.target_capacity?.split("-") || [];
    const res = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        genre: event.genre, city: event.city,
        budget: event.total_budget, capacity_min: cap[0] ? parseInt(cap[0]) : null,
        capacity_max: cap[1] ? parseInt(cap[1]) : cap[0] ? parseInt(cap[0]) : null,
        event_type: event.event_type, ticket_price: event.ticket_price,
      }),
    });
    setAgentResult(await res.json());
    setAgentLoading(false);
  };

  const generateTasks = async () => {
    const templates = [
      "Send deposit", "Confirm date hold", "Upload contract", "Upload rider",
      "Request marketing assets", "Build event page", "Create promo plan",
      "Set on-sale date", "Assign photographer/videographer", "Confirm staff/security",
      "Confirm hospitality", "Build run of show", "Prepare settlement", "Final confirmations",
    ];
    for (const title of templates) {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, linked_event_id: id, category: "operations", priority: "medium" }),
      });
    }
    const updated = await fetch(`/api/tasks?event_id=${id}`).then(r => r.json());
    setTasks(updated);
  };

  const deleteEvent = async () => {
    if (!confirm("Delete this event and all related data?")) return;
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    router.push("/events");
  };

  const startEditing = () => {
    setEditForm({
      event_name: event.event_name || "", venue_name: event.venue_name || "", venue_fee: event.venue_fee || "",
      city: event.city || "", state: event.state || "", target_date: event.target_date || "",
      event_type: event.event_type || "concert", genre: event.genre || "", target_capacity: event.target_capacity || "",
      ticket_price: event.ticket_price || "", total_budget: event.total_budget || "", notes: event.notes || "",
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    await fetch(`/api/events/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editForm,
        venue_fee: editForm.venue_fee ? parseFloat(editForm.venue_fee) : null,
        ticket_price: editForm.ticket_price ? parseFloat(editForm.ticket_price) : null,
        total_budget: editForm.total_budget ? parseFloat(editForm.total_budget) : null,
      }),
    });
    setEditing(false);
    const refreshed = await fetch(`/api/events/${id}`).then(r => r.json());
    setEvent(refreshed);
  };

  const approveItem = async (approvalId: number, status: string) => {
    await fetch(`/api/approvals/${approvalId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const refreshed = await fetch(`/api/events/${id}`).then(r => r.json());
    setEvent(refreshed);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
          <div>
            <Link href="/events" style={{ color: "var(--text-muted)", fontSize: "0.75rem", textDecoration: "none" }}>← Events Calendar</Link>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginTop: 4 }}>{event.event_name}</h1>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <span className="badge" style={{ background: `${statusColor[event.status]}22`, color: statusColor[event.status] }}>{event.status}</span>
              {event.city && <span className="badge badge-purple">{event.city}, {event.state}</span>}
              {event.target_date && <span className="badge badge-cyan">{event.target_date}</span>}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <select className="btn-secondary" value={event.status} onChange={e => updateStatus(e.target.value)} style={{ fontSize: "0.8rem" }}>
              {["idea", "researching", "soft_hold", "negotiating", "contracted", "confirmed", "completed", "canceled"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button className="btn-secondary" onClick={startEditing} style={{ fontSize: "0.8rem" }}>Edit</button>
            <button onClick={deleteEvent} style={{ fontSize: "0.8rem", padding: "0.4rem 0.75rem", background: "rgba(239,68,68,0.1)", color: "var(--accent-red)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, cursor: "pointer" }}>Delete</button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border)", marginBottom: "1.5rem" }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "0.6rem 1.2rem", background: "none", border: "none",
              color: tab === t ? "var(--accent-purple)" : "var(--text-secondary)",
              borderBottom: tab === t ? "2px solid var(--accent-purple)" : "2px solid transparent",
              fontWeight: tab === t ? 600 : 400, cursor: "pointer", fontSize: "0.85rem",
              textTransform: "capitalize",
            }}>
              {t}
            </button>
          ))}
        </div>

        {/* Summary Tab */}
        {tab === "summary" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="card">
              <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Event Details</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.8rem" }}>
                {[
                  ["Type", event.event_type], ["Genre", event.genre], ["Venue", event.venue_name],
                  ["Venue Fee", fmt(event.venue_fee)], ["Capacity", event.target_capacity || "—"],
                  ["Ticket Price", fmt(event.ticket_price)], ["Budget", fmt(event.total_budget)],
                ].map(([label, val]) => (
                  <div key={label as string}>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase" }}>{label}</div>
                    <div style={{ fontWeight: 500 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Artists</h3>
              {event.artists?.length > 0 ? event.artists.map((a: any) => (
                <div key={a.id} style={{ display: "flex", justifyContent: "space-between", padding: "0.4rem 0", borderBottom: "1px solid var(--border)" }}>
                  <div>
                    <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{a.artist_name}</span>
                    <span className="badge badge-purple" style={{ marginLeft: 8 }}>{a.role}</span>
                  </div>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>{fmt(a.artist_fee)}</span>
                </div>
              )) : <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No artists assigned</p>}
            </div>
            {event.notes && (
              <div className="card" style={{ gridColumn: "1 / -1" }}>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Notes</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>{event.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* Economics Tab */}
        {tab === "economics" && (
          <div>
            <button className="btn-primary" onClick={runAgent} disabled={agentLoading} style={{ marginBottom: "1rem" }}>
              {agentLoading ? "Analyzing..." : "Generate Financial Plans"}
            </button>
            {agentResult && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                {[agentResult.aggressive_plan, agentResult.conservative_plan].map((plan: any) => (
                  <div key={plan.label} className="card" style={{ borderTop: `3px solid ${plan.label.includes("Momentum") ? "var(--accent-green)" : "var(--accent-orange)"}` }}>
                    <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "1rem" }}>{plan.label}</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.8rem" }}>
                      {[
                        ["Tickets Sold", plan.tickets_sold?.toLocaleString()],
                        ["Gross Revenue", fmt(plan.gross_revenue)],
                        ["Artist Fee", fmt(plan.artist_fee)],
                        ["Venue Fee", fmt(plan.venue_fee)],
                        ["Production", fmt(plan.production_cost)],
                        ["Marketing", fmt(plan.marketing_spend)],
                        ["Total Expenses", fmt(plan.total_expenses)],
                        ["Net Revenue", fmt(plan.net_revenue)],
                        ["Margin", `${plan.margin_pct}%`],
                        ["Breakeven", `${plan.breakeven_attendance} tix`],
                        ["Risk", plan.risk_level?.toUpperCase()],
                      ].map(([label, val]) => (
                        <div key={label as string}>
                          <div style={{ color: "var(--text-muted)", fontSize: "0.65rem", textTransform: "uppercase" }}>{label}</div>
                          <div style={{ fontWeight: 600, color: (label === "Net Revenue" && plan.net_revenue < 0) ? "var(--accent-red)" : undefined }}>{val}</div>
                        </div>
                      ))}
                    </div>
                    {plan.assumptions?.length > 0 && (
                      <div style={{ marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border)" }}>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 4 }}>Assumptions</div>
                        {plan.assumptions.map((a: string, i: number) => (
                          <div key={i} style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: 2 }}>• {a}</div>
                        ))}
                      </div>
                    )}
                    {plan.warnings?.length > 0 && (
                      <div style={{ marginTop: "0.75rem" }}>
                        <div style={{ fontSize: "0.7rem", color: "var(--accent-orange)", textTransform: "uppercase", marginBottom: 4 }}>Warnings</div>
                        {plan.warnings.map((w: string, i: number) => (
                          <div key={i} style={{ fontSize: "0.75rem", color: "var(--accent-orange)", marginBottom: 2 }}>⚠ {w}</div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Offers Tab */}
        {tab === "offers" && (
          <div>
            {event.offers?.length > 0 ? (
              <table>
                <thead><tr><th>Artist</th><th>Venue</th><th>Guarantee</th><th>Ticket Price</th><th>Status</th></tr></thead>
                <tbody>
                  {event.offers.map((o: any) => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 500 }}>{o.artist_name}</td>
                      <td>{o.venue_name || "—"}</td>
                      <td>{fmt(o.guarantee)}</td>
                      <td>{fmt(o.ticket_price)}</td>
                      <td><span className={`badge ${o.approval_status === "approved" ? "badge-sustained" : o.approval_status === "pending" ? "badge-cyan" : "badge-purple"}`}>{o.approval_status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: "var(--text-muted)" }}>No offer sheets yet. Use the Booking Agent to generate drafts.</p>
            )}
          </div>
        )}

        {/* Tasks Tab */}
        {tab === "tasks" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: "1rem" }}>
              <input placeholder="Add a task..." value={newTask} onChange={e => setNewTask(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addTask()} style={{ flex: 1 }} />
              <button className="btn-primary" onClick={addTask}>Add</button>
              {(event.status === "contracted" || event.status === "confirmed") && (
                <button className="btn-secondary" onClick={generateTasks}>Generate Templates</button>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {tasks.map(t => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "0.5rem 0.75rem", background: "var(--bg-card)", borderRadius: 8, border: "1px solid var(--border)" }}>
                  <button onClick={() => toggleTask(t.id, t.status)} style={{
                    width: 20, height: 20, borderRadius: 4, border: "1px solid var(--border)",
                    background: t.status === "completed" ? "var(--accent-green)" : "transparent",
                    cursor: "pointer", color: "white", fontSize: "0.7rem",
                  }}>{t.status === "completed" ? "✓" : ""}</button>
                  <span style={{ flex: 1, fontSize: "0.85rem", textDecoration: t.status === "completed" ? "line-through" : "none", color: t.status === "completed" ? "var(--text-muted)" : "var(--text-primary)" }}>
                    {t.title}
                  </span>
                  <span className={`badge ${t.priority === "urgent" ? "badge-spike" : t.priority === "high" ? "badge-cyan" : "badge-purple"}`}>{t.priority}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Approvals Tab */}
        {tab === "approvals" && (
          <div>
            {event.approvals?.length > 0 ? event.approvals.map((a: any) => (
              <div key={a.id} className="card" style={{ marginBottom: "0.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{a.title}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{a.approval_type} • {a.requested_at}</div>
                  {a.description && <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 4 }}>{a.description}</div>}
                </div>
                {a.status === "pending" ? (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-primary" style={{ fontSize: "0.75rem" }} onClick={() => approveItem(a.id, "approved")}>Approve</button>
                    <button className="btn-secondary" style={{ fontSize: "0.75rem" }} onClick={() => approveItem(a.id, "rejected")}>Reject</button>
                  </div>
                ) : (
                  <span className={`badge ${a.status === "approved" ? "badge-sustained" : "badge-spike"}`}>{a.status}</span>
                )}
              </div>
            )) : (
              <p style={{ color: "var(--text-muted)" }}>No pending approvals for this event.</p>
            )}
          </div>
        )}

        {/* Agent Tab */}
        {tab === "agent" && (
          <div>
            <div className="card" style={{ marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.5rem" }}>Booking Agent</h3>
              <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                Run the AI Booking Agent to analyze this event, generate artist/venue recommendations, and build financial plans.
              </p>
              <button className="btn-primary" onClick={runAgent} disabled={agentLoading}>
                {agentLoading ? "Agent Working..." : "Run Booking Agent"}
              </button>
            </div>
            {agentResult && (
              <div>
                <div className="card" style={{ marginBottom: "1rem" }}>
                  <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Brief Summary</h3>
                  <div style={{ display: "flex", gap: "2rem", fontSize: "0.8rem" }}>
                    {Object.entries(agentResult.brief_summary).map(([k, v]) => (
                      <div key={k}>
                        <div style={{ color: "var(--text-muted)", fontSize: "0.65rem", textTransform: "uppercase" }}>{k.replace("_", " ")}</div>
                        <div style={{ fontWeight: 500 }}>{v as string}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card" style={{ marginBottom: "1rem" }}>
                  <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Observed Facts</h3>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                    {agentResult.observed_facts.artists_in_db} artists found • {agentResult.observed_facts.venues_in_db} venues found • {agentResult.observed_facts.historical_comps} historical comps
                  </div>
                </div>
                {/* Recommended Artists */}
                {agentResult.aggressive_plan?.recommended_artists?.length > 0 && (
                  <div className="card" style={{ marginBottom: "1rem" }}>
                    <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Recommended Artists</h3>
                    {agentResult.aggressive_plan.recommended_artists.map((a: any, i: number) => (
                      <div key={i} style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between" }}>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{a.artist_name}</span>
                          <span className={`badge ${a.confidence === "high" ? "badge-sustained" : a.confidence === "medium" ? "badge-cyan" : "badge-purple"}`} style={{ marginLeft: 8 }}>
                            {a.confidence} confidence
                          </span>
                          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 2 }}>
                            {a.why_fits?.join(" • ")}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: "0.9rem", fontWeight: 600 }}>Fit: {a.fit_score}</div>
                          <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Source: {a.source}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {/* Next Best Actions */}
                {agentResult.aggressive_plan?.next_actions?.length > 0 && (
                  <div className="card">
                    <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Next Best Actions</h3>
                    {agentResult.aggressive_plan.next_actions.map((a: string, i: number) => (
                      <div key={i} style={{ fontSize: "0.8rem", color: "var(--text-secondary)", padding: "0.3rem 0" }}>
                        {i + 1}. {a}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Comps Tab */}
        {tab === "comps" && (
          <div>
            <div className="card">
              <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.75rem" }}>Historical Comparables</h3>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                Similar past events based on venue, artist, capacity, and market.
              </p>
              {event.memory ? (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.8rem" }}>
                  {[
                    ["Venue", event.memory.venue_name],
                    ["Projected Venue Fee", fmt(event.memory.venue_fee_projected)],
                    ["Actual Venue Fee", fmt(event.memory.venue_fee_actual)],
                    ["Artist", event.memory.artist_name],
                    ["Projected Artist Fee", fmt(event.memory.artist_fee_projected)],
                    ["Actual Artist Fee", fmt(event.memory.artist_fee_actual)],
                    ["Tickets Sold", event.memory.tickets_sold || "—"],
                    ["Gross Revenue", fmt(event.memory.gross_revenue)],
                    ["Net Profit", fmt(event.memory.net_profit)],
                  ].map(([l, v]) => (
                    <div key={l as string}>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.65rem", textTransform: "uppercase" }}>{l}</div>
                      <div style={{ fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "var(--text-muted)" }}>No historical data for this event yet. Complete the event and log actuals to build comps.</p>
              )}
            </div>
          </div>
        )}
        {/* Edit Modal */}
        {editing && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div className="card" style={{ width: 600, maxHeight: "80vh", overflow: "auto" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Edit Event</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                {[
                  ["event_name", "Event Name", "text"], ["venue_name", "Venue", "text"], ["city", "City", "text"], ["state", "State", "text"],
                  ["target_date", "Date", "date"], ["event_type", "Type", "text"], ["genre", "Genre", "text"], ["target_capacity", "Capacity", "text"],
                  ["ticket_price", "Ticket Price ($)", "number"], ["venue_fee", "Venue Fee ($)", "number"], ["total_budget", "Budget ($)", "number"],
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
