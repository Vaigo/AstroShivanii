"use client";
/** The first page of the desk: whose chart, and then every calculation it can make, all in sight. */
import Link from "next/link";
import { useEffect, useRef } from "react";
import Icon from "@/components/Icon";
import { dashaAt, mangal } from "./read";
import { fmtDate, nowAt, TOOL_GROUPS, TOOLS, type ChartData, type Client, type Tool } from "./data";
import DeskIcon from "./DeskIcon";
import { gname, sname } from "./ui";

type Group = (typeof TOOL_GROUPS)[number];
/** The name of a group of tools, with its mark: plainly not one more tool. */
export const GroupName = ({ g, hi }: { g: Group; hi: boolean }) => <h2 className="wb-groupname"><Icon name={g.icon} size={18} strokeWidth={2} />{hi ? g.hi : g.en}<small>{hi ? g.whyHi : g.whyEn}</small></h2>;

/** The groups as they stand on a wide page: four columns of nearly one height, so all of them are on the first screen. */
const [BIRTH, DASHA, SKY, DAILY, OTHER] = TOOL_GROUPS;
const COLUMNS: Group[][] = [[BIRTH], [DASHA, OTHER], [SKY], [DAILY]];
/** The column with room left: the settings stand under it. */
const SPARE = 2;
const SETTINGS = TOOLS.find((t) => t.id === "settings")!;
/** On a phone they follow each other: what has no place of its own in the bottom bar comes first. */
const PHONE: Group[] = [BIRTH, DAILY, DASHA, SKY, OTHER];
/** So many saved charts stand here to press; the rest are in the list. */
const SHOWN = 5;

/** How many things wait in the day's work. */
export const Count = ({ n, hi }: { n: number; hi: boolean }) => <u className="wb-count" title={hi ? "पिछले और अगले 7 दिन के काम" : "The week behind and ahead"}>{n > 99 ? "99+" : n}</u>;

interface Props {
  client: Client; clients: Client[]; chart: ChartData | null; examples: boolean; hi: boolean; account: React.ReactNode; /** how many things wait in the day's work */ near: number;
  go: (tool: string) => void; choose: (id: string) => void; list: () => void; make: () => void; find: () => void; tour: () => void;
}
export default function Start({ client, clients, chart, examples, hi, account, near, go, choose, list, make, find, tour }: Props) {
  const first = clients.slice(0, SHOWN), shown = first.some((c) => c.id === client.id) ? first : [client, ...first.slice(0, SHOWN - 1)];
  const tile = (t: Tool) => <button key={t.id} type="button" onClick={() => go(t.id)}><i><DeskIcon name={t.id} size={23} />{t.id === "today" && near > 0 && <Count n={near} hi={hi} />}</i><b>{hi ? t.hi : t.en}</b><span>{hi ? t.doHi : t.doEn}</span></button>;
  return (
    <div className="wb-start">
      <section className="wb-card wb-whose">
        <div className="wb-chips" role="group" aria-label={hi ? "किसकी कुंडली?" : "Whose chart?"}>
          <h2>{hi ? "किसकी कुंडली?" : "Whose chart?"}</h2>
          {shown.map((c) => <button key={c.id} type="button" aria-pressed={c.id === client.id} title={`${c.name}, ${fmtDate(c.dob, hi)}`} onClick={() => choose(c.id)}><b>{c.name}</b></button>)}
          {clients.length > SHOWN && <button type="button" className="more" onClick={list}>{hi ? `सब ${clients.length} देखें` : `See all ${clients.length}`}</button>}
          <button type="button" className="make" onClick={make}><DeskIcon name="plus" size={17} stroke={2.4} />{hi ? "नई कुंडली" : "New chart"}</button>
        </div>
        {chart && <Facts {...{ chart, client, hi }} open={() => go("main")} />}
        {examples && <p className="wb-hint in">{hi ? "ये उदाहरण हैं। “नई कुंडली” से अपनी पहली कुंडली बनाएँ।" : "These are examples. Make your first own chart with “New chart”."}</p>}
      </section>

      {near > 0 && <button type="button" className="wb-card wb-phoneonly wb-tonear" onClick={() => go("today")}><DeskIcon name="today" size={21} />{hi ? "आज का काम" : "Today's work"}<Count n={near} hi={hi} /><DeskIcon name="next" size={18} stroke={2} /></button>}
      <header className="wb-pagehead">
        <h1>{hi ? "क्या देखना है?" : "What do you want to see?"}</h1>
        <button type="button" className="wb-search wb-seek" onClick={find}><DeskIcon name="search" size={18} stroke={2} />{hi ? "खोजें: मंगल दोष, शनि, भाव 7, नवांश" : "Search: Mangal dosha, Saturn, house 7"}</button>
        <button type="button" className="wb-link wb-wideonly" onClick={tour}>{hi ? "डेस्क का टूर" : "Tour of the desk"}</button>
      </header>
      <div className="wb-columns">
        {COLUMNS.map((groups, i) => (
          <div key={i}>
            {groups.map((g) => <section key={g.en} className="wb-toolgroup" style={{ "--at": PHONE.indexOf(g) } as React.CSSProperties}><GroupName g={g} hi={hi} /><div>{g.tools.filter((t) => t !== SETTINGS).map(tile)}</div></section>)}
            {i === SPARE && <div className="wb-toolgroup wb-wideonly"><div>{tile(SETTINGS)}</div></div>}
          </div>
        ))}
      </div>
      {/* what the wide screen keeps in its rail and its top line */}
      <div className="wb-card wb-rest wb-phoneonly">
        <button type="button" onClick={() => go("settings")}>{hi ? "सेटिंग" : "Settings"}<DeskIcon name="next" size={18} stroke={2} /></button>
        <button type="button" onClick={tour}>{hi ? "डेस्क का टूर" : "Tour of the desk"}<DeskIcon name="next" size={18} stroke={2} /></button>
        <Link href="/">{hi ? "वेबसाइट पर जाएँ" : "Go to the website"}<DeskIcon name="next" size={18} stroke={2} /></Link>
        {account}
      </div>
    </div>
  );
}

