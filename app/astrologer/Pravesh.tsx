"use client";
/** Tithi pravesha: the chart of the moment in a year when the Moon stands as far from the Sun as at the birth. */
import { useState } from "react";
import { birthOf, fmtTime, GRAHAS, SIGN_LORD, type ChartData, type Client, type Graha, type PraveshData } from "./data";
import { praveshLines } from "./glance";
import { monthName } from "./Panchang";
import { houseFrom, matter } from "./read";
import { Term } from "./Term";
import { ChartCard, Csv, Dot, G, Glance, gname, sname, Switch, Table, Tag, useTool, Wait, type Style } from "./ui";
import { PAKSHA, tithi, starName } from "./words";

export default function Pravesh({ client, chart, hi, style, year, place, ring, extra }: { client: Client; chart: ChartData; hi: boolean; style: Style; year: number; place?: { lat: number; lon: number; timezone: string }; ring: boolean; /** the button beside the chart's name */ extra: React.ReactNode }) {
  const [by, setBy] = useState<"solar" | "lunar">("solar");
  const { data: d, error, busy } = useTool<PraveshData>("pravesh", { birth: birthOf(client), year, by, ...(place ? { place } : {}) });
  if (!d || error) return <Wait error={error} hi={hi} />;
  const L = d.lagna.sign_index, signs = Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].sign_index])) as Record<Graha, number>, lord = SIGN_LORD[L];
  // in the dark half the northern month is one ahead of the amanta one; an adhika month keeps its name
  const month = monthName({ masa: d.tithi >= 15 && !d.adhika ? (d.masa_amanta + 1) % 12 : d.masa_amanta, adhika: d.adhika }, hi), half = d.tithi === 14 || d.tithi === 29 ? "" : `${hi ? PAKSHA(d.tithi).hi : PAKSHA(d.tithi).en} `;
  const box = (name: React.ReactNode, g: Graha) => <div className="wb-card"><small>{name}</small><b><Dot g={g} />{gname(g, hi)}</b><span>{hi ? `इस कुंडली के भाव ${d.planets[g].house} में: ${matter(d.planets[g].house, hi)}` : `in house ${d.planets[g].house} of this chart: ${matter(d.planets[g].house, hi)}`}</span></div>;
  return (
    <div className={busy ? "wb-busy" : ""}>
      <div className="wb-clock left">
        <Switch value={by} set={setBy} label={hi ? "कौन सा महीना" : "Which month"} options={[["solar", hi ? "सौर मास से" : "By the solar month"], ["lunar", hi ? "चांद्र मास से" : "By the lunar month"]]} />
        <span className="wb-hint in">{d.other_way ? (hi ? `दूसरे तरीक़े से: ${fmtTime(d.other_way, hi)}` : `The other way gives ${fmtTime(d.other_way, hi)}`) : hi ? "इस साल दोनों तरीक़े एक ही दिन देते हैं।" : "Both ways give the same day this year."}</span>
      </div>
      <Glance hi={hi} lines={praveshLines(d, hi)} />
      <div className="wb-trio">
        <div className="wb-card"><small><Term id="tithipravesh">{hi ? "तिथि प्रवेश" : "Tithi pravesha"}</Term></small><b>{fmtTime(d.at, hi)}</b><span>{month}, {half}{hi ? tithi(d.tithi).hi : tithi(d.tithi).en}</span></div>
        {d.lords ? <>{box(hi ? "उस दिन के वार का स्वामी" : "Lord of that weekday", d.lords.day)}{box(hi ? "उस घड़ी की होरा का स्वामी" : "Lord of that hora", d.lords.hora)}</> : box(hi ? "इस कुंडली का लग्नेश" : "Lagna lord of this chart", lord)}
      </div>
      <div className="wb-split">
        <ChartCard title={hi ? "तिथि प्रवेश कुंडली" : "Tithi pravesha chart"} extra={extra} client={client} hi={hi} lagna={L} signs={signs} degrees={ring ? undefined : { Lagna: d.lagna.degrees, ...Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].degrees])) }} retro={Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].retrograde]))} style={style} ring={ring ? { signs: d.natal } : undefined} label={hi ? "तिथि प्रवेश कुंडली" : "Tithi pravesha chart"} />
        <section className="wb-card"><header><h2>{hi ? "ग्रह" : "Grahas"}</h2><Csv hi={hi} name={`${client.name} ${hi ? "तिथि प्रवेश" : "tithi pravesha"} ${d.year}`} rows={() => [[hi ? "समय" : "Moment", d.at.replace("T", " ")], hi ? ["ग्रह", "राशि", "नक्षत्र", "भाव"] : ["Graha", "Sign", "Nakshatra", "House"], [hi ? "लग्न" : "Lagna", `${sname(L, hi)} ${d.lagna.dms}`, starName(d.lagna.nakshatra, hi), 1], ...GRAHAS.map((g) => [gname(g, hi), `${sname(d.planets[g].sign_index, hi)} ${d.planets[g].dms}`, starName(d.planets[g].nakshatra, hi), d.planets[g].house])]} /></header>
          <Table head={hi ? ["ग्रह", "राशि और अंश", "भाव", "जन्म लग्न से"] : ["Graha", "Sign and degree", "House", "From birth lagna"]} on={lord} rows={[{ key: "Lagna", cells: [<span key="g" className="wb-g"><i className="wb-dot lag" aria-hidden="true" />{hi ? "लग्न" : "Lagna"}</span>, <>{sname(L, hi)} <span>{d.lagna.dms}</span></>, 1, houseFrom(chart.lagna.sign_index, L)] }, ...GRAHAS.map((g) => { const p = d.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, <>{sname(p.sign_index, hi)} <span>{p.dms}</span>{p.retrograde && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>, p.house, houseFrom(chart.lagna.sign_index, p.sign_index)] }; })]} />
          <p className="wb-hint in">{hi ? "रंगी हुई पंक्ति इस कुंडली का लग्नेश है।" : "The coloured row is the lagna lord of this chart."}</p></section>
      </div>
    </div>
  );
}
