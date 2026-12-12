"use client";

/* Admin "Visitors" tab: page views on the site, per day, top pages and where visitors came from.
 * Data comes from GrahaAPI's page-view counter (no cookie, no IP; a visitor code that changes every day, so
 * "visitors" over several days counts a returning person once per day). Counted only while SITE_PAGEVIEWS is on. */

import { useCallback, useEffect, useState } from "react";
import PatrikaFrame from "@/components/PatrikaFrame";
import { adminPageViews, type PageViewSummary } from "@/lib/api/site";
import { Stat } from "./ToolLogTab";

const DAY_CHOICES = [1, 7, 30, 90] as const;

export default function VisitorsTab({ adminKey }: { adminKey: string }) {
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<PageViewSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      setData(await adminPageViews(adminKey, days));
    } catch {
      setError("Could not load page views");
    } finally {
      setLoading(false);
    }
  }, [adminKey, days]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads on open and whenever the period changes
  useEffect(() => { void load(); }, [load]);

  const th: React.CSSProperties = { textAlign: "left", padding: "0.45rem 0.6rem", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--gold-deep)", borderBottom: "1.5px solid var(--gold)" };
  const td: React.CSSProperties = { padding: "0.45rem 0.6rem", fontSize: "0.8rem", borderBottom: "1px solid rgba(201,154,58,0.18)" };
  const t = data?.totals;
  const today = data?.by_day.at(-1);
  const maxDay = Math.max(...(data?.by_day.map((d) => d.views) ?? [1]), 1);
  const period = days === 1 ? "today (India)" : `last ${days} days`;

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "1rem" }}>
        {DAY_CHOICES.map((d) => (
          <button key={d} type="button" className={`btn btn-sm ${days === d ? "btn-secondary" : "btn-ghost"}`}
            style={{ padding: "0.4rem 0.8rem", fontSize: "0.78rem" }} onClick={() => setDays(d)}>
            {d === 1 ? "Today" : `Last ${d} days`}
          </button>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()} disabled={loading}>⟳ Refresh</button>
      </div>

      {error && <p className="form-error" style={{ marginBottom: "0.75rem" }}>{error}</p>}

      {data && !data.enabled && (
        <p style={{ background: "#fff4dc", border: "1px solid var(--gold)", borderRadius: 3, padding: "0.6rem 0.8rem", fontSize: "0.84rem", marginBottom: "1rem" }}>
          Counting is switched off on the server. It starts once SITE_PAGEVIEWS is set to &quot;on&quot;.
        </p>
      )}

      {t && (
        <div style={{ display: "flex", gap: "0.9rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
          <Stat label="Page views" value={t.views.toLocaleString("en-IN")} sub={period} />
          <Stat label="Visitors" value={t.visitor_days.toLocaleString("en-IN")} sub={days === 1 ? "today" : "added up day by day"} />
          <Stat label="Pages per visitor" value={t.visitor_days ? (t.views / t.visitor_days).toFixed(1) : "—"} />
          <Stat label="Today" value={today ? `${today.views} · ${today.visitors}` : "—"} sub="views · visitors" />
        </div>
      )}

      {data && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem", marginBottom: "1.25rem" }}>
          <PatrikaFrame>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "0.6rem" }}>By day (views · visitors)</h3>
            {data.by_day.length === 0 && <p style={{ fontSize: "0.84rem", color: "var(--muted)" }}>No page views yet.</p>}
            <div style={{ display: "grid", gap: "0.35rem", maxHeight: 340, overflowY: "auto" }}>
              {[...data.by_day].reverse().map((d) => (
                <div key={d.day} style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <span style={{ width: 92, fontSize: "0.76rem", color: "var(--ink-light)" }}>
                    {new Date(`${d.day}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })}
                  </span>
                  <div style={{ flex: 1, background: "rgba(201,154,58,0.15)", borderRadius: 2, height: 12 }}>
                    <div style={{ width: `${Math.max((d.views / maxDay) * 100, 3)}%`, height: "100%", borderRadius: 2, background: "linear-gradient(90deg, var(--gold), var(--saffron))" }} />
                  </div>
                  <span style={{ width: 80, fontSize: "0.76rem", fontWeight: 700, color: "var(--maroon-deep)", fontVariantNumeric: "tabular-nums" }}>{d.views} · {d.visitors}</span>
                </div>
              ))}
            </div>
          </PatrikaFrame>

          <PatrikaFrame>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "0.6rem" }}>Top pages</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr><th style={th}>Page</th><th style={th}>Views</th></tr></thead>
              <tbody>
                {data.top_pages.map((p) => (
                  <tr key={p.path}>
                    <td style={{ ...td, wordBreak: "break-all" }}><a href={p.path} target="_blank" rel="noopener noreferrer">{p.path}</a></td>
                    <td style={{ ...td, fontVariantNumeric: "tabular-nums" }}>{p.views}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PatrikaFrame>

          <PatrikaFrame>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "0.6rem" }}>Where visitors came from</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr><th style={th}>Site</th><th style={th}>Visits</th></tr></thead>
              <tbody>
                {data.referrers.map((r) => (
                  <tr key={r.host || "-"}>
                    <td style={td}>{r.host || "Direct / app / not shared"}</td>
                    <td style={{ ...td, fontVariantNumeric: "tabular-nums" }}>{r.views}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PatrikaFrame>
        </div>
      )}

      <p style={{ fontSize: "0.76rem", color: "var(--muted)" }}>
        No cookies and no IP addresses. A visitor gets a new anonymous code every day, so someone who comes back on
        three days counts as three visitors. Browsers that ask not to be tracked are not counted, and neither are search
        engine crawlers.
      </p>
    </>
  );
}
