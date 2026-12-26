"use client";
import { useState } from "react";
import { birthOf, GRAHAS, mod12, SIGNS, type AshtakData, type ChartData, type Giver, type Graha } from "./data";
import { balHeat } from "./Bal";
import { SEVEN } from "./read";
import { giver } from "./Gochar";
import { Word } from "./Term";
import { ashtakLines } from "./glance";
import { ChartCard, Csv, Dot, Glance, PageHead, sname, StyleSwitch, Table, useTool, Wait, type ToolProps } from "./ui";

export const GIVERS: Giver[] = [...SEVEN, "Ascendant"];
export const savHeat = (v: number) => balHeat(v, 18, 38);
export const bavHeat = (v: number) => balHeat(v, 0, 8);

/** All rows × twelve signs. */
export function PointsGrid({ rows, lagna, hi }: { rows: Array<{ key: string; name: React.ReactNode; cells: number[]; fill?: (v: number) => string; total?: number }>; lagna: number; hi: boolean }) {
  return (
    <div className="wb-scroll"><table className="wb-table points">
      <thead><tr><th />{SIGNS.map((s, i) => <th key={i}>{hi ? s.hi : s.en.slice(0, 3)}<small>{mod12(i - lagna) + 1}</small></th>)}<th>{hi ? "कुल" : "Sum"}</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.key}><td>{r.name}</td>{r.cells.map((v, i) => <td key={i} style={r.fill && { background: r.fill(v) }}>{v}</td>)}<td><b>{r.total ?? r.cells.reduce((a, b) => a + b, 0)}</b></td></tr>)}</tbody>
    </table></div>
  );
}

