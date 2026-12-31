"use client";
/** Pieces every tool shares: one look for headings, switches, downloads and waiting. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import Chart from "./Chart";
import DeskIcon from "./DeskIcon";
import { drawPng, saveCsv, savePng, sendPng, stampOf, waText, type Cell, type Sent, type Stamp } from "./download";
import { pickMessageLang } from "@/lib/hindi-labels";
import { birthOf, GRAHA, HERE_TZ, nowAt, SIGNS, type Client, type DeskOptions, type Graha, type Two } from "./data";
import { AGAIN, call, useAgain, useMark, type SaveState } from "./desk";
import type { Answers, Path } from "./inchart";
import type { Line } from "./read";
import OnPage from "./OnPage";
import { Term, useHelp, Word } from "./Term";

export type Style = DeskOptions["chart"];
export interface ToolProps { client: Client; hi: boolean; style: Style; setStyle: (s: Style) => void }

export const Dot = ({ g }: { g: Graha }) => <i className="wb-dot" style={{ background: GRAHA[g].color }} aria-hidden="true" />;
export const gname = (g: Graha, hi: boolean) => (hi ? GRAHA[g].hi : GRAHA[g].en);
export const sname = (s: number, hi: boolean) => (hi ? SIGNS[s].hi : SIGNS[s].en);
/** The red line on a ribbon, `x` percent from its start. Its words lean inwards near an end, so they stay on the screen. */
const Needle = ({ x, text }: { x: number; text: string }) => x <= 0 || x >= 100 ? null : (
  <i className="wb-needle" style={{ left: `${x}%` }}><span style={{ transform: `translateX(-${x < 15 ? (x / 15) * 50 : x > 85 ? 100 - ((100 - x) / 15) * 50 : 50}%)` }}>{text}</span></i>);
export const todayYear = (at: string, hi: boolean) => `${hi ? "आज" : "today"} ${at.slice(0, 4)}`;
/** One period of a ribbon: `cls` and `small` are for the computer, where its width is its length; `when` is what a phone says under the full name. */
export type Piece = { key: string; name: string; short: ReactNode; color: string; w: number; when: string; cls?: string; small?: ReactNode; said?: string; on?: boolean; now?: boolean; open?: () => void };
/** Periods side by side with a needle at `x`. On a phone each is a tile with its full name and dates, they slide, and the running one comes into view (phone.css). */
export function Life({ list, x, text, hi, label, className = "" }: { list: Piece[]; x: number; text: string; hi: boolean; label?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null), n = list.findIndex((p) => p.now), first = list[0]?.key;
  useEffect(() => {
    const b = box.current, tile = b?.children[n] as HTMLElement | undefined;
    if (b && tile && b.scrollWidth > b.clientWidth + 1) b.scrollLeft = tile.offsetLeft - (b.clientWidth - tile.offsetWidth) / 2;
  }, [n, first]);
  return (
    <div className={`wb-life${className}`} aria-label={label} ref={box}>
      {list.map((p) => {
        const said = p.said ?? `${p.name} ${p.when}`, all = { className: `${p.open ? "" : "seg"}${p.on ? " on" : ""}${p.now ? " now" : ""}`.trim(), style: { width: `${p.w}%`, borderTopColor: p.color }, title: said };
        const inner = <><b className={p.cls ?? ""}><span>{p.name}</span><i>{p.short}</i></b>{p.small && <small>{p.small}</small>}<em>{p.when}{p.now && <q>{hi ? "अभी" : "now"}</q>}</em></>;
        return p.open ? <button key={p.key} type="button" {...all} aria-label={said} onClick={p.open}>{inner}</button> : <div key={p.key} {...all}>{inner}</div>;
      })}
      <Needle x={x} text={text} />
    </div>
  );
}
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

/** The same question the tool itself asks, so an answer that is already here is not asked for again. */
function bodyOf(path: Path, client: Client): unknown {
  const birth = birthOf(client), tz = HERE_TZ(), now = nowAt(tz), at = now.slice(0, 14) + "00";
  if (path === "gochar") return { birth, at, at_tz: tz, months: 12 };
  if (path === "special" || path === "sbc") return { birth, at, at_tz: tz };
  if (path === "varsh") return { birth, year: Math.max(+client.dob.slice(0, 4), now.slice(5, 10) < client.dob.slice(5) ? +now.slice(0, 4) - 1 : +now.slice(0, 4)) };
  return birth;
}
/** A whole tool's answer for the open client, for the places that only read from it. */
export const useAnswer = <P extends Path>(path: P, client: Client, on = true) => useTool<Answers[P]>(path, on ? bodyOf(path, client) : null);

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

