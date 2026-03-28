"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import GlobalSearch, { useGlobalSearch } from "./GlobalSearch";

const NAV = [
  { label: "Dashboard", href: "/", icon: "◈" },
  { label: "Events Calendar", href: "/events", icon: "◉" },
  { label: "Booking Agent", href: "/agent", icon: "⬡" },
  { label: "Compare", href: "/compare", icon: "⬢" },
  { label: "Settlements", href: "/settlements", icon: "◎" },
  { label: "Database", href: "/database", icon: "◇" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { open, setOpen } = useGlobalSearch();

  return (
    <>
      <aside className="sidebar" style={{
        width: 240,
        minHeight: "100vh",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        padding: "1.5rem 0",
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 50,
      }}>
        {/* Logo */}
        <div style={{ padding: "0 1.25rem", marginBottom: "1rem" }}>
          <h1 style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
            <span className="gradient-text">PROMOTER OS</span>
          </h1>
          <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Box Boys Rising Radar
          </p>
        </div>

        {/* Search */}
        <div style={{ padding: "0 1rem", marginBottom: "1rem" }}>
          <button onClick={() => setOpen(true)} style={{
            width: "100%", padding: "0.45rem 0.65rem", background: "var(--bg-primary)", border: "1px solid var(--border)",
            borderRadius: 8, color: "var(--text-muted)", fontSize: "0.7rem", cursor: "pointer", textAlign: "left",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <span>Search...</span>
            <kbd style={{ fontSize: "0.55rem", padding: "1px 3px", border: "1px solid var(--border)", borderRadius: 3, fontFamily: "inherit" }}>Cmd+K</kbd>
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1 }}>
          {NAV.map(item => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0.65rem 1.25rem",
                fontSize: "0.85rem",
                fontWeight: active ? 600 : 400,
                color: active ? "var(--accent-purple)" : "var(--text-secondary)",
                background: active ? "rgba(139,92,246,0.08)" : "transparent",
                borderRight: active ? "2px solid var(--accent-purple)" : "2px solid transparent",
                textDecoration: "none",
                transition: "all 0.15s",
              }}>
                <span style={{ fontSize: "1rem", width: 20, textAlign: "center" }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: "1rem 1.25rem", borderTop: "1px solid var(--border)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className="pulse-dot" style={{ background: "var(--accent-green)" }} />
            <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>System Active</span>
          </div>
        </div>
      </aside>

      <GlobalSearch open={open} onClose={() => setOpen(false)} />
    </>
  );
}
