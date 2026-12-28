"use client";
/** Sarvatobhadra chakra: what the grahas of a moment strike on the square of stars, letters, signs, tithis and weekdays. */
import { useState } from "react";
import { birthOf, fmtDate, GRAHA, GRAHAS, HERE_TZ, nowAt, SIGNS, type Cell, type Graha, type SbcData } from "./data";
import { Moment } from "./Gochar";
import { FORT_RING, FORT_WAY, fortSays, HARD } from "./chakras";
import { sbcLines } from "./glance";
import Kota from "./Kota";
import { ChartCard, Csv, Dot, G, Glance, gname, PageHead, say, sname, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { letterCell, NAME_LETTERS, nameLetter, STAR28, STAR28_SHORT, tithi, TITHI_GROUP, VARA } from "./words";

const W = 46, PAD = 44, SIZE = 9 * W + 2 * PAD, FLAT = 27;
type PointId = "star" | "letter" | "sign" | "tithi" | "weekday";
const POINT: Record<PointId, { hi: string; en: string }> = { star: { hi: "जन्म नक्षत्र", en: "Birth star" }, letter: { hi: "नाम का अक्षर", en: "Name's letter" }, sign: { hi: "राशि", en: "Sign" }, tithi: { hi: "तिथि", en: "Tithi" }, weekday: { hi: "वार", en: "Weekday" } };
const key = (c: Cell) => c.join();
const WAY = { across: { hi: "सामने", en: "across" }, ahead: { hi: "आगे", en: "ahead" }, behind: { hi: "पीछे", en: "behind" } };

/** Where the grahas of one star are written: outside the square, beside the star. */
function outside([r, c]: Cell, n: number): Array<[number, number, number]> {
  const x = PAD + c * W + W / 2, y = PAD + r * W + W / 2, flat = r === 0 || r === 8, size = n > 2 ? 15 : 20, per = n > 2 ? 3 : 2;
  return Array.from({ length: n }, (_, i) => {
    const line = Math.floor(i / per), mine = Math.min(per, n - line * per), a = ((i % per) - (mine - 1) / 2) * (n > 2 ? 15 : 22), out = 14 + line * 16;
    return flat ? [x + a, r ? SIZE - PAD + out : PAD - out, size] : [c ? SIZE - PAD + out + 4 : PAD - out - 4, y + a, size];
  });
}

export default function Sbc({ client, hi }: ToolProps) {
  const tz = HERE_TZ();
  const [at, setAt] = useState(() => nowAt(tz));
  const [letter, setLetter] = useState(() => nameLetter(client.name));
  const [pick, setPick] = useState<Graha | null>(null);
  const [view, setView] = useState<"square" | "fort">("square");
  const { data: d, error, busy } = useTool<SbcData>("sbc", { birth: birthOf(client), at, at_tz: tz });
  if (!d) return <Wait error={error} hi={hi} />;
  const cellsOf = (name: string): Cell[] => d.grid.flatMap((row, r) => row.flatMap((x, c) => (x === name ? [[r, c] as Cell] : [])));
  const inner = cellsOf(letterCell(letter)), letterAt = inner.filter(([r, c]) => letterCell(letter).startsWith("*") || !((r === 0 || r === 8) && (c === 0 || c === 8)));
  const mine: Array<[PointId, Cell[]]> = [["star", [d.birth.cells.star]], ["letter", letterAt], ["sign", [d.birth.cells.sign]], ["tithi", [d.birth.cells.tithi]], ["weekday", [d.birth.cells.weekday]]];
  const struckBy = (cells: Cell[]) => GRAHAS.filter((g) => { const p = d.planets[g]; return cells.some((c) => key(c) === key(p.cell) || p.strikes.some((w) => p.lines[w].some((x) => key(x) === key(c)))); });
  const points = mine.map(([id, cells]) => ({ id, cells, by: struckBy(cells) }));
  const hard = points.filter((p) => p.by.some((g) => HARD.includes(g))), soft = points.filter((p) => p.by.some((g) => !HARD.includes(g)));
  const told = (bad: boolean) => points.map((p) => ({ name: say(POINT[p.id], hi), by: p.by.filter((g) => HARD.includes(g) === bad) })).filter((x) => x.by.length > 0);
  const value: Record<PointId, string> = { star: say(STAR28[d.birth.star], hi), letter, sign: sname(d.birth.moon.sign_index, hi), tithi: `${say(tithi(d.birth.tithi - 1), hi)} (${say(TITHI_GROUP[((d.birth.tithi - 1) % 15) % 5], hi)})`, weekday: say(VARA[d.birth.weekday], hi) };
  const p = pick ? d.planets[pick] : null;
  const hits = (g: Graha) => points.filter((x) => x.by.includes(g)).map((x) => say(POINT[x.id], hi));
  const words = (g: Graha) => (d.planets[g].strikes.length === 3 ? (hi ? "तीनों" : "all three") : d.planets[g].strikes.map((w) => say(WAY[w], hi)).join(", "));
  const born = new Map(mine.flatMap(([id, cells]) => cells.map((c) => [key(c), id] as const)));
  const lit = new Map<string, boolean>();
  if (p) (["across", "ahead", "behind"] as const).forEach((w) => p.lines[w].forEach((c) => lit.set(key(c), lit.get(key(c)) || p.strikes.includes(w))));
  const text = (x: string) => {
    if (x[0] === "*") return hi ? STAR28_SHORT[+x.slice(1)].hi : STAR28_SHORT[+x.slice(1)].en;
    if (x[0] === "#") return hi ? SIGNS[+x.slice(1)].hi : SIGNS[+x.slice(1)].en.slice(0, 3);
    if (x[0] === "@") return say(TITHI_GROUP[+x.slice(1)], hi);
    return x;
  };
  const head = hi ? ["ग्रह", "नक्षत्र", "वेध", "जन्म के अंग", "लत्ता", "दृष्टि"] : ["Graha", "Star", "Strikes", "Birth points", "Latta on", "Aspect"];
  // room at the sides for one row of grahas, or for two when more than three share a star
  const cut = PAD - (GRAHAS.some((g) => GRAHAS.filter((x) => d.planets[x].star === d.planets[g].star).length > 3) ? PAD : 33), top = cut && PAD - FLAT;
  const star28 = (n: number | null) => (n === null ? "–" : say(STAR28[n], hi));
  const square = (
    <svg className="wb-chart wb-square" viewBox={`${cut} ${top} ${SIZE - 2 * cut} ${SIZE - 2 * top}`} role="img" aria-label={hi ? "सर्वतोभद्र चक्र" : "Sarvatobhadra chakra"}>
      {d.grid.map((row, r) => row.map((x, c) => {
        const k = key([r, c]), id = born.get(k), on = lit.get(k), kind = x[0] === "*" ? "star" : x[0] === "#" ? "sign" : x[0] === "@" ? "tithi" : "letter", t = text(x), size = kind === "letter" ? 22 : hi ? 14 : kind === "tithi" ? 12.5 : 15;
        return (
          <g key={k}>
            <rect className={`cell ${kind}${id ? " mine" : ""}${on ? " struck" : on === false ? " line" : ""}${p && key(p.cell) === k ? " here" : ""}`} x={PAD + c * W} y={PAD + r * W} width={W} height={W} />
            <text className={kind} x={PAD + c * W + W / 2} y={PAD + r * W + W / 2 + size * 0.35} textAnchor="middle" fontSize={size}>{t}</text>
          </g>
        );
      }))}
      {mine.flatMap(([id, cells]) => cells.map(([r, c]) => <rect key={id + r + c} className="ring" x={PAD + c * W + 2} y={PAD + r * W + 2} width={W - 4} height={W - 4} rx={5} />))}
      {p && p.strikes.map((w) => { const line = p.lines[w], end = line[line.length - 1], mid = (c: Cell) => `${PAD + c[1] * W + W / 2} ${PAD + c[0] * W + W / 2}`; return end && <path key={w} className="ray" d={`M${mid(p.cell)}L${mid(end)}`} style={{ stroke: GRAHA[pick!].color }} />; })}
      <rect className="edge" x={PAD} y={PAD} width={9 * W} height={9 * W} />
      {d.stars.map((_, n) => { const list = GRAHAS.filter((g) => d.planets[g].star === n); return list.length > 0 && outside(d.planets[list[0]].cell, list.length).map(([x, y, size], i) => { const g = list[i], on = g === pick; return (
        <g key={g} className={`wb-tok tap${on ? " on" : ""}`} onClick={() => setPick(on ? null : g)}><rect className="hit" x={x - 12} y={y - 12} width={24} height={24} rx={5} /><text x={x} y={y + size * 0.35} textAnchor="middle" fontSize={size} style={on ? undefined : { fill: GRAHA[g].ink }}>{hi ? GRAHA[g].shortHi : GRAHA[g].shortEn}</text></g>); }); })}
    </svg>
  );
  const which = <Switch value={view} set={setView} label={hi ? "कौन सा चक्र" : "Which chakra"} options={[["square", hi ? "सर्वतोभद्र" : "Sarvatobhadra"], ["fort", hi ? "कोट चक्र" : "Kota chakra"]]} />;
  if (view === "fort") return (
    <section className={busy ? "wb-busy" : ""}>
      <PageHead term="kota" title={hi ? "कोट चक्र" : "Kota chakra"} sub={hi ? "जन्म नक्षत्र से बना किला: उस समय कौन से ग्रह भीतर हैं, कौन आ रहे हैं, कौन जा रहे हैं।" : "The fort built from the birth star: which grahas are inside at that moment, which come and which go."}>
        {which}
        <Csv hi={hi} name={`${client.name} ${hi ? "कोट चक्र" : "kota chakra"} ${at.slice(0, 10)}`} rows={() => [hi ? ["ग्रह", "नक्षत्र", "जन्म नक्षत्र से", "किले में", "चाल", "मतलब"] : ["Graha", "Star", "From the birth star", "In the fort", "Goes", "Meaning"], ...GRAHAS.map((g) => { const x = d.fort.planets[g]; return [gname(g, hi), star28(d.planets[g].star), x.n + 1, say(FORT_RING[x.ring], hi), say(FORT_WAY[x.way ?? "on"], hi), say(fortSays(g, x), hi)]; }), [], [hi ? "कोट स्वामी" : "Fort lord", gname(d.fort.lord, hi)], [hi ? "कोट पाल" : "Fort guard", gname(d.fort.guard, hi)]]} />
      </PageHead>
      <Moment {...{ at, setAt, tz, hi }} />
      <Kota {...{ d, at, client, hi, pick, setPick }} />
    </section>
  );
  return (
    <section className={busy ? "wb-busy" : ""}>
      <PageHead term="sbc" title={hi ? "सर्वतोभद्र चक्र" : "Sarvatobhadra chakra"} sub={hi ? "घेरे में लिखे ग्रह उस समय के हैं। किसी ग्रह को दबाएँ, उसका वेध दिखेगा।" : "The grahas around the square are those of the chosen moment. Press one to see what it strikes."}>
        {which}
        <label className="wb-letter">{hi ? "नाम का पहला अक्षर" : "First letter of the name"} <select value={letter} onChange={(e) => setLetter(e.target.value)}>{NAME_LETTERS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <Csv hi={hi} name={`${client.name} ${hi ? "सर्वतोभद्र" : "sarvatobhadra"} ${at.slice(0, 10)}`} rows={() => [head, ...GRAHAS.map((g) => [gname(g, hi), star28(d.planets[g].star), words(g), hits(g).join(", "), star28(d.planets[g].latta), d.planets[g].aspects.includes(d.birth.star) ? (hi ? "हाँ" : "yes") : ""])]} />
      </PageHead>
      <Moment {...{ at, setAt, tz, hi }} />
      <Glance hi={hi} lines={sbcLines(told(true), told(false), GRAHAS.filter((g) => d.planets[g].latta === d.birth.star), hi)} />
      <div className="wb-split">
        <ChartCard title={fmtDate(at, hi)} saved={{ title: `${client.name}, ${hi ? "सर्वतोभद्र चक्र" : "Sarvatobhadra chakra"}, ${fmtDate(at, hi)}` }} client={client} hi={hi} lagna={0} signs={d.natal} style="north" label="" draw={square} extra={pick && <button type="button" className="wb-link" onClick={() => setPick(null)}>{hi ? "वेध हटाएँ" : "Clear"}</button>}>
          <p className="wb-key in"><i className="mine" />{hi ? "जन्म के अंग" : "Birth points"}<i className="struck" />{hi ? "वेध में" : "Struck"}{p && <b className="wb-g">{hi ? `${gname(pick!, hi)}: ${words(pick!)}` : `${gname(pick!, hi)}: ${words(pick!)}`}</b>}</p>
        </ChartCard>
        <div className="wb-stack">
          <section className="wb-card"><header><h2>{hi ? "जन्म के पाँच अंग" : "The five birth points"}</h2></header>
            <Table className="wrap" head={hi ? ["अंग", "क्या है", "किसका वेध"] : ["Point", "What it is", "Struck by"]} rows={points.map((x) => ({ key: x.id, cells: [<b key="b">{say(POINT[x.id], hi)}</b>, value[x.id], x.id === "letter" && !x.cells.length ? <span>{hi ? "कोने का स्वर है, उस पर रेखा नहीं जाती" : "A corner vowel: no line reaches it"}</span> : x.by.length ? x.by.map((g) => <span key={g} className="wb-g in"><Dot g={g} /><b className={HARD.includes(g) ? "down" : "up"}>{gname(g, hi)}</b></span>) : <span>{hi ? "किसी का नहीं" : "none"}</span>] }))} />
            <p className="wb-hint in"><Tag k="bad">{hi ? `पाप वेध: ${hard.length} अंग` : `Malefics strike ${hard.length} of 5`}</Tag><Tag k="good">{hi ? `शुभ वेध: ${soft.length} अंग` : `Benefics strike ${soft.length} of 5`}</Tag> {hi ? "पाँच में से जितने अंगों पर पाप वेध हो, उतनी सावधानी; शुभ वेध सहारा देता है।" : "The more points malefics strike, the more care the day asks; benefics give support."}</p></section>
          <section className="wb-card"><Table className="wrap" on={pick} press={(k) => setPick(pick === k ? null : (k as Graha))} head={head} rows={GRAHAS.map((g) => { const q = d.planets[g], kick = q.latta === d.birth.star; return { key: g, cells: [
            <G key="g" g={g} hi={hi} />, <>{star28(q.star)}{q.retrograde && g !== "Rahu" && g !== "Ketu" && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>, words(g), hits(g).join(", ") || <span>–</span>, kick ? <Tag key="l" k="bad">{star28(q.latta)}</Tag> : <span>{star28(q.latta)}</span>, q.aspects.includes(d.birth.star) ? <Tag key="a" k={HARD.includes(g) ? "bad" : "good"}>{hi ? "हाँ" : "Yes"}</Tag> : ""] }; })} />
            <p className="wb-hint in">{hi ? "सूर्य, चंद्र, राहु और केतु तीनों ओर वेध करते हैं। बाक़ी ग्रह वक्री हों तो पीछे, तेज़ चलें तो आगे, सामान्य चाल में सामने। लत्ता जन्म नक्षत्र पर पड़े तो लाल दिखता है। दृष्टि: जन्म नक्षत्र पर।" : "The Sun, the Moon, Rahu and Ketu strike three ways. The others strike behind when retrograde, ahead when fast, across at a normal pace. A latta on the birth star is shown in red. Aspect: on the birth star."}</p></section>
        </div>
      </div>
    </section>
  );
}
