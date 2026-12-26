"use client";
/** Pieces every tool shares: one look for headings, switches, downloads and waiting. */
import { useEffect, useRef, useState } from "react";
import Chart from "./Chart";
import { saveCsv, savePng, type Cell } from "./download";
import { pickMessageLang } from "@/lib/hindi-labels";
import { GRAHA, SIGNS, type Client, type DeskOptions, type Graha, type Two } from "./data";
import { AGAIN, call, useAgain, type SaveState } from "./desk";

export type Style = DeskOptions["chart"];
export interface ToolProps { client: Client; hi: boolean; style: Style; setStyle: (s: Style) => void }

export const Dot = ({ g }: { g: Graha }) => <i className="wb-dot" style={{ background: GRAHA[g].color }} aria-hidden="true" />;
export const gname = (g: Graha, hi: boolean) => (hi ? GRAHA[g].hi : GRAHA[g].en);
export const sname = (s: number, hi: boolean) => (hi ? SIGNS[s].hi : SIGNS[s].en);
/** The red line on a ribbon, `x` percent from its start. Its words lean inwards near an end, so they stay on the screen. */
export const Needle = ({ x, text }: { x: number; text: string }) => x <= 0 || x >= 100 ? null : (
  <i className="wb-needle" style={{ left: `${x}%` }}><span style={{ transform: `translateX(-${x < 15 ? (x / 15) * 50 : x > 85 ? 100 - ((100 - x) / 15) * 50 : 50}%)` }}>{text}</span></i>);
export const todayYear = (at: string, hi: boolean) => `${hi ? "आज" : "today"} ${at.slice(0, 4)}`;
export const say = (t: Two, hi: boolean) => (hi ? t.hi : t.en);
/** "सूर्य, मंगल और शनि" */
export const names = (list: Graha[], hi: boolean) => list.map((g) => gname(g, hi)).join(", ").replace(/, ([^,]*)$/, hi ? " और $1" : " and $1");
export const G = ({ g, hi }: { g: Graha; hi: boolean }) => <span className="wb-g"><Dot g={g} />{gname(g, hi)}</span>;

/** Asks the server for a tool's numbers; `null` body = nothing to ask yet. Old numbers stay until the new ones come. */
export function useTool<T>(path: string, body: unknown | null): { data: T | null; error: string; busy: boolean } {
  const key = body === null ? "" : JSON.stringify(body);
  const again = useAgain();
  const [got, setGot] = useState<{ key: string; data: T | null; error: string }>({ key: "", data: null, error: "" });
  useEffect(() => {
    if (!key) return;
    let live = true;
    call<T>(path, JSON.parse(key)).then((data) => live && setGot({ key, data, error: "" }), (e: Error) => live && setGot((g) => ({ key, data: g.data, error: e.message })));
    return () => { live = false; };
  }, [path, key, again]);
  return { data: got.data, error: got.key === key ? got.error : "", busy: got.key !== key };
}

/** What went wrong, in the chosen language, with a button that asks again. */
export function Failed({ error, hi }: { error: string; hi: boolean }) {
  return <p className="wb-err big" role="alert">{pickMessageLang(error, hi)} <button type="button" className="wb-link" onClick={() => window.dispatchEvent(new Event(AGAIN))}>{hi ? "फिर कोशिश करें" : "Try again"}</button></p>;
}
/** The state of a text that saves itself. */
export function Saved({ state, hi, retry }: { state: SaveState; hi: boolean; retry: () => void }) {
  return <span className={`wb-saved ${state}`} role="status">{state === "bad"
    ? <>{hi ? "सेव नहीं हुआ" : "Not saved"} <button type="button" className="wb-link" onClick={retry}>{hi ? "फिर सेव करें" : "Save again"}</button></>
    : state === "ok" ? (hi ? "सेव हो गया" : "Saved") : state === "busy" ? (hi ? "सेव हो रहा है" : "Saving") : ""}</span>;
}

export function Wait({ error, hi }: { error: string; hi: boolean }) {
  return error ? <Failed error={error} hi={hi} /> : <p className="wb-wait">{hi ? "हिसाब हो रहा है" : "Working it out"}</p>;
}

export function PageHead({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return <header className="wb-pagehead"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children && <div className="wb-actions">{children}</div>}</header>;
}

export function Switch<T extends string>({ value, set, options, label }: { value: T; set: (v: T) => void; options: Array<[T, string]>; label: string }) {
  return <div className="wb-switch" role="group" aria-label={label}>{options.map(([v, t]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => set(v)}>{t}</button>)}</div>;
}
export const StyleSwitch = ({ hi, style, setStyle }: { hi: boolean; style: Style; setStyle: (s: Style) => void }) =>
  <Switch value={style} set={setStyle} label={hi ? "कुंडली की शैली" : "Chart style"} options={[["north", hi ? "उत्तर" : "North"], ["south", hi ? "दक्षिण" : "South"], ["east", hi ? "पूर्व" : "East"]]} />;

export const Csv = ({ hi, name, rows }: { hi: boolean; name: string; rows: () => Cell[][] }) =>
  <button type="button" className="wb-get" onClick={() => saveCsv(name, rows())}>{hi ? "एक्सेल में लें" : "Save for Excel"}</button>;

/** A chart with its own heading and a button that saves it as a picture. */
export function ChartCard({ title, small, client, hi, className, extra, children, draw, ...chart }: React.ComponentProps<typeof Chart> & { title: string; small?: boolean; client: Client; className?: string; extra?: React.ReactNode; children?: React.ReactNode; draw?: React.ReactNode }) {
  const box = useRef<HTMLElement>(null);
  return (
    <section className={`wb-card wb-charts ${className ?? ""}`} ref={box}>
      <header><h2>{title}</h2>{extra}<button type="button" className="wb-get" onClick={() => { const svg = box.current?.querySelector("svg"); if (svg) void savePng(svg, `${client.name} ${title}`, `${client.name} · ${title}`, `${client.dob}, ${client.tob}, ${client.place.split(",")[0]} · astroshivanii.com`); }}>{hi ? "चित्र लें" : "Picture"}</button></header>
      {draw ?? <Chart {...chart} small={small} hi={hi} />}
      {children}
    </section>
  );
}

/** A plain table: first column names the row. `on` marks one row. */
export function Table({ head, rows, on, press, className }: { head: React.ReactNode[]; rows: Array<{ key: string; cells: React.ReactNode[] }>; on?: string | null; press?: (key: string) => void; className?: string }) {
  return (
    <div className="wb-scroll">
      <table className={`wb-table ${className ?? ""}`}>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.key} className={`${on === r.key ? "on" : ""}${press ? " tap" : ""}`} onClick={press && (() => press(r.key))}>{r.cells.map((c, i) => <td key={i}>{i === 0 && press ? <button type="button" aria-pressed={on === r.key}>{c}</button> : c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export const Tag = ({ k, children }: { k?: "good" | "bad" | "mid" | ""; children: React.ReactNode }) => <i className={`wb-tag ${k ?? ""}`}>{children}</i>;
