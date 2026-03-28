"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.push("/");
    } else {
      setError("Wrong password");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg-primary)",
    }}>
      <div style={{ width: 360, textAlign: "center" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: 4 }}>
          <span className="gradient-text">PROMOTER OS</span>
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "2rem" }}>
          Box Boys Rising Radar
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoFocus
            style={{
              width: "100%", padding: "0.75rem 1rem", fontSize: "1rem", marginBottom: "1rem",
              background: "var(--bg-card)", border: "1px solid var(--border)",
              color: "var(--text-primary)", borderRadius: 8, textAlign: "center",
            }}
          />
          {error && <p style={{ color: "var(--accent-red)", fontSize: "0.85rem", marginBottom: "0.75rem" }}>{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", padding: "0.75rem", fontSize: "0.9rem" }}>
            {loading ? "..." : "Enter"}
          </button>
        </form>
      </div>
    </div>
  );
}
