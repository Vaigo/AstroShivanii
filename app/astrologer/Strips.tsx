"use client";
/** A stretch of time as rows of coloured pieces with one needle, and the astrologer's own city. */
import { useEffect, useRef, useState } from "react";
import PlaceSearch, { type Place } from "@/components/PlaceSearch";
import { HERE_TZ, nowAt } from "./data";
import { useHelp } from "./Term";

export interface Piece { from: string; to: string; text: React.ReactNode; tone?: "good" | "bad" | "mid" | ""; title: string; out?: boolean; press?: () => void }
const ms = (iso: string) => Date.parse(`${iso.slice(0, 16)}Z`);

/** Under a strip: the whole text of the pressed piece. A mouse reads it by lying over the piece, a finger cannot. */
export const Said = ({ text, hi }: { text?: string; hi: boolean }) => <p className={`wb-said${text ? " on" : ""}`} role="status">{text || (hi ? "किसी भी हिस्से को दबाएँ, पूरी जानकारी यहाँ दिखेगी।" : "Press any piece to read the whole of it here.")}</p>;

export function Strips({ from, to, ticks, rows, at, atText, className }: {
  from: string; to: string; ticks: Array<{ at: string; text: string }>; rows: Array<{ name: React.ReactNode; key: string; pieces: Piece[] }>; at?: string; atText?: string; className?: string;
}) {
  const t0 = ms(from), span = ms(to) - t0, x = (iso: string) => Math.max(0, Math.min(100, ((ms(iso) - t0) / span) * 100));
  const needle = at && ms(at) >= t0 && ms(at) <= t0 + span ? x(at) : null;
  const box = useRef<HTMLDivElement>(null), { hi } = useHelp(), [told, setTold] = useState(""), said = rows.flatMap((r) => r.pieces).find((p) => p.from + p.title === told);
  // on a phone the strips are wider than the screen: bring the needle into sight
  useEffect(() => {
    const el = box.current, line = el?.querySelector("s");
    if (!el || !line || el.scrollWidth <= el.clientWidth) return;
    const left = line.getBoundingClientRect().left - el.getBoundingClientRect().left;
    if (left < 100 || left > el.clientWidth - 24) el.scrollLeft += left - el.clientWidth * 0.6;
  }, [needle]);
  return (
    <div ref={box} className={`wb-card wb-strips needled ${className ?? ""}`}>
      <div className="wb-strip months"><b /><div>{ticks.map((m) => x(m.at) < 97 && <span key={m.at} style={{ left: `${x(m.at)}%` }}>{m.text}</span>)}</div></div>
      {rows.map((r) => (
        <div key={r.key} className="wb-strip"><b>{r.name}</b>
          <div>{r.pieces.map((p) => { const a = x(p.from), w = x(p.to) - a; return w > 0.05 && <span key={p.from + p.title} className={`${p.tone ?? ""}${p.out ? " out" : ""}${p.press ? " tap" : ""}${p === said ? " said" : ""}`} onClick={() => { setTold(p.from + p.title); p.press?.(); }} style={{ left: `${a}%`, width: `${w}%` }} title={p.title}><q>{p.text}</q></span>; })}
            {needle !== null && <s style={{ left: `${needle}%` }} />}</div>
        </div>
      ))}
      {needle !== null && atText && <div className="wb-strip months"><b /><div><span className="now" style={{ left: `${needle}%` }}>{atText}</span></div></div>}
      <Said text={said?.title} hi={hi} />
    </div>
  );
}

/* ── the astrologer's own city: kept in this browser, used by the panchang and KP's ruling planets ── */
const DELHI: Place = { label: "New Delhi, Delhi", lat: 28.6139, lon: 77.209, tzName: "Asia/Kolkata" };
const KEY = "wb-here";
function kept(key: string, first = DELHI): Place {
  try {
    const p = JSON.parse(localStorage.getItem(key) ?? "null") as Place | null;
    return p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && p.label && p.tzName ? p : first;
  } catch { return first; }
}
/** `key`: another city to remember beside the astrologer's own, like the capital a year is read for. `own`: until one is
 *  chosen it is the astrologer's own city, not Delhi. */
export function useHere(key = KEY, own = false): [Place, (p: Place) => void] {
  const [place, set] = useState<Place>(() => kept(key, own ? kept(KEY) : DELHI));
  return [place, (p) => { set(p); try { localStorage.setItem(key, JSON.stringify(p)); } catch { /* private window: the city lasts until the page closes */ } }];
}
/** The wall clock of a place now, "2026-12-25T14:05". */
export const nowIn = (zone: string) => new Date().toLocaleString("sv-SE", { timeZone: zone }).replace(" ", "T").slice(0, 16);

/** What the clock of `zone` shows when a clock at UTC offset `tz` shows `at`: the offset of that very day, summer time included. */
export const inZone = (at: string, tz: number, zone: string) => new Date(Date.parse(`${at.slice(0, 16)}Z`) - tz * 3600_000).toLocaleString("sv-SE", { timeZone: zone }).replace(" ", "T").slice(0, 16);
/** What the astrologer's own clock shows when the clock of `zone` shows `at`: for opening the transits of a moment found there. */
export function onMyClock(at: string, zone: string): string {
  const utc = Date.parse(`${at.slice(0, 16)}Z`), shown = (ms: number) => Date.parse(`${new Date(ms).toLocaleString("sv-SE", { timeZone: zone }).replace(" ", "T").slice(0, 16)}Z`);
  let ms = 2 * utc - shown(utc);
  ms += utc - shown(ms); // the offset of that very moment, should summer time begin in between
  return nowAt(HERE_TZ(), ms);
}

export function City({ place, set, hi }: { place: Place; set: (p: Place) => void; hi: boolean }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className="wb-city" onClick={() => setOpen(true)}><b>{place.label.split(",")[0]}</b><i>{hi ? "शहर बदलें" : "Change city"}</i></button>;
  return <div className="wb-cityfind"><PlaceSearch value={null} onSelect={(p) => { if (p) { set(p); setOpen(false); } }} label={hi ? "शहर" : "City"} /><button type="button" className="wb-link" onClick={() => setOpen(false)}>{hi ? "रहने दें" : "Cancel"}</button></div>;
}
