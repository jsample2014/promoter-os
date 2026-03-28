"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

export default function EventsCalendar() {
  const [events, setEvents] = useState<any[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/events").then(r => r.json()).then(setEvents);
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return events.filter(e => e.target_date === dateStr);
  };

  const statusColor: Record<string, string> = {
    idea: "var(--text-muted)",
    researching: "var(--accent-blue)",
    soft_hold: "var(--accent-orange)",
    negotiating: "var(--accent-orange)",
    contracted: "var(--accent-cyan)",
    confirmed: "var(--accent-green)",
    completed: "var(--text-muted)",
    canceled: "var(--accent-red)",
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, padding: "2rem", display: "flex", gap: "1.5rem" }}>
        {/* Calendar */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>Events Calendar</h1>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button className="btn-secondary" onClick={() => setCurrentDate(new Date(year, month - 1))}>←</button>
              <span style={{ fontSize: "0.9rem", fontWeight: 600, minWidth: 160, textAlign: "center" }}>{monthName}</span>
              <button className="btn-secondary" onClick={() => setCurrentDate(new Date(year, month + 1))}>→</button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1, background: "var(--border)", borderRadius: 12, overflow: "hidden" }}>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <div key={d} style={{ padding: "0.5rem", textAlign: "center", fontSize: "0.7rem", color: "var(--text-muted)", background: "var(--bg-secondary)", textTransform: "uppercase" }}>
                {d}
              </div>
            ))}
            {days.map((day, i) => {
              const dayEvents = day ? getEventsForDay(day) : [];
              const dateStr = day ? `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}` : "";
              const isSelected = dateStr === selectedDate;
              const isToday = day && new Date().toISOString().split("T")[0] === dateStr;

              return (
                <div
                  key={i}
                  onClick={() => day && setSelectedDate(dateStr)}
                  style={{
                    minHeight: 80,
                    padding: "0.4rem",
                    background: isSelected ? "rgba(139,92,246,0.08)" : "var(--bg-card)",
                    cursor: day ? "pointer" : "default",
                    borderLeft: isSelected ? "2px solid var(--accent-purple)" : "2px solid transparent",
                    transition: "all 0.15s",
                  }}
                >
                  {day && (
                    <>
                      <div style={{
                        fontSize: "0.75rem",
                        fontWeight: isToday ? 700 : 400,
                        color: isToday ? "var(--accent-purple)" : "var(--text-secondary)",
                        marginBottom: 4,
                      }}>
                        {day}
                      </div>
                      {dayEvents.map(e => (
                        <Link key={e.id} href={`/events/${e.id}`} style={{ textDecoration: "none" }}>
                          <div style={{
                            fontSize: "0.6rem",
                            padding: "2px 4px",
                            borderRadius: 4,
                            background: `${statusColor[e.status] || "var(--accent-purple)"}22`,
                            color: statusColor[e.status] || "var(--accent-purple)",
                            marginBottom: 2,
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                            textOverflow: "ellipsis",
                          }}>
                            {e.event_name}
                          </div>
                        </Link>
                      ))}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Create event from selected date */}
          {selectedDate && (
            <div style={{ marginTop: "1rem", display: "flex", justifyContent: "center" }}>
              <Link href={`/events/new?date=${selectedDate}`} className="btn-primary" style={{ textDecoration: "none" }}>
                + Create Event on {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </Link>
            </div>
          )}
        </div>

        {/* Chronological sidebar */}
        <div style={{ width: 320 }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem" }}>Upcoming Events</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {events.filter(e => e.status !== "completed" && e.status !== "canceled").length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No upcoming events</p>
            ) : (
              events.filter(e => e.status !== "completed" && e.status !== "canceled").map(e => (
                <Link key={e.id} href={`/events/${e.id}`} style={{ textDecoration: "none" }}>
                  <div className="card card-hover" style={{ padding: "0.75rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{e.event_name}</span>
                      <span className={`badge`} style={{ background: `${statusColor[e.status]}22`, color: statusColor[e.status] }}>
                        {e.status}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 4 }}>
                      {e.target_date || "TBD"} • {e.venue_name || "TBD"} • {e.city || "TBD"}
                    </div>
                    {e.artists?.length > 0 && (
                      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 2 }}>
                        {e.artists.map((a: any) => a.artist_name).join(", ")}
                      </div>
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
