"use client";

/* Admin "Payments" tab: every order made on the site, e-books and guests included, paid or not.
 * An order is unpaid when nobody finished paying, or when the buyer's browser closed right after paying: "Check"
 * asks the payment gateway, and an order that was paid after all is settled there and then (receipt included). */

import { useCallback, useEffect, useState } from "react";
import PatrikaFrame from "@/components/PatrikaFrame";
import { adminPaymentCheck, adminPayments, ebookDownloadUrl, ADMIN_LIST_CAP, SiteApiError, type AdminPayment } from "@/lib/api/site";
import { Stat } from "./ToolLogTab";

const PERIODS = [["month", "This month"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["all", "All time"]] as const;
const SHOW = [["paid", "Paid"], ["unpaid", "Not paid"], ["all", "All"]] as const;
type Period = (typeof PERIODS)[number][0];
type Show = (typeof SHOW)[number][0];

/** What became of the customer's receipt (the server's email log). */
const RECEIPT: Record<string, string> = {
  sent: "Emailed", sending: "Being sent", skipped_no_recipient: "No email given", skipped_invalid: "Email not valid",
  failed: "Could not be sent", error: "Could not be sent",
};

const when = (p: AdminPayment) => p.verified_at ?? p.created_at;
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const sum = (rows: AdminPayment[]) => rows.reduce((s, p) => s + p.amount_inr, 0);

function periodStart(period: Period): number {
  if (period === "all") return 0;
  const now = new Date();
  const from = period === "month"
    ? new Date(now.getFullYear(), now.getMonth(), 1)
    : new Date(now.getFullYear(), now.getMonth(), now.getDate() - (Number(period) - 1));
  return from.getTime() / 1000;
}

/** 919812345678 or 9812345678 → { text: "+91 98123 45678", href: the WhatsApp chat } */
function whatsapp(raw: string | null) {
  const d = (raw ?? "").replace(/\D/g, "");
  if (d.length < 10 || d.length > 13) return null;
  const full = d.length === 10 ? `91${d}` : d;
  const text = full.length === 12 && full.startsWith("91") ? `+91 ${full.slice(2, 7)} ${full.slice(7)}` : `+${full}`;
  return { text, href: `https://wa.me/${full}` };
}

export default function PaymentsTab({ adminKey }: { adminKey: string }) {
  const [rows, setRows] = useState<AdminPayment[] | null>(null);
  const [period, setPeriod] = useState<Period>("month");
  const [show, setShow] = useState<Show>("paid");
  const [find, setFind] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState("");
  const [answer, setAnswer] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      setRows((await adminPayments(adminKey)).payments);
    } catch {
      setError("Could not load the payments");
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads when the tab opens
  useEffect(() => { void load(); }, [load]);

  async function check(id: string) {
    setChecking(id);
    let said: string;
    try {
      const { paid } = await adminPaymentCheck(adminKey, id);
      said = paid ? "Paid after all, now settled" : "Not paid";
      if (paid) await load();
    } catch (e) {
      said = e instanceof SiteApiError ? e.message.split(" | ")[0] : "Could not check";
    }
    setAnswer((a) => ({ ...a, [id]: said }));
    setChecking("");
  }

  const chip = (on: boolean) => ({ className: `btn btn-sm ${on ? "btn-secondary" : "btn-ghost"}`, style: { padding: "0.4rem 0.8rem", fontSize: "0.78rem" } });
  const th: React.CSSProperties = { textAlign: "left", padding: "0.45rem 0.6rem", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--gold-deep)", borderBottom: "1.5px solid var(--gold)", whiteSpace: "nowrap" };
  const td: React.CSSProperties = { padding: "0.5rem 0.6rem", fontSize: "0.82rem", borderBottom: "1px solid rgba(201,154,58,0.18)", verticalAlign: "top" };
  const small: React.CSSProperties = { color: "var(--muted)", fontSize: "0.72rem", overflowWrap: "anywhere" };

  const since = periodStart(period);
  const inPeriod = (rows ?? []).filter((p) => when(p) >= since);
  const paid = inPeriod.filter((p) => p.verified);
  const unpaid = inPeriod.filter((p) => !p.verified);
  const words = find.trim().toLowerCase();
  const digits = words.replace(/\D/g, "");
  // A search looks through everything, whatever period and status are chosen: a customer writes with a payment ID only.
  const shown = words
    ? (rows ?? []).filter((p) => [p.name, p.email, p.product, p.slug, p.payment_id, p.order_id, p.ref_code].some((v) => v?.toLowerCase().includes(words))
      || (digits.length >= 4 && /^[\d\s+-]+$/.test(words) && (p.whatsapp ?? "").includes(digits.length > 10 ? digits.slice(-10) : digits)))
    : show === "paid" ? paid : show === "unpaid" ? unpaid : inPeriod;

  const byProduct = Object.entries(paid.reduce<Record<string, AdminPayment[]>>((m, p) => {
    (m[p.product] ??= []).push(p);
    return m;
  }, {})).sort((a, b) => sum(b[1]) - sum(a[1]));

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "1rem" }}>
        {PERIODS.map(([id, label]) => (
          <button key={id} type="button" {...chip(period === id)} aria-pressed={period === id} onClick={() => setPeriod(id)}>{label}</button>
        ))}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()} disabled={loading}>⟳ Refresh</button>
      </div>

      {error && <p className="form-error" role="alert" style={{ marginBottom: "0.75rem" }}>{error}</p>}
      {!rows && !error && <p style={{ color: "var(--muted)" }}>Loading…</p>}

      {rows && (
        <>
          <div style={{ display: "flex", gap: "0.9rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
            <Stat label="Received" value={rupees(sum(paid))} sub="before the gateway's fee" />
            <Stat label="Paid orders" value={paid.length} />
            <Stat label="E-books sold" value={paid.filter((p) => p.kind === "rashifal-2027").length} />
            <Stat label="Not paid" value={unpaid.length} sub="payment window opened, not finished" />
          </div>

          {byProduct.length > 0 && (
            <PatrikaFrame style={{ padding: "0.9rem 1.1rem", marginBottom: "1.25rem" }}>
              <h3 style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>What was sold</h3>
              {byProduct.map(([product, list]) => (
                <div key={product} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", fontSize: "0.84rem", padding: "0.2rem 0" }}>
                  <span>{product} <span style={{ color: "var(--muted)" }}>× {list.length}</span></span>
                  <strong style={{ color: "var(--maroon-deep)", fontVariantNumeric: "tabular-nums" }}>{rupees(sum(list))}</strong>
                </div>
              ))}
            </PatrikaFrame>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "0.75rem" }}>
            {SHOW.map(([id, label]) => (
              <button key={id} type="button" {...chip(!words && show === id)} aria-pressed={!words && show === id} onClick={() => { setShow(id); setFind(""); }}>
                {label} ({id === "paid" ? paid.length : id === "unpaid" ? unpaid.length : inPeriod.length})
              </button>
            ))}
            <input type="search" className="form-input" style={{ flex: "1 1 220px", maxWidth: 360, padding: "0.45rem 0.7rem", fontSize: "0.85rem" }}
              aria-label="Search all payments" placeholder="Search name, phone, email, payment ID" value={find} onChange={(e) => setFind(e.target.value)} />
          </div>
          {words && <p style={{ ...small, marginBottom: "0.6rem" }}>{shown.length} found, all time, paid and not paid</p>}

          <PatrikaFrame style={{ padding: "0.75rem", overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
                <thead><tr>
                  <th style={th}>When</th><th style={th}>What</th><th style={th}>₹</th><th style={th}>Customer</th>
                  <th style={th}>Receipt</th><th style={th}>Payment</th>
                </tr></thead>
                <tbody>
                  {shown.map((p) => {
                    const wa = whatsapp(p.whatsapp);
                    return (
                      <tr key={p.order_id}>
                        <td style={{ ...td, whiteSpace: "nowrap" }}>
                          {new Date(when(p) * 1000).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td style={td}>
                          {p.product}
                          {p.ref_code && <div style={small}>Ref {p.ref_code}</div>}
                          {p.verified && p.kind === "rashifal-2027" && (
                            <div><a href={ebookDownloadUrl(p.order_id)} style={{ fontSize: "0.76rem" }}>Open the PDF</a></div>
                          )}
                        </td>
                        <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>{p.amount_inr.toLocaleString("en-IN")}</td>
                        <td style={td}>
                          {p.name || (p.user_id ? "Account" : "Guest")}
                          {wa && <div style={{ whiteSpace: "nowrap" }}><a href={wa.href} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.78rem" }}>{wa.text}</a></div>}
                          {p.email && <div style={small}>{p.email}</div>}
                        </td>
                        <td style={td}>{p.receipt ? RECEIPT[p.receipt] ?? p.receipt : p.verified ? "Not sent" : "—"}</td>
                        <td style={td}>
                          <strong style={{ color: p.verified ? "#1a7a3a" : "var(--saffron)" }}>{p.verified ? "Paid" : "Not paid"}</strong>
                          <div style={{ ...small, whiteSpace: "nowrap" }}>{p.payment_id ?? p.order_id}</div>
                          {!p.verified && (
                            <button type="button" className="btn btn-ghost btn-sm" style={{ marginTop: 4, padding: "0.25rem 0.7rem", fontSize: "0.74rem" }}
                              disabled={checking !== ""} onClick={() => void check(p.order_id)}>
                              {checking === p.order_id ? "Checking…" : "Check"}
                            </button>
                          )}
                          {answer[p.order_id] && <div style={small} role="status">{answer[p.order_id]}</div>}
                        </td>
                      </tr>
                    );
                  })}
                  {shown.length === 0 && (
                    <tr><td style={td} colSpan={6}>
                      {words ? "Nothing found" : show === "unpaid" ? "No unfinished orders in this period" : "No payments in this period"}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </PatrikaFrame>

          <p style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: "0.75rem" }}>
            Refunds made in the payment gateway are not shown here. &quot;Check&quot; asks the gateway about an order that was never
            confirmed here; if it was paid, it is counted and the customer gets the receipt.
            {rows.length >= ADMIN_LIST_CAP.payments && ` Only the latest ${ADMIN_LIST_CAP.payments} orders are loaded.`}
          </p>
        </>
      )}
    </>
  );
}
