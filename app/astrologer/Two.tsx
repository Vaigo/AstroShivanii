"use client";
/** Two charts at once: two people, or two vargas of one person. Beside each other, or one drawn around the other. */
import { useState } from "react";
import type { Pick } from "./Chart";
import { birthOf, DRISHTI, fmtDate, GRAHAS, mod12, nowAt, running, VARGAS, type ChartData, type Client, type Graha } from "./data";
import { twoLines } from "./glance";
import { degreesOf, retroOf } from "./Main";
import { pieces } from "./OtherDasha";
import { houseFrom } from "./read";
import { Strips } from "./Strips";
import { bornOf, ChartCard, Csv, Dot, G, Glance, gname, PageHead, say, sname, StyleSwitch, Switch, Table, useTool, Wait, type ToolProps } from "./ui";

/** One of the two: whose chart, and which varga of it. */
export interface Side { who: Client; c: ChartData; v: string; /** how the page calls it: the varga, or the person's first name */ name: string }
export const vName = (v: string) => v.replace("D", "D-");

export default function Two({ client, clients, chart, hi, style, setStyle }: ToolProps & { chart: ChartData; clients: Client[] }) {
  const others = clients.filter((c) => c.id !== client.id);
  const [mateId, setMate] = useState(""), mate = others.find((c) => c.id === mateId) ?? null;
  const [v1, setV1] = useState("D1"), [v2, setV2] = useState("D9"), [flip, setFlip] = useState(false);
  const [view, setView] = useState<"side" | "ring">("side"), [pick, setPick] = useState<Pick>(null);
  const second = useTool<ChartData>("chart", mate ? birthOf(mate) : null);
  const choose = (id: string) => { setMate(id); setV2(id ? "D1" : "D9"); if (id) setV1("D1"); setPick(null); };
  const vargas = (v: string, set: (v: string) => void, label: string) => <select value={v} aria-label={label} onChange={(e) => { set(e.target.value); setPick(null); }}>{VARGAS.map((x) => <option key={x.id} value={x.id}>{vName(x.id)} {say(x, hi)}</option>)}</select>;
  const title = hi ? "दो कुंडलियाँ साथ" : "Two charts together", place = flip ? [hi ? "दूसरी" : "Second", hi ? "पहली" : "First"] : [hi ? "पहली" : "First", hi ? "दूसरी" : "Second"];
  const top = (extra?: React.ReactNode) => <>
    <PageHead term="twocharts" title={title} sub={hi ? "दो लोगों की कुंडलियाँ, या एक ही व्यक्ति के दो वर्ग।" : "The charts of two people, or two vargas of one person."}>
      <Switch value={view} set={setView} label={hi ? "कैसे देखें" : "How to see them"} options={[["side", hi ? "साथ-साथ" : "Side by side"], ["ring", hi ? "एक चक्र में" : "In one wheel"]]} /><StyleSwitch {...{ hi, style, setStyle }} />{extra}
    </PageHead>
    <div className="wb-couple wb-twopick">
      <div className="wb-card"><small>{place[0]}</small><b>{client.name}</b>{vargas(v1, setV1, place[0])}</div>
      <button type="button" className="wb-get" onClick={() => { setFlip(!flip); setPick(null); }}>{hi ? "अदला-बदली" : "Swap"}</button>
      <div className="wb-card"><small>{place[1]}</small><select value={mateId} aria-label={hi ? "किसकी कुंडली" : "Whose chart"} onChange={(e) => choose(e.target.value)}><option value="">{hi ? "यही कुंडली, दूसरा वर्ग" : "This same chart, another varga"}</option>{others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{vargas(v2, setV2, place[1])}</div>
    </div>
  </>;
  if (mate && (!second.data || second.busy)) return <section>{top()}<Wait error={second.error} hi={hi} /></section>;
  const call = (c: Client, v: string) => (mate ? c.name.split(/\s+/).slice(0, c.name.split(/\s+/)[0].length < 4 ? 2 : 1).join(" ") : vName(v));
  const one: Side = { who: client, c: chart, v: v1, name: call(client, v1) }, two: Side = { who: mate ?? client, c: mate ? second.data! : chart, v: v2, name: call(mate ?? client, v2) };
  if (mate && one.name === two.name) { one.name = client.name; two.name = mate.name; }
  const [a, b] = flip ? [two, one] : [one, two], A = a.c.vargas[a.v], B = b.c.vargas[b.v];
  const g = pick && "graha" in pick ? pick.graha : null, whole = (s: Side) => `${s.who.name}, ${vName(s.v)} ${say(VARGAS.find((x) => x.id === s.v)!, hi)}`;
  const draw = (s: Side, key: string) => <ChartCard key={key} title={whole(s)} saved={{ title: whole(s) }} client={s.who} hi={hi} lagna={s.c.vargas[s.v].lagna} signs={s.c.vargas[s.v].planets} degrees={s.v === "D1" ? degreesOf(s.c) : undefined} retro={retroOf(s.c)} style={style} pick={pick} onPick={setPick} showDrishti={s.v === "D1"} label={whole(s)} />;
  const at = (s: Side, x: Graha) => { const n = s.c.vargas[s.v]; return <>{sname(n.planets[x], hi)}{s.v === "D1" && <span> {s.c.planets[x].dms}</span>}, {hi ? "भाव" : "house"} {houseFrom(n.lagna, n.planets[x])}</>; };
  const head = [hi ? "ग्रह" : "Graha", a.name, b.name, hi ? `${b.name} का ग्रह ${a.name} में` : `${b.name}'s graha in ${a.name}`, hi ? `${a.name} का ग्रह ${b.name} में` : `${a.name}'s graha in ${b.name}`];
  const inside = (s: Side, sign: number) => { const n = s.c.vargas[s.v]; return [...(n.lagna === sign ? ["L" as const] : []), ...GRAHAS.filter((x) => n.planets[x] === sign)]; };
  const now = nowAt(client.tz), y = +now.slice(0, 4), from = `${y - 1}${now.slice(4).replace("-02-29", "-02-28")}`, to = `${y + 4}${now.slice(4).replace("-02-29", "-02-28")}`;
  const nowOf = (c: ChartData) => { const m = c.dasha.maha[running(c.dasha.maha, now)], n = m?.antardashas?.find((x) => x.start_time <= now && now < x.end_time); return m && n ? `${gname(m.lord, hi)}, ${gname(n.lord, hi)} (${hi ? `${fmtDate(n.end_time, hi)} तक` : `until ${fmtDate(n.end_time, hi)}`})` : "–"; };
  return (
    <section>
      {top(<Csv hi={hi} name={`${a.who.name} ${vName(a.v)} ${b.who.name} ${vName(b.v)}`} rows={() => [[hi ? "ग्रह" : "Graha", whole(a), hi ? "भाव" : "House", whole(b), hi ? "भाव" : "House", head[3], head[4]], ...GRAHAS.map((x) => [gname(x, hi), sname(A.planets[x], hi), houseFrom(A.lagna, A.planets[x]), sname(B.planets[x], hi), houseFrom(B.lagna, B.planets[x]), houseFrom(A.lagna, B.planets[x]), houseFrom(B.lagna, A.planets[x])])]} />)}
      <Glance hi={hi} lines={twoLines(a, b, !!mate, hi)} />
      {view === "side" ? <div className="wb-pair">{draw(a, "a")}{draw(b, "b")}</div> : <>
        <div className="wb-onewheel"><ChartCard title={hi ? `भीतर ${a.name}, बाहर ${b.name}` : `${a.name} inside, ${b.name} outside`} saved={mate ? { title: hi ? `भीतर ${whole(a)}, बाहर ${whole(b)}` : `${whole(a)} inside, ${whole(b)} outside`, sub: `${bornOf(a.who)} · ${bornOf(b.who)}` } : undefined} client={a.who} hi={hi} lagna={A.lagna} signs={A.planets} style={style} tapHouses
          pick={g ? { house: houseFrom(A.lagna, B.planets[g]) } : null} lit={g ? DRISHTI[g].map((n) => mod12(B.planets[g] - A.lagna + n - 1) + 1) : []} onPick={setPick}
          ring={{ signs: B.planets, asc: B.lagna, retro: retroOf(b.c), pick: g, onPick: (x) => setPick(x ? { graha: x } : null) }} label={hi ? `भीतर ${whole(a)}, बाहर ${whole(b)}` : `${whole(a)} inside, ${whole(b)} outside`} /></div>
        <p className="wb-told idle wb-gap">{g ? <span><Dot g={g} /> {hi ? `${b.name} का ${gname(g, hi)} ${a.name} के भाव ${houseFrom(A.lagna, B.planets[g])} में है और भाव ${DRISHTI[g].map((n) => mod12(B.planets[g] - A.lagna + n - 1) + 1).join(", ")} को देखता है।` : `${b.name}'s ${g} is in house ${houseFrom(A.lagna, B.planets[g])} of ${a.name} and looks at house ${DRISHTI[g].map((n) => mod12(B.planets[g] - A.lagna + n - 1) + 1).join(", ")}.`}</span>
          : hi ? "बाहर का कोई ग्रह दबाएँ: वह भीतर की कुंडली के किस भाव में है और किन भावों को देखता है, रंग जाएगा।" : "Press a graha outside: the house it falls in and the houses it looks at are coloured inside."}</p></>}
      <div className="wb-card wb-gap"><Table className="wrap two" on={g} press={(k) => setPick(g === k ? null : { graha: k as Graha })} head={head} rows={GRAHAS.map((x) => ({ key: x, cells: [<G key="g" g={x} hi={hi} />, at(a, x), at(b, x), <>{hi ? "भाव" : "House"} <b>{houseFrom(A.lagna, B.planets[x])}</b></>, <>{hi ? "भाव" : "House"} <b>{houseFrom(B.lagna, A.planets[x])}</b></>] }))} /></div>
      <h2 className="wb-sub">{hi ? "राशि से राशि" : "Sign by sign"}</h2>
      <div className="wb-card"><Table className="wrap two" head={[hi ? "राशि" : "Sign", a.name, b.name]} rows={Array.from({ length: 12 }, (_, i) => mod12(A.lagna + i)).map((s) => ({ key: String(s), cells: [<b key="s">{sname(s, hi)}</b>, ...[a, b].map((side, i) => { const list = inside(side, s); return <span key={i} className="wb-insign"><small>{hi ? "भाव" : "House"} {houseFrom(side.c.vargas[side.v].lagna, s)}</small>{list.map((x) => (x === "L" ? <i key="L" className="wb-tag good">{hi ? "लग्न" : "Lagna"}</i> : <G key={x} g={x} hi={hi} />))}</span>; })] }))} /></div>
      {mate && <><h2 className="wb-sub">{hi ? "दोनों की विंशोत्तरी दशा, पाँच साल" : "Both Vimshottari dashas, five years"}</h2>
        <Strips from={from} to={to} at={now} atText={hi ? "आज" : "today"} className="long" ticks={Array.from({ length: 6 }, (_, i) => ({ at: `${y - 1 + i}-01-01T00:00`, text: String(y - 1 + i) })).filter((t) => t.at > from)} rows={[a, b].map((s, i) => ({ key: String(i), name: s.name, pieces: pieces(s.c.dasha.maha, "v", from, to, hi) }))} />
        <p className="wb-hint">{hi ? `अभी: ${a.name} की ${nowOf(a.c)}, ${b.name} की ${nowOf(b.c)}।` : `Now: ${a.name}: ${nowOf(a.c)}; ${b.name}: ${nowOf(b.c)}.`}</p></>}
    </section>
  );
}