/** `term`: the word this page is about; "यह क्या है?" stands beside the title. */
export function PageHead({ title, sub, term, children }: { title: string; sub?: React.ReactNode; term?: string; children?: React.ReactNode }) {
  const { hi } = useHelp();
  return <><header className="wb-pagehead"><div><h1>{title}{term && <Term id={term} chip />}</h1>{sub && <p>{sub}</p>}</div>{children && <div className="wb-actions">{children}</div>}</header><OnPage hi={hi} /></>;
}

export function Switch<T extends string>({ value, set, options, label, className }: { value: T; set: (v: T) => void; options: Array<[T, string]>; label: string; className?: string }) {
  return <div className={`wb-switch ${className ?? ""}`} role="group" aria-label={label}>{options.map(([v, t]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => set(v)}>{t}</button>)}</div>;
}
/** On a phone it stands under the main chart only: the choice holds for every tool. */
export const StyleSwitch = ({ hi, style, setStyle }: { hi: boolean; style: Style; setStyle: (s: Style) => void }) =>
  <Switch className="wb-style" value={style} set={setStyle} label={hi ? "कुंडली का स्टाइल" : "Chart style"} options={[["north", hi ? "उत्तर" : "North"], ["south", hi ? "दक्षिण" : "South"], ["east", hi ? "पूर्व" : "East"]]} />;

/** A button that saves something: its whole name on a wide screen, a mark and one word on a phone. */
const Take = ({ kind, full, brief, press }: { kind: string; full: string; brief: string; press: () => void }) =>
  <button type="button" className={`wb-get ${kind}`} aria-label={full} onClick={press}><DeskIcon name="save" size={16} stroke={2} /><span className="full">{full}</span><span className="brief">{brief}</span></button>;

export function Csv({ hi, name, rows }: { hi: boolean; name: string; rows: () => Cell[][] }) {
  const mark = useMark();
  return <Take kind="xls" full={hi ? "एक्सेल में लें" : "Save for Excel"} brief={hi ? "एक्सेल" : "Excel"} press={() => saveCsv(name, rows(), stampOf(mark))} />;
}

/** Opens WhatsApp with a text: a list of dates, a result. The person to send it to is chosen there. */
export function SendText({ hi, text }: { hi: boolean; /** without the last line, which says whose it is */ text: string }) {
  const mark = useMark(), full = hi ? "WhatsApp पर भेजें" : "Send on WhatsApp";
  return <a className="wb-get wa" href={waText(signed(text, stampOf(mark)))} target="_blank" rel="noopener noreferrer" aria-label={full}><DeskIcon name="wa" size={18} /><span className="full">{full}</span></a>;
}
export const signed = (text: string, s: Stamp) => [text, [s.text, s.site].filter(Boolean).join(" · ")].filter(Boolean).join("\n\n");

