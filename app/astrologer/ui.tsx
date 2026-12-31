"use client";
/** Pieces every tool shares: one look for headings, switches, downloads and waiting. */
import { useEffect, useRef, useState } from "react";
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
/** One period of a ribbon, `w` percent long: `span` is its start and end for the computer, `when` what a phone says under the full name. */
export type Piece = { key: string; name: string; /** what stands for the name in a narrow piece, the longer one first */ short: string | string[]; color: string; w: number; when: string; span: [string | number, string | number]; said?: string; on?: boolean; now?: boolean; open?: () => void };
/** The widths as they are drawn: a short period gets the room its name and two dates need, the long ones give it. */
function drawn(list: Piece[], least: number): number[] {
  let small = new Set<number>();
  for (;;) {
    const rest = list.reduce((s, p, i) => (small.has(i) ? s : s + p.w), 0), k = (100 - least * small.size) / rest, next = new Set(list.flatMap((p, i) => (small.has(i) || p.w * k < least ? [i] : [])));
    if (next.size === small.size) return list.map((p, i) => (small.has(i) ? least : p.w * k));
    small = next;
  }
}
/** How many pixels a wording takes at a letter size, a little generously (the desk's own font, measured). Half letters are joined to the next one. */
const LATIN: Array<[RegExp, number]> = [[/[mwMW]/, 0.86], [/[IJijl]/, 0.28], [/[ftr()-]/, 0.39], [/[,. ']/, 0.24], [/[aekvxycszEFLST]/, 0.53], [/[A-Z]/, 0.68]];
export function need(text: string, size: number): number {
  let em = 0;
  const count = (w: number) => () => { em += w; return ""; };
  const rest = text.replace(/\u094Dर/g, "").replace(/र\u094D/g, count(0.1)).replace(/\p{L}\u094D/gu, count(0.4)).replace(/र[ुू]/g, count(0.66)).replace(/र/g, count(0.42)).replace(/[ािीोौ]/g, count(0.28)).replace(/\p{M}/gu, "").replace(/[कलषशफभ]/g, count(0.77)).replace(/\p{Script=Devanagari}/gu, count(0.62));
  for (const c of rest) em += LATIN.find(([kind]) => kind.test(c))?.[1] ?? 0.58;
  return Math.ceil(em * size);
}
/** One thing in several wordings, the fullest first: a narrow piece shows the first that fits, never half a word (workbench.css). `pad`: what stands before it. */
export const Fit = ({ words, size, pad = 0 }: { words: string[]; size: number; pad?: number }) => words.map((w, i) => <span key={w + i} className="wb-fit" aria-hidden={i > 0 || undefined} style={{ "--from": `${need(w, size) + pad}px`, "--to": i ? `${need(words[i - 1], size) + pad}px` : "9999px" } as React.CSSProperties}>{w}</span>);
/** Periods side by side with a needle at `x`. On a phone each is a tile with its full name and dates, they slide, and the running one comes into view (phone.css). */
export function Life({ list, x, text, hi, label, least = 6.4, className = "" }: { list: Piece[]; x: number; text: string; hi: boolean; label?: string; /** the narrowest piece, in percent */ least?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null), n = list.findIndex((p) => p.now), first = list[0]?.key;
  useEffect(() => {
    const b = box.current, tile = b?.children[n] as HTMLElement | undefined;
    if (b && tile && b.scrollWidth > b.clientWidth + 1) b.scrollLeft = tile.offsetLeft - (b.clientWidth - tile.offsetWidth) / 2;
  }, [n, first]);
  // more than ten periods go on lines of their own; there the running one carries the day instead of the needle
  const lines = list.length > 10 ? Math.ceil(list.length / 9) : 1, per = Math.ceil(list.length / lines), day = /^(आज|today)/.test(text) ? (hi ? "अभी" : "now") : text;
  const wide = Array.from({ length: lines }, (_, i) => drawn(list.slice(i * per, (i + 1) * per), lines > 1 ? 9 : least)).flat();
  // the needle keeps its place inside its own period
  let at = x, from = 0, left = 0;
  for (let i = 0; i < list.length; i++) { const { w } = list[i]; if (x >= from && x <= from + w) { at = left + ((x - from) / w) * wide[i]; break; } from += w; left += wide[i]; }
  return (
    <div className={`wb-life${lines > 1 ? " lines" : ""}${className}`} aria-label={label} ref={box}>
      {list.map((p, i) => {
        const said = p.said ?? `${p.name} ${p.when}`, all = { className: `${p.open ? "" : "seg"}${p.on ? " on" : ""}${p.now ? " now" : ""}`.trim(), style: { width: `${wide[i]}%`, borderTopColor: p.color }, title: said };
        const inner = <><b><Fit words={[p.name, ...[p.short].flat()]} size={17} /></b><small><span>{p.span[0]}<u>–</u></span><span>{p.span[1]}</span>{lines > 1 && p.now && <q>{day}</q>}</small><em>{p.when}{p.now && <q>{day}</q>}</em></>;
        return p.open ? <button key={p.key} type="button" {...all} aria-label={said} onClick={p.open}>{inner}</button> : <div key={p.key} {...all}>{inner}</div>;
      })}
      {lines === 1 && <Needle x={at} text={text} />}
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
