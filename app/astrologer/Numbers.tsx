"use client";
/** Every number of a birth on one page, table after table, the way an old printed kundli gives them. Nothing is worked out here:
 *  each table is another tool's own answer, and its heading opens that tool. */
import { useState } from "react";
import { AVASTHA, fmtDate, GRAHA, GRAHAS, mod12, nowAt, RELATION, running, SIGN_LORD, SIGNS, VARGAS, type AshtakData, type BalData, type ChartData, type Giver, type Graha, type JaiminiData, type SpecialData, type Star } from "./data";
import { GIVERS, savHeat, bavHeat } from "./Ashtak";
import { balHeat, PARTS } from "./Bal";
import type { Cell as Plain } from "./download";
import { useChosen } from "./desk";
import { giver } from "./Gochar";
import { PADA_HI, TWICE } from "./Jaimini";
import { panchangFacts, statusOf } from "./Main";
import { houseFrom, inVarga, SEVEN } from "./read";
import { ghati } from "./Special";
import { Word } from "./Term";
import { Csv, Dot, Failed, G, gname, PageHead, say, sname, Table, useAnswer, type ToolProps } from "./ui";
import { amsa, GROUPS } from "./Vargas";
import { ayanamsaName, SAHAM, SPHUTA } from "./words";

/** One cell: its text as the Excel file gets it, and how it looks on the page. */
type V = string | number | { t: string | number; k?: "up" | "down" | "own" | "big" | "soft"; fill?: string };
interface Grid { title?: string; head: string[]; rows: Array<{ who: Graha | "Lagna" | string; name?: string; cells: V[] }>; left?: boolean; hint?: string; nohead?: boolean }
interface Part { id: string; hi: string; en: string; tool: string; grids: Grid[] | null; error?: string }

const plain = (v: V): Plain => (typeof v === "object" ? v.t : v);
const isGraha = (x: string): x is Graha => (GRAHAS as readonly string[]).includes(x);
const two = (n: number) => String(n).padStart(2, "0");
/** 0 to 360 with minutes and seconds, as the tables of an ephemeris have it. */
const whole = (lon: number) => { const s = Math.round((((lon % 360) + 360) % 360) * 3600) % 1296000; return `${Math.floor(s / 3600)}° ${two(Math.floor(s / 60) % 60)}′ ${two(s % 60)}″`; };
/** The server's 9°53'5" with its zeros: 9° 53′ 05″, so that a column of them stands straight. */
const dms = (text: string) => { const [d, m, s] = text.match(/\d+/g) ?? []; return `${d}° ${two(+m)}′ ${two(+s)}″`; };
const sgn = (x: number, n: number) => (x < 0 ? "−" : "") + Math.abs(x).toFixed(n);

