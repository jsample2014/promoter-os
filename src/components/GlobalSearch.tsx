"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

export function useGlobalSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return { open, setOpen };
}

export default function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any>(null);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) { setQuery(""); setResults(null); }
  }, [open]);

  useEffect(() => {
    if (query.length < 2) { setResults(null); return; }
    const timeout = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(query)}`).then(r => r.json()).then(setResults);
    }, 200);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const navigate = (path: string) => { router.push(path); onClose(); };

  const hasResults = results && (results.artists?.length > 0 || results.venues?.length > 0 || results.events?.length > 0 || results.contacts?.length > 0);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 200,
      display: "flex", justifyContent: "center", paddingTop: "15vh",
    }}>
      <div ref={ref} style={{ width: 520, maxHeight: "60vh", display: "flex", flexDirection: "column" }}>
        <input
          autoFocus value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search artists, venues, events, contacts..."
          style={{
            width: "100%", padding: "0.85rem 1rem", fontSize: "1rem",
            background: "var(--bg-card)", border: "1px solid var(--accent-purple)",
            borderRadius: hasResults ? "12px 12px 0 0" : 12, color: "var(--text-primary)",
          }}
        />
        {hasResults && (
          <div style={{
            background: "var(--bg-card)", border: "1px solid var(--border)", borderTop: "none",
            borderRadius: "0 0 12px 12px", overflow: "auto", maxHeight: "45vh",
          }}>
            {results.artists?.length > 0 && (
              <div>
                <div style={{ padding: "0.5rem 1rem", fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Artists</div>
                {results.artists.map((a: any) => (
                  <div key={a.id} onClick={() => navigate(`/database/artists/${a.id}`)} style={{
                    padding: "0.5rem 1rem", cursor: "pointer", display: "flex", justifyContent: "space-between",
                    borderBottom: "1px solid var(--border)",
                  }} onMouseOver={e => (e.currentTarget.style.background = "var(--bg-primary)")} onMouseOut={e => (e.currentTarget.style.background = "transparent")}>
                    <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{a.artist_name}</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{a.genre} {a.home_market ? `• ${a.home_market}` : ""}</span>
                  </div>
                ))}
              </div>
            )}
            {results.venues?.length > 0 && (
              <div>
                <div style={{ padding: "0.5rem 1rem", fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Venues</div>
                {results.venues.map((v: any) => (
                  <div key={v.id} onClick={() => navigate(`/database/venues/${v.id}`)} style={{
                    padding: "0.5rem 1rem", cursor: "pointer", display: "flex", justifyContent: "space-between",
                    borderBottom: "1px solid var(--border)",
                  }} onMouseOver={e => (e.currentTarget.style.background = "var(--bg-primary)")} onMouseOut={e => (e.currentTarget.style.background = "transparent")}>
                    <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{v.venue_name}</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{v.city}, {v.state} • {v.capacity} cap</span>
                  </div>
                ))}
              </div>
            )}
            {results.events?.length > 0 && (
              <div>
                <div style={{ padding: "0.5rem 1rem", fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Events</div>
                {results.events.map((ev: any) => (
                  <div key={ev.id} onClick={() => navigate(`/events/${ev.id}`)} style={{
                    padding: "0.5rem 1rem", cursor: "pointer", display: "flex", justifyContent: "space-between",
                    borderBottom: "1px solid var(--border)",
                  }} onMouseOver={e => (e.currentTarget.style.background = "var(--bg-primary)")} onMouseOut={e => (e.currentTarget.style.background = "transparent")}>
                    <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{ev.event_name}</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{ev.target_date || "TBD"} • {ev.status}</span>
                  </div>
                ))}
              </div>
            )}
            {results.contacts?.length > 0 && (
              <div>
                <div style={{ padding: "0.5rem 1rem", fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Contacts</div>
                {results.contacts.map((c: any) => (
                  <div key={c.id} onClick={() => navigate("/database")} style={{
                    padding: "0.5rem 1rem", cursor: "pointer", display: "flex", justifyContent: "space-between",
                    borderBottom: "1px solid var(--border)",
                  }} onMouseOver={e => (e.currentTarget.style.background = "var(--bg-primary)")} onMouseOut={e => (e.currentTarget.style.background = "transparent")}>
                    <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{c.name}</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{c.company || ""} {c.role ? `• ${c.role}` : ""}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