export const bornOf = (c: Client) => `${c.dob}, ${c.tob}, ${c.place.split(",")[0]}`;
/** What to do after a picture was handed over on a computer: it is on the clipboard, or in the downloads. */
export function SentNote({ sent, message, hi, close }: { sent: Sent; message: string; hi: boolean; close: () => void }) {
  return (
    <p className="wb-sent" role="status"><span>{sent === "copied" ? (hi ? "इमेज कॉपी हो गई। WhatsApp खोलें, चैट चुनें और Ctrl+V दबाकर इमेज जोड़ें।" : "The picture is copied. Open WhatsApp, choose the chat and press Ctrl+V to add it.") : hi ? "इमेज सेव हो गई। WhatsApp खोलें, चैट चुनें और यह इमेज जोड़ें।" : "The picture is saved. Open WhatsApp, choose the chat and attach it."}</span>
        <a className="wb-new" href={waText(message)} target="_blank" rel="noopener noreferrer">{hi ? "WhatsApp खोलें" : "Open WhatsApp"}</a><button type="button" className="wb-link" onClick={() => close()}>{hi ? "बंद करें" : "Close"}</button></p>
  );
}
/** A chart with its own heading, and buttons that save it as a picture or send it on WhatsApp. */
export function ChartCard({ title, note, small, client, hi, className, extra, children, draw, saved, tells, ...chart }: React.ComponentProps<typeof Chart> & { title: string; /** said on the saved picture too: how the houses are counted */ note?: string; small?: boolean; client: Client; className?: string; extra?: React.ReactNode; children?: React.ReactNode; draw?: React.ReactNode; /** the saved picture's own words, where the client's name and birth do not say it all */ saved?: { title: string; sub?: string }; /** what the message under the sent picture says besides its title */ tells?: string }) {
  const box = useRef<HTMLElement>(null), mark = useMark(), stamp = stampOf(mark), [sent, setSent] = useState<Sent | null>(null);
  const said = `${title}${note ? `, ${note}` : ""}`, name = saved?.title ?? `${client.name} ${title}${note ? ` ${note}` : ""}`, sub = saved?.sub ?? bornOf(client);
  const picture = () => { const svg = box.current?.querySelector<SVGSVGElement>("svg:not(.wb-ic)"); return svg ? drawPng(svg, saved?.title ?? `${client.name} · ${said}`, sub, stamp) : null; };
  const message = signed([saved ? `*${saved.title}*` : `*${client.name}*\n${said}`, tells].filter(Boolean).join("\n"), stamp);
  const send = async () => { const png = picture(); if (png) setSent(await sendPng(name, png, message)); };
  return (
    <section className={`wb-card wb-charts ${className ?? ""}`} ref={box}>
      <header><h2><Word>{title}</Word></h2>{extra}<Take kind="pic" full={hi ? "इमेज लें" : "Picture"} brief={hi ? "इमेज" : "Picture"} press={() => { const png = picture(); if (png) void savePng(name, png); }} />
        <button type="button" className="wb-get wa" aria-label={hi ? "यह इमेज WhatsApp पर भेजें" : "Send this picture on WhatsApp"} title={hi ? "WhatsApp पर भेजें" : "Send on WhatsApp"} onClick={() => void send()}><DeskIcon name="wa" size={18} /></button></header>
      {sent && <SentNote {...{ sent, message, hi }} close={() => setSent(null)} />}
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
        <thead><tr>{head.map((h, i) => <th key={i}>{typeof h === "string" ? <Word>{h}</Word> : h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.key} className={`${on === r.key ? "on" : ""}${press ? " tap" : ""}`} onClick={press && (() => press(r.key))}>{r.cells.map((c, i) => <td key={i}>{i === 0 && press ? <button type="button" aria-pressed={on === r.key}>{c}</button> : c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export const Tag = ({ k, children }: { k?: "good" | "bad" | "mid" | ""; children: React.ReactNode }) => <i className={`wb-tag ${k ?? ""}`}>{children}</i>;

/** Points with their marks: good, mixed, to watch. `mark` is the one the reader came for. */
export const Reasons = ({ lines, mark }: { lines: Line[]; mark?: string }) =>
  <ul className="wb-why">{lines.map((l) => <li key={l.b} className={`${l.k}${l.b === mark ? " mark" : ""}`}><b>{l.b}</b><span>{l.t}</span></li>)}</ul>;

/** "एक नज़र में": the tool's own answer in a few lines, the reason beside each. `lines` is null while a number is still on its
 *  way. `always`: a page whose own answer this is keeps it when the summaries are switched off. */
export function Glance({ lines, hi, always, error }: { lines: Line[] | null; hi: boolean; always?: boolean; error?: string }) {
  const { glance } = useHelp();
  if (!(glance || always) || lines?.length === 0) return null;
  return (
    <section className="wb-card wb-glance">
      <h2>{hi ? "एक नज़र में" : "At a glance"}</h2>
      {lines ? <Reasons lines={lines} /> : <p className="wb-empty">{error ? pickMessageLang(error, hi) : hi ? "हिसाब हो रहा है" : "Working it out"}</p>}
    </section>
  );
}