export function partsOf(chart: ChartData, bal: BalData | null, ash: AshtakData | null, special: SpecialData | null, jai: JaiminiData | null, ayanamsa: string, now: string, hi: boolean): Part[] {
  const L = chart.lagna, P = chart.planets, base = L.sign_index, t = (h: string, e: string) => (hi ? h : e), row = (g: Graha) => P[g];
  const all = ["Lagna", ...GRAHAS] as const, who = (x: string) => (x === "Lagna" ? t("लग्न", "Lagna") : isGraha(x) ? gname(x, hi) : x), short = (s: number) => (hi ? SIGNS[s].hi : SIGNS[s].en.slice(0, 3));
  const star = (s: Star): V[] => [hi ? s.name_hi : s.name, s.pada, gname(s.lord, hi)], word = (k: string) => (AVASTHA[k] ? say(AVASTHA[k], hi) : k);
  const spot = (x: { sign_index: number; dms: string; longitude: number }): V[] => [sname(x.sign_index, hi), { t: dms(x.dms), k: "big" }, whole(x.longitude)];
  const d9 = chart.vargas.D9, order = [...SEVEN].sort((a, b) => (bal ? bal.shadbala[b].percent_strength - bal.shadbala[a].percent_strength : 0));
  const facts = panchangFacts(chart, hi, ayanamsa);

  const grahas: Grid[] = [{
    head: ["", t("राशि", "Sign"), t("अंश", "Degree"), t("राशिचक्र में", "In the zodiac"), t("नक्षत्र", "Nakshatra"), t("पद", "Pada"), t("नक्षत्र स्वामी", "Star lord"), t("नवांश", "Navamsha"), t("भाव", "House"), t("चलित", "Chalit"), t("चर कारक", "Chara karaka"), t("एक दिन की चाल", "Speed a day"), t("शर", "Latitude"), t("स्थिति", "State")], left: true,
    rows: [
      { who: "Lagna", cells: [...spot({ ...L, longitude: base * 30 + L.degrees }), ...star(L.nakshatra), sname(d9.lagna, hi), 1, 1, "", "", "", ""] },
      ...GRAHAS.map((g) => { const p = row(g), st = statusOf(p, hi); return { who: g, cells: [...spot({ ...p, longitude: p.sign_index * 30 + p.degrees }), ...star(p.nakshatra), sname(d9.planets[g], hi), p.house, p.chalit === p.house ? p.chalit : { t: p.chalit, k: "own" as const }, chart.karakas[g] ? say(chart.karakas[g]!, hi) : "", `${sgn(p.speed, 4)}°`, `${sgn(p.latitude, 3)}°`, st.map((s) => s.t).join(", ")] }; }),
    ],
  }];
  const moods: Grid = {
    title: t("ग्रहों की अवस्थाएँ", "Avasthas of the grahas"), head: ["", t("आयु से", "By age"), t("चेतना", "Alertness"), t("भाव दशा", "Mood"), t("शयन आदि", "Activity")], left: true,
    rows: GRAHAS.map((g) => { const a = row(g).avastha; return { who: g, cells: [word(a.age), word(a.alertness), word(a.mood), word(a.activity)] }; }),
  };

  const birth: Grid[] = [{
    title: t("जन्म का पंचांग", "The birth panchang"), head: ["", ""], left: true, nohead: true,
    rows: [...facts, ...(special ? [
      [t("इष्ट काल", "Ishta kaal"), ghati(special.ghatis, hi)], [t("भयात", "Bhayat"), ghati(special.passed, hi)], [t("भभोग", "Bhabhog"), ghati(special.whole, hi)],
      [t("योगी, अवयोगी, सहयोगी", "Yogi, avayogi, sahayogi"), [special.yogi.yogi, special.yogi.avayogi, special.yogi.sahayogi].map((g) => gname(g, hi)).join(", ")],
      [t("योग बिंदु", "Yoga point"), `${sname(special.yogi.point.sign_index, hi)} ${dms(special.yogi.point.dms)}`],
    ] as Array<[string, string]> : []), [t("दशा भोग्य", "Dasha balance"), `${gname(chart.dasha.balance.lord, hi)} ${chart.dasha.balance.years}-${chart.dasha.balance.months}-${chart.dasha.balance.days} ${t("(साल-महीने-दिन)", "(years-months-days)")}`] as [string, string]].map(([k, v]) => ({ who: k, cells: [v] })),
  }, moods];

  const pointHead = [t("राशि", "Sign"), t("अंश", "Degree"), t("राशिचक्र में", "In the zodiac"), t("नक्षत्र", "Nakshatra"), t("पद", "Pada"), t("नक्षत्र स्वामी", "Star lord"), t("भाव", "House")];
  const points: Grid[] = [
    { title: t("विशेष लग्न और उपग्रह", "Special lagnas and upagrahas"), head: ["", ...pointHead], left: true, rows: chart.points.map((p) => ({ who: p.id, name: say(p, hi), cells: [...spot(p), ...star(p.nakshatra), p.house] })) },
    ...(special ? [
      { title: t("स्फुट", "Sphutas"), head: ["", ...pointHead], left: true, rows: Object.entries(special.sphutas).map(([k, p]) => ({ who: k, name: say(SPHUTA[k], hi), cells: [...spot(p), ...star(p.nakshatra), houseFrom(base, p.sign_index)] })) },
      { title: t("36 सहम", "The 36 sahams"), head: ["", ...pointHead], left: true, rows: special.sahams.map((s) => ({ who: s.id, name: say(SAHAM[s.id], hi), cells: [...spot(s), ...star(s.nakshatra), s.house] })) },
    ] : []),
  ];
  const padas: Grid[] | null = jai && [
    { title: t("भावों के आरूढ़", "Arudhas of the houses"), head: ["", t("राशि", "Sign"), t("भाव", "House"), t("स्वामी", "Lord")], left: true, rows: jai.padas.map((p) => ({ who: p.label, name: hi ? PADA_HI[p.of_house - 1] : p.label, cells: [sname(p.sign_index, hi), p.house, gname(p.lord_used, hi)] })) },
    { title: t("ग्रहों के आरूढ़", "Arudhas of the grahas"), head: ["", t("किस राशि से", "From its sign"), t("राशि", "Sign"), t("भाव", "House")], left: true, rows: jai.graha_padas.map((p) => ({ who: p.graha, cells: [TWICE.has(p.graha) ? sname(p.of, hi) : "–", sname(p.sign_index, hi), houseFrom(base, p.sign_index)] })) },
  ];

  const vargas: Grid[] = [{
    head: ["", ...all.map(who)], left: true, hint: t("हरा: उच्च या अपनी राशि, लाल: नीच।", "Green: exalted or in its own sign, red: debilitated."),
    rows: VARGAS.map((v) => ({ who: v.id, name: `${v.id.replace("D", "D-")} ${say(v, hi)}`, cells: [short(chart.vargas[v.id].lagna), ...GRAHAS.map((g) => { const r = inVarga(chart, v.id, g); return { t: short(r.sign), k: r.high === "low" ? "down" as const : r.high ? "up" as const : undefined }; })] })),
  }];

  const f = (x: number) => x.toFixed(2);
  const strength: Grid[] | null = bal && [{
    title: t("षड्बल, हिस्सा-दर-हिस्सा (षष्ट्यंश)", "Shadbala, part by part (virupas)"), head: ["", ...SEVEN.map((g) => gname(g, hi))],
    rows: [
      ...PARTS.map(([h, e, get, k]) => ({ who: e, name: t(h, e), cells: SEVEN.map((g): V => { const v = e === "Chesta bala" && !bal.shadbala[g].chesta_counted ? "–" : f(get(bal.shadbala[g])); return { t: v, k: k === "main" ? "big" : "soft" }; }) })),
      ...([["कुल षष्ट्यंश", "Total virupas", (g) => f(bal.shadbala[g].total_virupas)], ["कुल रूप", "Total rupas", (g) => f(bal.shadbala[g].total_rupas)], ["चाहिए (रूप)", "Needed (rupas)", (g) => f(bal.shadbala[g].minimum_required / 60)],
        ["प्रतिशत", "Percent", (g) => { const p = bal.shadbala[g].percent_strength; return { t: `${p.toFixed(1)}%`, k: p >= 100 ? "up" : "down" }; }], ["क्रम", "Rank", (g) => order.indexOf(g) + 1], ["इष्ट फल", "Ishta phala", (g) => f(bal.shadbala[g].ishta_phala)], ["कष्ट फल", "Kashta phala", (g) => f(bal.shadbala[g].kashta_phala)]] as Array<[string, string, (g: Graha) => V]>)
        .map(([h, e, get]) => ({ who: e, name: t(h, e), cells: SEVEN.map((g): V => { const v = get(g); return typeof v === "object" ? v : { t: v, k: "big" }; }) })),
    ],
  }];

  const cusp = (x: { sign_index: number; dms: string }) => `${short(x.sign_index)} ${dms(x.dms)}`, rupas = bal?.bhava_bala.map((b) => b.total_rupas) ?? [], lo = Math.min(...rupas), top = Math.max(...rupas);
  const houses: Grid[] = [{
    head: ["", t("राशि", "Sign"), t("स्वामी", "Lord"), t("चलित का आरंभ", "Chalit begins"), t("मध्य", "Middle"), t("अंत", "Ends"), t("इसमें ग्रह", "Grahas in it"), ...(ash ? [t("सर्वाष्टक", "SAV")] : []), ...(bal ? [t("स्वामी का बल", "Lord's strength"), t("दिग्बल", "Dig bala"), t("दृक् बल", "Drik bala"), t("भाव बल (रूप)", "Bhava bala (rupas)")] : [])], left: true,
    rows: chart.bhavas.rows.map((b, i) => { const s = mod12(base + i), r = bal?.bhava_bala[i]; return { who: `h${i + 1}`, name: t(`भाव ${i + 1}`, `House ${i + 1}`), cells: [sname(s, hi), gname(SIGN_LORD[s], hi), cusp(b.start), cusp(b.middle), cusp(b.end), GRAHAS.filter((g) => P[g].house === i + 1).map((g) => (hi ? GRAHA[g].shortHi : GRAHA[g].shortEn)).join(" ") || "–",
      ...(ash ? [{ t: ash.sav[s], fill: savHeat(ash.sav[s]) }] : []), ...(r ? [f(r.lord_bala), f(r.dig_bala), f(r.drik_bala), { t: f(r.total_rupas), fill: balHeat(r.total_rupas, lo, top) }] : [])] }; }),
  }];

  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0), signsHead = ["", ...SIGNS.map((_, i) => `${short(i)} ${houseFrom(base, i)}`), t("कुल", "Sum")];
  const points8 = (title: string, get: (g: Giver) => number[], heat?: (v: number) => string, hint?: string): Grid => ({ title, hint, head: signsHead, rows: GIVERS.map((g) => ({ who: g === "Ascendant" ? "Lagna" : g, cells: [...get(g).map((v): V => (heat ? { t: v, fill: heat(v) } : v)), { t: sum(get(g)), k: "big" }] })) });
  const ashtak: Grid[] | null = ash && (() => {
    const bav = points8(t("हर ग्रह के बिंदु", "The points of each graha"), (g) => ash.bav[g].points, bavHeat, t("राशि के साथ का अंक लग्न से भाव है। सर्वाष्टक में लग्न के बिंदु नहीं गिने हैं।", "The number beside a sign is its house from the lagna. The lagna's own points are not counted in the SAV."));
    bav.rows.push({ who: "SAV", name: t("सर्वाष्टक", "SAV"), cells: [...ash.sav.map((v): V => ({ t: v, fill: savHeat(v) })), { t: sum(ash.sav), k: "big" }] });
    return [bav, points8(t("त्रिकोण शोधन के बाद", "After trikona shodhana"), (g) => ash.bav[g].trikona), points8(t("एकाधिपत्य शोधन के बाद", "After ekadhipatya shodhana"), (g) => ash.bav[g].reduced),
      { title: t("पिंड", "Pindas"), head: ["", t("राशि पिंड", "Rashi pinda"), t("ग्रह पिंड", "Graha pinda"), t("शोध्य पिंड", "Sodhya pinda")], rows: GIVERS.map((g) => { const p = ash.bav[g].pinda; return { who: g === "Ascendant" ? "Lagna" : g, name: giver(g, hi), cells: [p.rashi_pinda, p.graha_pinda, { t: p.sodhya_pinda, k: "big" as const }] }; }) }];
  })();

  const vim: Grid[] = [
    { title: t("विंशोपक बल (20 में से)", "Vimshopaka strength (out of 20)"), head: ["", ...GROUPS.map(([, h, e]) => t(h, e))], rows: GRAHAS.map((g) => ({ who: g, cells: GROUPS.map(([k]): V => { const v = chart.vimshopaka[g].scores[k]; return { t: f(v), k: v >= 15 ? "up" : v < 10 ? "down" : undefined }; }) })) },
    { title: t("वैशेषिकांश", "Vaisheshikamsha"), head: ["", ...GROUPS.map(([, h, e]) => t(h, e))], left: true, rows: GRAHAS.map((g) => ({ who: g, cells: GROUPS.map(([k]): V => { const n = chart.vimshopaka[g].amsas[k]; return { t: `${n} ${amsa(k, n, hi)}`.trim(), k: n > 1 ? "big" : "soft" }; }) })) },
  ];
  const seen = (on: "houses" | "grahas"): Grid["rows"] => bal!.aspects[on].map((r) => ({ who: typeof r.on === "number" ? `h${r.on}` : r.on, name: typeof r.on === "number" ? t(`भाव ${r.on}`, `House ${r.on}`) : undefined, cells: GRAHAS.map((g): V => { const v = r.from[g]; return v ? { t: Math.round(v), fill: `color-mix(in oklab, #e7c36a ${Math.round(v * .8)}%, #fffdf4)` } : { t: "–", fill: "none" }; }) }));
  const friends: Grid = { title: t("पंचधा मैत्री", "Fivefold friendship"), left: true, hint: t("बाईं ओर का ग्रह ऊपर वाले को कैसे देखता है।", "How the graha on the left regards the one above."), head: ["", ...GRAHAS.map((g) => gname(g, hi))], rows: GRAHAS.filter((g) => chart.friendship[g]).map((g) => ({ who: g, cells: GRAHAS.map((x): V => { const c = chart.friendship[g]?.[x]?.compound; return c ? { t: say(RELATION[c], hi), k: c.includes("enemy") ? "down" : c.includes("friend") ? "up" : undefined } : "–"; }) })) };
  const sight: Grid[] = [friends, ...(bal ? [{ title: t("हर भाव पर दृष्टि (प्रतिशत)", "Aspect on each house (percent)"), head: ["", ...GRAHAS.map((g) => gname(g, hi))], rows: seen("houses") }, { title: t("हर ग्रह पर दृष्टि (प्रतिशत)", "Aspect on each graha (percent)"), head: ["", ...GRAHAS.map((g) => gname(g, hi))], rows: seen("grahas") }] : [])];

  const maha = chart.dasha.maha, day = (iso: string) => fmtDate(iso, hi), at = running(maha, now);
  const dasha: Grid[] = maha.map((m, i) => { const list = m.antardashas ?? [], on = i === at ? running(list, now) : -1; return { title: `${gname(m.lord, hi)} ${t("महादशा", "mahadasha")}`, left: true, head: [t("अंतर्दशा", "Antardasha"), t("आरंभ", "Begins"), t("अंत", "Ends")], rows: list.map((a, j) => ({ who: a.lord, cells: [day(a.start_time), day(a.end_time)].map((x): V => ({ t: x, k: j === on ? "own" : undefined })) })) }; });

  return [
    { id: "n-graha", hi: "ग्रहों के अंश", en: "Degrees", tool: "main", grids: grahas },
    { id: "n-birth", hi: "पंचांग और अवस्थाएँ", en: "Panchang, avasthas", tool: "special", grids: birth },
    { id: "n-bhava", hi: "भाव", en: "Houses", tool: "main", grids: houses },
    { id: "n-varga", hi: "23 वर्ग", en: "23 vargas", tool: "varga", grids: vargas },
    { id: "n-bala", hi: "षड्बल", en: "Shadbala", tool: "shadbala", grids: strength },
    { id: "n-ashtak", hi: "अष्टकवर्ग", en: "Ashtakavarga", tool: "ashtak", grids: ashtak },
    { id: "n-vim", hi: "विंशोपक", en: "Vimshopaka", tool: "varga", grids: vim },
    { id: "n-sight", hi: "मैत्री और दृष्टि", en: "Friendship, aspects", tool: "shadbala", grids: sight },
    { id: "n-pada", hi: "आरूढ़", en: "Arudhas", tool: "jaimini", grids: padas },
    { id: "n-point", hi: "स्फुट और सहम", en: "Special points", tool: "special", grids: points },
    { id: "n-dasha", hi: "81 अंतर्दशाएँ", en: "81 antardashas", tool: "dasha", grids: dasha },
  ];
}