/** What is looked at first in any chart, and what families ask first. */
function Facts({ chart, client, hi, open }: { chart: ChartData; client: Client; hi: boolean; open: () => void }) {
  const moon = chart.planets.Moon, { maha, antar } = dashaAt(chart, nowAt(chart.tz)), m = mangal(chart);
  const facts: Array<[string, string, string]> = [
    [hi ? "लग्न" : "Lagna", sname(chart.lagna.sign_index, hi), ""], [hi ? "चंद्र राशि" : "Moon sign", sname(moon.sign_index, hi), ""],
    [hi ? "जन्म नक्षत्र" : "Nakshatra", `${hi ? moon.nakshatra.name_hi : moon.nakshatra.name} ${moon.nakshatra.pada}`, ""],
    ...(maha && antar ? [[hi ? "अभी की दशा" : "Running dasha", `${gname(maha.lord, hi)} – ${gname(antar.lord, hi)}`, hi ? `${fmtDate(antar.end_time, hi)} तक` : `until ${fmtDate(antar.end_time, hi)}`] as [string, string, string]] : []),
    [hi ? "मंगल दोष" : "Mangal dosha", !m.there ? (hi ? "नहीं है" : "None") : m.lifted ? (hi ? "है, पर कट गया" : "Cancelled") : m.mild ? (hi ? "है, हल्का" : "Yes, mild") : hi ? "है" : "Yes", hi ? `लग्न से ${m.house}, चंद्र से ${m.moon}` : `${m.house} from lagna, ${m.moon} from Moon`],
  ];
  return (
    <div className="wb-first">
      <p>{fmtDate(client.dob, hi)}, {client.tob}<br />{client.place}</p>
      <dl>{facts.map(([k, v, s]) => <div key={k}><dt>{k}</dt><dd>{v}{s && <small>{s}</small>}</dd></div>)}</dl>
      <button type="button" className="wb-new" onClick={open}>{hi ? "कुंडली खोलें" : "Open the chart"}</button>
    </div>
  );
}

/** The tools of the same kind of work, over a tool on a phone, where the menu is a page of its own. */
export function Siblings({ tool, go, hi }: { tool: string; go: (tool: string) => void; hi: boolean }) {
  const g = TOOL_GROUPS.find((x) => x.tools.some((t) => t.id === tool)), line = useRef<HTMLElement>(null);
  useEffect(() => { const el = line.current?.querySelector<HTMLElement>("[aria-current]"); if (el) line.current!.scrollLeft = el.offsetLeft - 60; }, [tool]);
  if (!g || tool === "settings") return null;
  return (
    <nav ref={line} className="wb-siblings" aria-label={hi ? g.hi : g.en}>
      {g.tools.filter((t) => t !== SETTINGS).map((t) => <button key={t.id} type="button" aria-current={t.id === tool ? "page" : undefined} onClick={() => go(t.id)}>{hi ? t.hi : t.en}</button>)}
    </nav>
  );
}
