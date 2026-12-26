"use client";
/** One graha, or one house, told in full on one card: place, strength, yogas, time and today's sky. */
import { useEffect, useRef } from "react";
import { houseLines, mattersOf, placeOf, skyOf, strengthOf, timeOf, yogaNote, yogasBy, type Known } from "./about";
import type { Pick } from "./Chart";
import { nowAt, type ChartData, type Client } from "./data";
import { matter, type Line } from "./read";
import { Dot, Failed, gname, Reasons, say, useAnswer } from "./ui";

interface Props { pick: Pick; client: Client; chart: ChartData; hi: boolean; go: (tool: string, aim?: string) => void; clear?: () => void; idle?: string }
export default function GrahaCard({ pick, client, chart, hi, go, clear, idle }: Props) {
  const on = !!pick, bal = useAnswer("bal", client, on), yoga = useAnswer("yoga", client, on), ash = useAnswer("ashtak", client, on), sky = useAnswer("gochar", client, on);
  const head = useRef<HTMLElement>(null), key = !pick ? "" : "graha" in pick ? pick.graha : `h${pick.house}`, first = useRef(key);
  /** The pressed chart or table may be far from the card: its head comes into view. */
  useEffect(() => {
    if (key && key !== first.current) head.current?.scrollIntoView({ block: "nearest" });
    first.current = key;
  }, [key]);
  if (!pick) return idle ? <p className="wb-told idle wb-aboutidle">{idle}</p> : null;
  const all = [bal, yoga, ash, sky], error = all.map((x) => x.error).find(Boolean), waiting = !error && all.some((x) => x.busy);
  const d: Known = { bal: bal.busy ? null : bal.data, yoga: yoga.busy ? null : yoga.data, ash: ash.busy ? null : ash.data, sky: sky.busy ? null : sky.data }, at = nowAt(chart.tz);
  const block = (title: string, tool: string | null, lines: Line[], press?: (i: number) => void) => (
    <div key={title}><h3>{title}{tool && <button type="button" className="wb-link" onClick={() => go(tool)}>{hi ? "पूरा देखें" : "See all"}</button>}</h3>
      {press ? <ul className="wb-why press">{lines.map((l, i) => <li key={l.b} className={l.k}><button type="button" onClick={() => press(i)}><b>{l.b}</b><span>{l.t}</span></button></li>)}</ul> : <Reasons lines={lines} />}</div>
  );
  let title: React.ReactNode, body: React.ReactNode;
  if ("graha" in pick) {
    const g = pick.graha, made = d.yoga ? yogasBy(d.yoga, g) : [];
    title = <><Dot g={g} />{gname(g, hi)}</>;
    body = <>
      {block(hi ? "कहाँ है" : "Where it is", null, placeOf(chart, g, hi))}
      {block(hi ? "बल और अवस्था" : "Strength and state", "shadbala", strengthOf(chart, g, d, hi))}
      {d.yoga && (made.length ? block(hi ? `इसके योग (${made.length})` : `Its yogas (${made.length})`, null, made.map((y) => yogaNote(y, d.yoga!, chart, at, hi)), (i) => go("yoga", made[i].id))
        : <div><h3>{hi ? "इसके योग" : "Its yogas"}</h3><p className="wb-hint in">{hi ? "यह ग्रह किसी योग में नहीं है।" : "It takes part in no yoga."}</p></div>)}
      {block(hi ? "दशा का समय" : "Its time", "dasha", timeOf(chart, g, at, client.dob, hi))}
      {d.sky && block(hi ? "आज का गोचर" : "The sky today", "gochar", skyOf(chart, g, d.sky, hi))}
    </>;
  } else {
    const h = pick.house, asks = mattersOf(h);
    title = <>{hi ? `भाव ${h}` : `House ${h}`}<small>{matter(h, hi)}</small></>;
    body = <>
      <div><Reasons lines={houseLines(chart, h, d, hi)} /></div>
      {asks.length > 0 && <div className="asks"><h3>{hi ? "इस भाव के सवाल" : "Questions of this house"}</h3><div className="wb-chips">{asks.map((m) => <button key={m.id} type="button" onClick={() => go("topic", m.id)}>{say(m, hi)}</button>)}</div></div>}
    </>;
  }
  return (
    <section className="wb-card wb-about" aria-live="polite">
      <header ref={head}><h2>{title}</h2>{clear && <button type="button" className="wb-link" onClick={clear}>{hi ? "बंद करें" : "Close"}</button>}</header>
      <div className="body">{body}</div>
      {waiting && <p className="wb-empty">{hi ? "बाक़ी हिसाब हो रहा है" : "Working out the rest"}</p>}
      {error && <Failed error={error} hi={hi} />}
    </section>
  );
}