export default function Ashtak({ client, chart, hi, style, setStyle }: ToolProps & { chart: ChartData }) {
  const { data, error } = useTool<AshtakData>("ashtak", birthOf(client));
  const [who, setWho] = useState<Giver | "all">("all");
  const [house, setHouse] = useState<number | null>(null);
  if (!data) return <Wait error={error} hi={hi} />;
  const L = chart.lagna.sign_index, nm = (g: Giver) => <span className="wb-g">{g === "Ascendant" ? <i className="wb-dot lag" /> : <Dot g={g} />}{giver(g, hi)}</span>;
  const signs = Object.fromEntries(GRAHAS.map((g) => [g, chart.planets[g].sign_index])) as Record<Graha, number>;
  const points = who === "all" ? data.sav : data.bav[who].points, fill = who === "all" ? savHeat : bavHeat;
  const best = points.map((v, s) => ({ v, h: mod12(s - L) + 1 })).sort((a, b) => b.v - a.v);
  const all = [...SEVEN.map((g) => ({ key: g, name: nm(g), cells: data.bav[g].points, fill: bavHeat })), { key: "sav", name: <b>{hi ? "सर्वाष्टक" : "SAV"}</b>, cells: data.sav, fill: savHeat }];
  const s = house ? mod12(L + house - 1) : null;
  const sees = (g: Giver) => (who === "all" ? data.bav[g].points[s!] : data.bav[who].givers[g][s!]);
  return (
    <section>
      <PageHead term="bindu" title={hi ? "अष्टकवर्ग" : "Ashtakavarga"} sub={hi ? "किसी ग्रह को चुनें: उसके बिंदु कुंडली में और नीचे की सारणी में दिखेंगे।" : "Choose a graha to see its points on the chart and in the table below."}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "अष्टकवर्ग" : "ashtakavarga"}`} rows={() => {
          const head = ["", ...SIGNS.map((x) => (hi ? x.hi : x.en))], put = (t: string, r: number[]) => [t, ...r];
          return [head, ...GIVERS.map((g) => put(giver(g, hi), data.bav[g].points)), put(hi ? "सर्वाष्टक (लग्न छोड़कर)" : "SAV (without Lagna)", data.sav), [],
            ...GIVERS.flatMap((g) => [[(hi ? "प्रस्तर: " : "Prastara: ") + giver(g, hi)], head, ...GIVERS.map((b) => put(giver(b, hi), data.bav[g].givers[b])), put(hi ? "त्रिकोण शोधन" : "After trikona", data.bav[g].trikona), put(hi ? "एकाधिपत्य शोधन" : "After ekadhipatya", data.bav[g].reduced), [hi ? "राशि, ग्रह, शोध्य पिंड" : "Rashi, graha, sodhya pinda", data.bav[g].pinda.rashi_pinda, data.bav[g].pinda.graha_pinda, data.bav[g].pinda.sodhya_pinda], []])];
        }} />
      </PageHead>
      <Glance hi={hi} lines={ashtakLines(data, chart, hi)} />
      <div className="wb-chips">
        <button type="button" aria-pressed={who === "all"} onClick={() => setWho("all")}>{hi ? "सर्वाष्टकवर्ग" : "Sarvashtakavarga"}</button>
        {GIVERS.map((g) => <button key={g} type="button" aria-pressed={who === g} onClick={() => setWho(g)}>{nm(g)}</button>)}
      </div>
      <div className="wb-split wide-right">
        <ChartCard title={who === "all" ? (hi ? "सर्वाष्टकवर्ग, 337 बिंदु" : "Sarvashtakavarga, 337 points") : hi ? `${giver(who, hi)} के ${points.reduce((a, b) => a + b, 0)} बिंदु` : `${giver(who, hi)}: ${points.reduce((a, b) => a + b, 0)} points`} client={client} hi={hi} lagna={L} signs={signs} style={style} tapHouses pick={house ? { house } : null} onPick={(p) => setHouse(p && "house" in p ? p.house : null)} heat={(_, x) => ({ text: String(points[x]), fill: fill(points[x]) })} label={hi ? "अष्टकवर्ग कुंडली" : "Ashtakavarga chart"}>
          <p className="wb-hint in">{house && s !== null ? <>{hi ? `भाव ${house}, ${sname(s, hi)}: ` : `House ${house}, ${sname(s, hi)}: `}{(who === "all" ? (SEVEN as Giver[]) : GIVERS).filter((g) => sees(g)).map((g) => giver(g, hi) + (who === "all" ? ` ${sees(g)}` : "")).join(", ") || (hi ? "कोई बिंदु नहीं" : "no point")}</> : hi ? `सबसे ज़्यादा: भाव ${best.slice(0, 3).map((b) => `${b.h} (${b.v})`).join(", ")}। सबसे कम: भाव ${best.slice(-3).map((b) => `${b.h} (${b.v})`).join(", ")}।` : `Most: houses ${best.slice(0, 3).map((b) => `${b.h} (${b.v})`).join(", ")}. Fewest: ${best.slice(-3).map((b) => `${b.h} (${b.v})`).join(", ")}.`}</p>
        </ChartCard>
        <div className="wb-stack">
          <section className="wb-card"><header><h2>{who === "all" ? (hi ? "सब ग्रहों के बिंदु" : "Points of every graha") : hi ? `${giver(who, hi)} का प्रस्तर: किसने बिंदु दिया` : `Prastara of ${giver(who, hi)}: who gave the point`}</h2></header>
            {who === "all" ? <PointsGrid rows={[...all, { key: "lag", name: nm("Ascendant"), cells: data.bav.Ascendant.points, fill: bavHeat }]} lagna={L} hi={hi} /> : <PointsGrid lagna={L} hi={hi} rows={[
              ...GIVERS.map((g) => ({ key: g, name: nm(g), cells: data.bav[who].givers[g], fill: (v: number) => (v ? "#f1cf7f" : "transparent") })), { key: "p", name: <b>{hi ? "बिंदु" : "Points"}</b>, cells: data.bav[who].points, fill: bavHeat },
              { key: "t", name: hi ? "त्रिकोण शोधन" : "Trikona", cells: data.bav[who].trikona }, { key: "e", name: hi ? "एकाधिपत्य शोधन" : "Ekadhipatya", cells: data.bav[who].reduced },
            ]} />}
            <p className="wb-hint in">{hi ? "राशि के नीचे का अंक लग्न से भाव है। सर्वाष्टक में 28 औसत है।" : "The number under a sign is its house. In the sarvashtakavarga 28 is the average."}</p>
          </section>
          <section className="wb-card"><header><h2><Word>{hi ? "शोध्य पिंड" : "Sodhya pinda"}</Word></h2></header>
            <Table className="num" head={["", hi ? "राशि पिंड" : "Rashi", hi ? "ग्रह पिंड" : "Graha", hi ? "शोध्य पिंड" : "Sodhya"]} on={who} rows={SEVEN.map((g) => ({ key: g, cells: [nm(g), data.bav[g].pinda.rashi_pinda, data.bav[g].pinda.graha_pinda, <b key="b">{data.bav[g].pinda.sodhya_pinda}</b>] }))} />
          </section>
        </div>
      </div>
    </section>
  );
}
