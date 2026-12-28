"use client";
import { useState } from "react";
import { birthOf, GRAHA, GRAHAS, type BalData, type BalRow, type ChartData, type Graha } from "./data";
import { pct, SEVEN } from "./read";
import { Term, Word } from "./Term";
import { balLines } from "./glance";
import { ChartCard, Csv, Dot, G, Glance, gname, PageHead, sname, StyleSwitch, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";

type Part = [string, string, (r: BalRow) => number, "main" | "part"];
const sthana = (k: string) => (r: BalRow) => r.sthana_parts[k], kaal = (k: string) => (r: BalRow) => r.kaal_parts[k];
export const PARTS: Part[] = [
  ["स्थान बल", "Sthana bala", (r) => r.sthana_bala, "main"],
  ["उच्च", "Uchcha", sthana("uchcha"), "part"], ["सप्तवर्गज", "Saptavargaja", sthana("saptavargaja"), "part"], ["ओज-युग्म", "Oja-yugma", sthana("ojayugma"), "part"], ["केंद्रादि", "Kendradi", sthana("kendradi"), "part"], ["द्रेष्काण", "Drekkana", sthana("drekkana"), "part"],
  ["दिग्बल", "Dig bala", (r) => r.dig_bala, "main"],
  ["काल बल", "Kaal bala", (r) => r.kaal_bala, "main"],
  ["नतोन्नत", "Natonnata", kaal("natonnata"), "part"], ["पक्ष", "Paksha", kaal("paksha"), "part"], ["त्रिभाग", "Tribhaga", kaal("tribhaga"), "part"], ["वर्ष स्वामी", "Year lord", kaal("abda"), "part"], ["मास स्वामी", "Month lord", kaal("masa"), "part"], ["वार स्वामी", "Day lord", kaal("vara"), "part"], ["होरा स्वामी", "Hora lord", kaal("hora"), "part"], ["अयन", "Ayana", kaal("ayana"), "part"],
  ["चेष्टा बल", "Chesta bala", (r) => (r.chesta_counted ? r.chesta_bala : 0), "main"],
  ["नैसर्गिक बल", "Naisargika bala", (r) => r.naisargika_bala, "main"],
  ["दृक् बल", "Drik bala", (r) => r.drik_bala, "main"],
];
/** The card of each part; the six main ones are found by their own names. */
const PART_TERM: Record<string, string> = { Uchcha: "p_uchcha", Saptavargaja: "p_sapta", "Oja-yugma": "p_oja", Kendradi: "p_kendra", Drekkana: "p_drek", Natonnata: "p_nat", Paksha: "p_paksha", Tribhaga: "p_tri", "Year lord": "p_lords", "Month lord": "p_lords", "Day lord": "p_lords", "Hora lord": "p_lords", Ayana: "p_ayana" };
export const balHeat = (v: number, lo: number, hi: number) => {
  const t = Math.max(-1, Math.min(1, (v - (lo + hi) / 2) / ((hi - lo) / 2 || 1)));
  return t >= 0 ? `color-mix(in oklab, #a9d3a0 ${Math.round(t * 100)}%, #fffdf4)` : `color-mix(in oklab, #eeb09c ${Math.round(-t * 100)}%, #fffdf4)`;
};

export function BalBars({ d, hi }: { d: BalData; hi: boolean }) {
  const top = Math.max(170, ...SEVEN.map((g) => d.shadbala[g].percent_strength));
  return (
    <div className="wb-bars">
      {SEVEN.map((g) => { const r = d.shadbala[g], ok = r.percent_strength >= 100; return (
        <div key={g}><b><Dot g={g} />{gname(g, hi)}</b>
          <div className="wb-track"><i className={ok ? "" : "weak"} style={{ width: `${(r.percent_strength / top) * 100}%` }} /><u style={{ left: `${(100 / top) * 100}%` }} /></div>
          <span><b>{r.total_rupas.toFixed(2)}</b> / {(r.minimum_required / 60).toFixed(1)}</span><Tag k={ok ? "good" : "bad"}>{pct(r.percent_strength)}</Tag>
        </div>); })}
      <p className="wb-hint in">{hi ? "पूरा बल रूप में / जितना चाहिए। खड़ी रेखा: 100%।" : "Total strength in rupas / what is needed. The upright line is 100%."}</p>
    </div>
  );
}

export default function Bal({ client, chart, hi, style, setStyle }: ToolProps & { chart: ChartData }) {
  const { data, error } = useTool<BalData>("bal", birthOf(client));
  const [house, setHouse] = useState<number | null>(null);
  const [on, setOn] = useState<"houses" | "grahas">("houses");
  if (!data) return <Wait error={error} hi={hi} />;
  const S = data.shadbala, order = [...SEVEN].sort((a, b) => S[b].percent_strength - S[a].percent_strength);
  const bh = data.bhava_bala, vals = bh.map((b) => b.total_rupas), lo = Math.min(...vals), top = Math.max(...vals);
  const signs = Object.fromEntries(GRAHAS.map((g) => [g, chart.planets[g].sign_index])) as Record<Graha, number>;
  const strong = [...bh].sort((a, b) => b.total_virupas - a.total_virupas);
  const f = (x: number) => (Math.abs(x) < 0.005 ? "0" : x.toFixed(1));
  const sums: Array<[string, string, (g: Graha) => string | number]> = [
    ["कुल षष्ट्यंश", "Total virupas", (g) => S[g].total_virupas.toFixed(1)], ["कुल रूप", "Total rupas", (g) => S[g].total_rupas.toFixed(2)], ["चाहिए (रूप)", "Needed (rupas)", (g) => (S[g].minimum_required / 60).toFixed(1)],
    ["प्रतिशत", "Percent", (g) => pct(S[g].percent_strength)], ["क्रम", "Rank", (g) => order.indexOf(g) + 1], ["इष्ट फल", "Ishta phala", (g) => S[g].ishta_phala.toFixed(1)], ["कष्ट फल", "Kashta phala", (g) => S[g].kashta_phala.toFixed(1)],
  ];
  const lords = data.lords, target = (t: Graha | number) => (typeof t === "number" ? (hi ? `भाव ${t}` : `House ${t}`) : gname(t, hi));
  return (
    <section>
      <PageHead term="shadbala" title={hi ? "षड्बल और भाव बल" : "Shadbala and Bhava bala"} sub={hi ? `सबसे बलवान ${gname(order[0], hi)}, सबसे कमज़ोर ${gname(order[6], hi)}। वर्ष ${gname(lords.year_lord, hi)}, मास ${gname(lords.month_lord, hi)}, वार ${gname(lords.weekday_lord, hi)}, होरा ${gname(lords.hora_lord, hi)}।` : `Strongest ${order[0]}, weakest ${order[6]}. Lords: year ${lords.year_lord}, month ${lords.month_lord}, day ${lords.weekday_lord}, hora ${lords.hora_lord}.`}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "षड्बल" : "shadbala"}`} rows={() => [["", ...SEVEN.map((g) => gname(g, hi))], ...PARTS.map(([h, e, get]) => [hi ? h : e, ...SEVEN.map((g) => +get(S[g]).toFixed(2))]), ...sums.map(([h, e, get]) => [hi ? h : e, ...SEVEN.map((g) => get(g))]), [],
          hi ? ["भाव", "राशि", "स्वामी", "स्वामी का बल", "दिग्बल", "दृक् बल", "कुल रूप"] : ["House", "Sign", "Lord", "Lord's strength", "Dig", "Drik", "Total rupas"], ...bh.map((b) => [b.house, sname(b.sign_index, hi), gname(b.lord, hi), b.lord_bala, b.dig_bala, b.drik_bala, b.total_rupas]), [],
          [hi ? "दृष्टि, प्रतिशत" : "Aspect, percent", ...GRAHAS.map((g) => gname(g, hi))], ...[...data.aspects.houses, ...data.aspects.grahas].map((r) => [target(r.on), ...GRAHAS.map((g) => r.from[g])])]} />
      </PageHead>
      <Glance hi={hi} lines={balLines(data, chart, hi)} />
      <div className="wb-split">
        <section className="wb-card"><header><h2><Word>{hi ? "ग्रहों का बल" : "Strength of the grahas"}</Word></h2></header><BalBars d={data} hi={hi} />
          <h2 className="wb-inh"><Word>{hi ? "इष्ट और कष्ट फल" : "Ishta and kashta phala"}</Word></h2>
          <div className="wb-ik">{SEVEN.map((g) => <div key={g}><span>{S[g].kashta_phala.toFixed(1)}</span><i className="k"><u style={{ width: `${(S[g].kashta_phala / 60) * 100}%` }} /></i><b><Dot g={g} />{gname(g, hi)}</b><i><u style={{ width: `${(S[g].ishta_phala / 60) * 100}%` }} /></i><span>{S[g].ishta_phala.toFixed(1)}</span></div>)}
            <p className="wb-hint in">{hi ? "बाईं ओर कष्ट, दाईं ओर इष्ट। दोनों 60 में से।" : "Kashta on the left, ishta on the right, each out of 60."}</p></div>
        </section>
        <ChartCard title={hi ? "भाव बल (रूप में)" : "Bhava bala (rupas)"} client={client} hi={hi} lagna={chart.lagna.sign_index} signs={signs} style={style} tapHouses pick={house ? { house } : null} onPick={(p) => setHouse(p && "house" in p ? p.house : null)} heat={(h) => ({ text: bh[h - 1].total_rupas.toFixed(1), fill: balHeat(bh[h - 1].total_rupas, lo, top) })} label={hi ? "भाव बल" : "Bhava bala"}>
          <p className="wb-hint in">{house ? (hi ? `भाव ${house}: स्वामी ${gname(bh[house - 1].lord, hi)} का बल ${f(bh[house - 1].lord_bala)}, दिग्बल ${f(bh[house - 1].dig_bala)}, दृक् बल ${f(bh[house - 1].drik_bala)}।` : `House ${house}: lord ${bh[house - 1].lord} ${f(bh[house - 1].lord_bala)}, dig ${f(bh[house - 1].dig_bala)}, drik ${f(bh[house - 1].drik_bala)}.`) : hi ? `बलवान भाव: ${strong.slice(0, 3).map((b) => b.house).join(", ")}। कमज़ोर: ${strong.slice(-3).map((b) => b.house).join(", ")}। किसी भाव को दबाएँ।` : `Strong houses: ${strong.slice(0, 3).map((b) => b.house).join(", ")}. Weak: ${strong.slice(-3).map((b) => b.house).join(", ")}. Press a house.`}</p>
        </ChartCard>
      </div>
      <h2 className="wb-sub">{hi ? "हिस्सा-दर-हिस्सा (षष्ट्यंश)" : "Part by part (virupas)"}</h2>
      <div className="wb-card"><Table className="wide num parts" head={["", ...SEVEN.map((g) => <G key={g} g={g} hi={hi} />)]} rows={[
        ...PARTS.map(([h, e, get, k]) => ({ key: e, cells: [k === "main" ? <b key="b"><Word>{hi ? h : e}</Word></b> : <span key="s"><Term id={PART_TERM[e]}>{hi ? h : e}</Term></span>, ...SEVEN.map((g) => { const c = e === "Chesta bala" && !S[g].chesta_counted ? "–" : f(get(S[g])); return k === "main" ? <b key={g}>{c}</b> : <span key={g}>{c}</span>; })] })),
        ...sums.map(([h, e, get]) => ({ key: e, cells: [<b key="b"><Word>{hi ? h : e}</Word></b>, ...SEVEN.map((g) => <b key={g}>{get(g)}</b>)] })),
      ]} /></div>
      <p className="wb-hint">{hi ? "सूर्य और चंद्र का चेष्टा बल अयन और पक्ष में गिना जाता है, इसलिए यहाँ – है।" : "Chesta bala of the Sun and the Moon is counted inside Ayana and Paksha, so it is – here."}</p>
      <h2 className="wb-sub"><Word>{hi ? "दृष्टि कितनी (प्रतिशत)" : "How strong an aspect (percent)"}</Word></h2>
      <div className="wb-card"><header><h2>{on === "houses" ? (hi ? "हर भाव पर दृष्टि" : "On each house") : hi ? "हर ग्रह पर दृष्टि" : "On each graha"}</h2><Switch value={on} set={setOn} label={hi ? "किस पर" : "On what"} options={[["houses", hi ? "भावों पर" : "On houses"], ["grahas", hi ? "ग्रहों पर" : "On grahas"]]} /></header>
        <Table className="num sight" head={["", ...GRAHAS.map((g) => <span key={g} className="wb-g in" title={gname(g, hi)}><Dot g={g} /><span>{gname(g, hi)}</span><b>{hi ? GRAHA[g].shortHi : GRAHA[g].shortEn}</b></span>)]} rows={data.aspects[on].map((r) => ({ key: String(r.on), cells: [typeof r.on === "number" ? <b key="n">{target(r.on)}</b> : <G key="n" g={r.on} hi={hi} />, ...GRAHAS.map((g) => { const v = r.from[g]; return <i key={g} style={{ background: v ? `color-mix(in oklab, #e7c36a ${Math.round(v * .8)}%, #fffdf4)` : undefined }}>{v ? Math.round(v) : "–"}</i>; })] }))} />
        <p className="wb-hint in">{hi ? "100 पूरी दृष्टि है। भाव पर दृष्टि लग्न के अंश पर गिनी है, ग्रह पर उसके अपने अंश पर। मंगल, गुरु और शनि की विशेष दृष्टि भी इसी में है।" : "100 is a full aspect. On a house it is counted at the lagna's degree, on a graha at its own. The special aspects of Mars, Jupiter and Saturn are included."}</p>
      </div>
    </section>
  );
}
