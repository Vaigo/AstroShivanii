"use client";

/* Admin "Tool log" tab: what visitors entered in the free tools and what the API answered.
 * Data comes from GrahaAPI's site tool log (kept 90 days, saved only while its SITE_TOOL_LOG switch is on);
 * it loads when the tab opens, so the rest of the panel never waits for it. */

import { useCallback, useEffect, useState } from "react";
import PatrikaFrame from "@/components/PatrikaFrame";
import {
  adminToolLog, adminToolLogs, adminToolLogSummary,
  type ToolLogEntry, type ToolLogRow, type ToolLogSummary,
} from "@/lib/api/site";

/** The site tool behind each endpoint (lib/api/endpoints.ts). Unknown paths show as they are. */
const TOOL_NAMES: Record<string, string> = {
  "/v1/kundli/full": "Kundli",
  "/v1/dasha/mahadasha": "Kundli · dasha list",
  "/v1/milan/ashtakoot": "Matching",
  "/v1/milan/mangal-dosha": "Matching · Manglik",
  "/v1/panchang/full": "Panchang",
  "/v1/panchang/rahu-kaal": "Rahu Kaal",
  "/v1/panchang/muhurta": "Panchang · muhurta",
  "/v1/panchang/festivals": "Festivals",
  "/v1/muhurta/full": "Choghadiya",
  "/v1/muhurta/find": "Muhurta dates",
  "/v1/rashifal/daily": "Rashifal · daily",
  "/v1/rashifal/weekly": "Rashifal · weekly",
  "/v1/tarot/draw": "Tarot",
  "/v1/tarot/yes-no": "Tarot: yes or no",
  "/v1/transits/sade-sati": "Sade Sati",
  "/v1/rajyog/special-yogas": "Kaal Sarp dosha",
  "/v1/lalkitab/full": "Lal Kitab",
  "/v1/remedies/colors": "Lucky colours",
  "/v1/numerology/personal-year": "Personal year",
  "/v1/numerology/karmic-debt": "Karmic debt",
  "/v1/numerology/missing-numbers": "Missing numbers",
  "/v1/numerology/first-letter": "Favourable letter",
  "/v1/numerology/name-correction": "Name correction",
  "/v1/varshphal/year-lord": "Varshphal · year lord",
  "/v1/varshphal/muntha": "Varshphal · muntha",
  "/v1/rectification/ascendant-options": "Time rectification",
  "/v1/rectification/kp-ruling-planets": "Time rectification · KP",
};
const toolName = (path: string) => TOOL_NAMES[path] ?? path;

const DAY_CHOICES = [1, 7, 30, 90] as const;

function fmtTime(unix: number): string {
  return new Date(unix * 1000).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** One line for the list: the inputs that matter, whatever the tool. */
function inputSummary(req: unknown, query: string): string {
  const parts: string[] = [];
  const birth = (b: Record<string, unknown>) =>
    [b.name, b.dob, b.tob, b.lat != null && b.lon != null ? `${Number(b.lat).toFixed(2)},${Number(b.lon).toFixed(2)}` : null]
      .filter(Boolean).join(" ");
  if (req && typeof req === "object" && !Array.isArray(req)) {
    const r = req as Record<string, unknown>;
    if (r.person1 && r.person2) parts.push(`${birth(r.person1 as Record<string, unknown>)}  ×  ${birth(r.person2 as Record<string, unknown>)}`);
    else if (r.dob) parts.push(birth(r));
    for (const k of ["date", "from_date", "to_date", "rashi", "purpose", "spread", "question", "year"]) {
      if (r[k] != null && r[k] !== "") parts.push(`${k}: ${String(r[k])}`);
    }
    if (parts.length === 0) parts.push(JSON.stringify(r).slice(0, 120));
  } else if (typeof req === "string") {
    parts.push(req.slice(0, 120));
  }
  if (query) parts.push(`?${query}`);
  return parts.join(" · ");
}

export function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div style={{ background: "var(--panel)", border: "1.5px solid rgba(201,154,58,0.45)", borderRadius: 3, padding: "0.9rem 1.1rem", flex: 1, minWidth: 140 }}>
      <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--gold-deep)" }}>{label}</div>
      <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.6rem", color: "var(--maroon-deep)", fontVariantNumeric: "tabular-nums" }}>{value}</div>
      {sub && <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{sub}</div>}
    </div>
  );
}