/** The Excel file: everything on the page, and the times of the dashas to the minute. */
export const sheetOf = (parts: Part[], chart: ChartData, hi: boolean): Plain[][] => parts.flatMap((p) => p.id === "n-dasha"
  ? [[say(p, hi)], hi ? ["महादशा", "अंतर्दशा", "आरंभ", "अंत"] : ["Mahadasha", "Antardasha", "Begins", "Ends"], ...chart.dasha.maha.flatMap((m) => (m.antardashas ?? []).map((a) => [gname(m.lord, hi), gname(a.lord, hi), a.start_time.replace("T", " "), a.end_time.replace("T", " ")])), []]
  : (p.grids ?? []).flatMap((g) => [[g.title ?? say(p, hi)], g.head, ...g.rows.map((r) => [r.name ?? (r.who === "Lagna" ? (hi ? "लग्न" : "Lagna") : isGraha(r.who) ? gname(r.who, hi) : r.who), ...r.cells.map(plain)]), []]));

export default function Numbers({ client, chart, hi, go }: ToolProps & { chart: ChartData; go: (tool: string) => void }) {
  const bal = useAnswer("bal", client), ash = useAnswer("ashtak", client), special = useAnswer("special", client), jai = useAnswer("jaimini", client), { options } = useChosen();
  const [now] = useState(() => nowAt(chart.tz));
  const parts = partsOf(chart, bal.data, ash.data, special.data, jai.data, ayanamsaName(options, hi), now, hi), asks = [bal, ash, special, jai], error = asks.find((x) => x.error)?.error, ready = asks.every((x) => x.data);
  const name = (r: Grid["rows"][number], own: boolean) => (r.who === "Lagna" ? <span className="wb-g"><i className="wb-dot lag" />{hi ? "लग्न" : "Lagna"}</span> : isGraha(r.who) ? <G g={r.who} hi={hi} /> : <b>{own ? r.name ?? r.who : <Word>{r.name ?? r.who}</Word>}</b>);
  const cell = (v: V, i: number) => (typeof v !== "object" ? v : v.fill ? <i key={i} className="heat" style={{ background: v.fill }}>{v.t}</i> : <span key={i} className={`n-${v.k ?? "is"}`}>{v.t}</span>);
  return (
    <section className="wb-numbers">
      <PageHead title={hi ? "सारे नंबर" : "All the numbers"} sub={hi ? "जन्म कुंडली की हर गिनती एक पेज पर। नीचे की पट्टी में टेबल का नाम दबाएँ।" : "Every number of the birth chart on one page. Press a table's name in the row below."}>
        {ready && <Csv hi={hi} name={`${client.name} ${hi ? "सारे नंबर" : "all numbers"}`} rows={() => sheetOf(parts, chart, hi)} />}
      </PageHead>
      {error && <Failed error={error} hi={hi} />}
      {parts.map((p) => (
        <section key={p.id} id={p.id} className="wb-numpart">
          <div className="head"><h2 className="wb-sub">{say(p, hi)}</h2><button type="button" className="wb-link" onClick={() => go(p.tool)}>{hi ? "समझ के साथ देखें" : "See it explained"}</button></div>
          {p.grids ? <div className="grids">{p.grids.map((g, i) => (
            <section key={i} className="wb-card">
              {g.title && <header><h3>{p.id === "n-dasha" ? <><Dot g={chart.dasha.maha[i].lord} />{g.title}</> : <Word>{g.title}</Word>}</h3></header>}
              <Table className={`dense${g.left ? "" : " num"}${g.nohead ? " nohead" : ""}`} head={g.head} rows={g.rows.map((r, j) => ({ key: `${r.who}${j}`, cells: [name(r, p.id === "n-point"), ...r.cells.map(cell)] }))} />
              {g.hint && <p className="wb-hint in">{g.hint}</p>}
            </section>))}</div> : <p className="wb-empty">{error ? "–" : hi ? "हिसाब हो रहा है" : "Working it out"}</p>}
        </section>
      ))}
    </section>
  );
}