function JsonBlock({ title, value }: { title: string; value: unknown }) {
  const text = value === undefined || value === null ? "—" : typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
        <strong style={{ fontSize: "0.78rem", color: "var(--maroon-deep)" }}>{title}</strong>
        <button type="button" className="btn btn-ghost btn-sm" style={{ padding: "0.2rem 0.6rem", fontSize: "0.72rem" }}
          onClick={() => { void navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre style={{ margin: 0, maxHeight: 420, overflow: "auto", background: "#fffaf0", border: "1px solid rgba(201,154,58,0.35)",
        borderRadius: 3, padding: "0.7rem", fontSize: "0.72rem", lineHeight: 1.45, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {text}
      </pre>
    </div>
  );
}

export default function ToolLogTab({ adminKey }: { adminKey: string }) {
  const [days, setDays] = useState<number>(30);
  const [path, setPath] = useState("");
  const [failedOnly, setFailedOnly] = useState(false);
  const [summary, setSummary] = useState<ToolLogSummary | null>(null);
  const [rows, setRows] = useState<ToolLogRow[]>([]);
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState<ToolLogEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError(""); setOpen(null);
    try {
      const [s, r] = await Promise.all([
        adminToolLogSummary(adminKey, days),
        adminToolLogs(adminKey, { days, path: path || undefined, failed: failedOnly }),
      ]);
      setSummary(s); setRows(r.rows); setMore(r.rows.length === 100);
    } catch {
      setError("Could not load the tool log");
    } finally {
      setLoading(false);
    }
  }, [adminKey, days, path, failedOnly]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads on open and whenever a filter changes
  useEffect(() => { void load(); }, [load]);

  async function loadMore() {
    const last = rows[rows.length - 1];
    if (!last) return;
    setLoading(true);
    try {
      const r = await adminToolLogs(adminKey, { days, path: path || undefined, failed: failedOnly, beforeId: last.id });
      setRows((prev) => [...prev, ...r.rows]); setMore(r.rows.length === 100);
    } catch {
      setError("Could not load more rows");
    } finally {
      setLoading(false);
    }
  }

  async function openRow(id: number) {
    try {
      setOpen(await adminToolLog(adminKey, id));
    } catch {
      setError("Could not open that entry");
    }
  }

  const th: React.CSSProperties = { textAlign: "left", padding: "0.45rem 0.6rem", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--gold-deep)", borderBottom: "1.5px solid var(--gold)" };
  const td: React.CSSProperties = { padding: "0.45rem 0.6rem", fontSize: "0.8rem", borderBottom: "1px solid rgba(201,154,58,0.18)", verticalAlign: "top" };
  const t = summary?.totals;
  const maxDay = Math.max(...(summary?.by_day.map((d) => d.calls) ?? [1]), 1);

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "1rem" }}>
        {DAY_CHOICES.map((d) => (
          <button key={d} type="button" className={`btn btn-sm ${days === d ? "btn-secondary" : "btn-ghost"}`}
            style={{ padding: "0.4rem 0.8rem", fontSize: "0.78rem" }} onClick={() => setDays(d)}>
            {d === 1 ? "Last 24 hours" : `Last ${d} days`}
          </button>
        ))}
        <select className="form-input" style={{ width: 220, padding: "0.4rem 0.6rem", fontSize: "0.82rem" }}
          value={path} onChange={(e) => setPath(e.target.value)} aria-label="Tool">
          <option value="">All tools</option>
          {(summary?.by_tool ?? []).map((tl) => <option key={tl.path} value={tl.path}>{toolName(tl.path)}</option>)}
        </select>
        <label style={{ fontSize: "0.82rem", display: "flex", gap: "0.35rem", alignItems: "center" }}>
          <input type="checkbox" checked={failedOnly} onChange={(e) => setFailedOnly(e.target.checked)} /> Errors only
        </label>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()} disabled={loading}>⟳ Refresh</button>
      </div>

      {error && <p className="form-error" style={{ marginBottom: "0.75rem" }}>{error}</p>}

      {summary && !summary.enabled && (
        <p style={{ background: "#fff4dc", border: "1px solid var(--gold)", borderRadius: 3, padding: "0.6rem 0.8rem", fontSize: "0.84rem", marginBottom: "1rem" }}>
          Saving is switched off on the server, so no new visits are being recorded. It starts once SITE_TOOL_LOG is set to
          &quot;on&quot;, after the privacy policy update.
        </p>
      )}

      {t && (
        <div style={{ display: "flex", gap: "0.9rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
          <Stat label="Tool uses" value={t.calls.toLocaleString("en-IN")} sub={days === 1 ? "last 24 hours" : `last ${days} days`} />
          <Stat label="Visitors" value={t.visitors.toLocaleString("en-IN")} sub="different devices/networks" />
          <Stat label="Uses per visitor" value={t.visitors ? (t.calls / t.visitors).toFixed(1) : "—"} />
          <Stat label="Errors" value={t.errors.toLocaleString("en-IN")} sub={t.calls ? `${((t.errors / t.calls) * 100).toFixed(1)}% of uses` : undefined} />
        </div>
      )}

      {summary && summary.by_tool.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1rem", marginBottom: "1.25rem" }}>
          <PatrikaFrame>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "0.6rem" }}>By tool</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr><th style={th}>Tool</th><th style={th}>Uses</th><th style={th}>Visitors</th><th style={th}>Errors</th><th style={th}>Avg</th></tr></thead>
              <tbody>
                {summary.by_tool.map((tl) => (
                  <tr key={tl.path} style={{ cursor: "pointer" }} onClick={() => setPath(tl.path)} title={tl.path}>
                    <td style={td}>{toolName(tl.path)}</td>
                    <td style={td}>{tl.calls}</td>
                    <td style={td}>{tl.visitors}</td>
                    <td style={{ ...td, color: tl.errors ? "#b3423a" : undefined }}>{tl.errors}</td>
                    <td style={td}>{tl.avg_ms} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PatrikaFrame>
          <PatrikaFrame>
            <h3 style={{ fontSize: "0.95rem", marginBottom: "0.6rem" }}>By day (uses · visitors)</h3>
            <div style={{ display: "grid", gap: "0.35rem", maxHeight: 300, overflowY: "auto" }}>
              {[...summary.by_day].reverse().map((d) => (
                <div key={d.day} style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <span style={{ width: 92, fontSize: "0.76rem", color: "var(--ink-light)" }}>
                    {new Date(`${d.day}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })}
                  </span>
                  <div style={{ flex: 1, background: "rgba(201,154,58,0.15)", borderRadius: 2, height: 12 }}>
                    <div style={{ width: `${Math.max((d.calls / maxDay) * 100, 3)}%`, height: "100%", borderRadius: 2, background: "linear-gradient(90deg, var(--gold), var(--saffron))" }} />
                  </div>
                  <span style={{ width: 70, fontSize: "0.76rem", fontWeight: 700, color: "var(--maroon-deep)", fontVariantNumeric: "tabular-nums" }}>{d.calls} · {d.visitors}</span>
                </div>
              ))}
            </div>
          </PatrikaFrame>
        </div>
      )}

      {open && (
        <PatrikaFrame>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <strong style={{ color: "var(--maroon-deep)" }}>
              #{open.id} · {toolName(open.path)} · {fmtTime(open.at)} · status {open.status} · {open.duration_ms} ms
            </strong>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(null)}>Close</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1rem" }}>
            <JsonBlock title={`What the visitor sent${open.query ? ` (?${open.query})` : ""}`} value={open.request} />
            <JsonBlock title={open.response_kept ? "What we answered" : "What we answered (too large to keep)"} value={open.response} />
          </div>
        </PatrikaFrame>
      )}

      <PatrikaFrame>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
            <thead><tr><th style={th}>When</th><th style={th}>Tool</th><th style={th}>What they entered</th><th style={th}>Result</th><th style={th}>Visitor</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} style={{ cursor: "pointer", background: open?.id === r.id ? "rgba(201,154,58,0.12)" : undefined }} onClick={() => void openRow(r.id)}>
                  <td style={{ ...td, whiteSpace: "nowrap" }}>{fmtTime(r.at)}</td>
                  <td style={td}>{toolName(r.path)}</td>
                  <td style={{ ...td, fontFamily: "monospace", fontSize: "0.74rem" }}>{inputSummary(r.request, r.query)}</td>
                  <td style={{ ...td, whiteSpace: "nowrap", color: r.status >= 400 ? "#b3423a" : undefined }}>
                    {r.status >= 400 ? `Error ${r.status}` : "OK"} · {r.duration_ms} ms
                  </td>
                  <td style={{ ...td, fontFamily: "monospace", fontSize: "0.72rem", color: "var(--muted)" }}>{r.visitor.slice(0, 6)}</td>
                </tr>
              ))}
              {rows.length === 0 && !loading && (
                <tr><td style={td} colSpan={5}>{summary?.enabled === false && !summary.first_at ? "Nothing saved yet" : "No tool uses in this range"}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {more && (
          <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: "0.75rem" }} onClick={() => void loadMore()} disabled={loading}>
            Load older
          </button>
        )}
        <p style={{ fontSize: "0.74rem", color: "var(--muted)", marginTop: "0.75rem" }}>
          Kept {summary?.keep_days ?? 90} days, then deleted automatically. &quot;Visitor&quot; is a scrambled code made from the network address, not the address itself.
          Click a row to see the full request and answer.
        </p>
      </PatrikaFrame>
    </>
  );
}
