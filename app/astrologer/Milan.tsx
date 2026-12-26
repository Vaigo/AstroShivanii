"use client";
import { useState } from "react";
import { birthOf, type ChartData, type Client, fmtDate, GRAHAS, nowAt, running, SIGN_LORD, TARA_WORD, type Graha, type MilanData } from "./data";
import { Term } from "./Term";
import { milanLines } from "./glance";
import { ChartCard, Csv, Dot, Glance, gname, PageHead, sname, StyleSwitch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";

const W: Record<string, string> = {
  Brahmin: "ब्राह्मण", Kshatriya: "क्षत्रिय", Vaishya: "वैश्य", Shudra: "शूद्र", chatushpada: "चतुष्पद", manava: "मानव", jalchar: "जलचर", vanchar: "वनचर", keeta: "कीट",
  horse: "अश्व", elephant: "गज", sheep: "मेष", serpent: "सर्प", dog: "श्वान", cat: "मार्जार", rat: "मूषक", cow: "गौ", buffalo: "महिष", tiger: "व्याघ्र", deer: "मृग", hare: "मृग", monkey: "वानर", mongoose: "नकुल", lion: "सिंह",
  Deva: "देव", Manushya: "मनुष्य", Rakshasa: "राक्षस", Aadi: "आदि", Adi: "आदि", Madhya: "मध्य", Antya: "अंत्य",
};
const RAJJU = [["पाद", "Feet"], ["कटि", "Waist"], ["नाभि", "Navel"], ["कंठ", "Throat"], ["सिर", "Head"]];
const KOOTS: Array<[string, string, string, string, string, string?]> = [
  ["varna", "वर्ण", "Varna", "काम का मेल", "Work", "varna"], ["vashya", "वश्य", "Vashya", "आपसी खिंचाव", "Pull", "group"], ["tara", "तारा", "Tara", "भाग्य और स्वास्थ्य", "Fortune, health"], ["yoni", "योनि", "Yoni", "निकटता", "Closeness", "yoni"],
  ["graha_maitri", "ग्रह मैत्री", "Graha maitri", "मन की दोस्ती", "Friendship", "moon_sign_lord"], ["gana", "गण", "Gana", "स्वभाव", "Temperament", "gana"], ["bhakoot", "भकूट", "Bhakoot", "परिवार और धन", "Family, money"], ["nadi", "नाड़ी", "Nadi", "संतान और स्वास्थ्य", "Children, health", "nadi"],
];

export default function Milan({ client, clients, chart, hi, style, setStyle }: ToolProps & { chart: ChartData; clients: Client[] }) {
  const others = clients.filter((c) => c.id !== client.id);
  const [otherId, setOther] = useState("");
  const [girl, setGirl] = useState(false); // is the open chart the bride's?
  const other = others.find((c) => c.id === otherId) ?? null;
  const boy = girl ? other : client, bride = girl ? client : other;
  const { data, error, busy } = useTool<MilanData>("milan", other ? { boy: birthOf(boy!), girl: birthOf(bride!) } : null);
  const second = useTool<ChartData>("chart", other ? birthOf(other) : null);
  const pickers = (
    <div className="wb-couple">
      <div className="wb-card"><small>{girl ? (hi ? "वधू" : "Bride") : hi ? "वर" : "Groom"}</small><b>{client.name}</b><span>{fmtDate(client.dob, hi)}, {client.tob}</span></div>
      <button type="button" className="wb-get" onClick={() => setGirl(!girl)}>{hi ? "वर-वधू बदलें" : "Swap"}</button>
      <label className="wb-card"><small>{girl ? (hi ? "वर" : "Groom") : hi ? "वधू" : "Bride"}</small>
        <select value={other?.id ?? ""} onChange={(e) => setOther(e.target.value)}><option value="" disabled>{hi ? "सेव कुंडलियों में से चुनें" : "Choose from saved charts"}</option>{others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <span>{other ? `${fmtDate(other.dob, hi)}, ${other.tob}` : others.length ? "" : hi ? "पहले ‘नई कुंडली’ से दूसरी कुंडली सेव करें।" : "Save the second chart with ‘New chart’ first."}</span></label>
    </div>
  );
  const title = hi ? "कुंडली मिलान" : "Matching";
  if (!other) return <section><PageHead title={title} sub={hi ? "दूसरी कुंडली चुनें।" : "Choose the second chart."} />{pickers}</section>;
  if (!data || !second.data || busy) return <section><PageHead title={title} />{pickers}<Wait error={error || second.error} hi={hi} /></section>;
  const A = data.full.ashtakoot, M = data.full.mangal_dosha, one = girl ? second.data : chart, two = girl ? chart : second.data;
  const w = (v: unknown) => (hi ? (W[String(v)] ?? String(v)) : String(v));
  const side = (k: string, part: string | undefined, who: "boy" | "girl") => {
    const r = A[k];
    if (k === "graha_maitri") return gname(r[`${who}_moon_sign_lord`] as Graha, hi);
    if (k === "tara") { const t = Object.values(TARA_WORD)[+(r[`tara_from_${who === "boy" ? "girl" : "boy"}`] as number) - 1]; return hi ? t.hi : t.en; }
    if (k === "bhakoot") return sname((who === "boy" ? one : two).planets.Moon.sign_index, hi);
    return w(r[`${who}_${part}`]);
  };
  const v = A.total >= 25 ? "good" : A.total >= 18 ? "mid" : "bad";
  const mang = (m: typeof M.person1) => (m.has_mangal_dosha ? <Tag k="bad">{hi ? "मंगल दोष है" : "Mangal dosha"}</Tag> : m.manglik_from_lagna || m.manglik_from_moon ? <Tag k="mid">{hi ? "है, पर कट गया" : "Present, cancelled"}</Tag> : <Tag k="good">{hi ? "नहीं है" : "None"}</Tag>);
  const R = data.rajju, P = data.papa, at = nowAt(client.tz);
  const dasha = (c: ChartData) => { const m = c.dasha.maha[running(c.dasha.maha, at)], a = m?.antardashas?.find((x) => x.start_time <= at && at < x.end_time); return m ? <><Dot g={m.lord} />{gname(m.lord, hi)}{a && ` / ${gname(a.lord, hi)}`} <span>{hi ? `${fmtDate((a ?? m).end_time, hi)} तक` : `until ${fmtDate((a ?? m).end_time, hi)}`}</span></> : "–"; };
  const seventh = (c: ChartData) => { const s = (c.lagna.sign_index + 6) % 12, l = SIGN_LORD[s], inn = GRAHAS.filter((g) => c.planets[g].house === 7); return `${sname(s, hi)}, ${hi ? "स्वामी" : "lord"} ${gname(l, hi)} ${hi ? `भाव ${c.planets[l].house} में` : `in house ${c.planets[l].house}`}${inn.length ? `; ${hi ? "यहाँ" : "here"} ${inn.map((g) => gname(g, hi)).join(", ")}` : ""}`; };
  const facts: Array<[string, React.ReactNode, React.ReactNode, React.ReactNode]> = [
    [hi ? "मंगल दोष" : "Mangal dosha", <>{mang(M.person1)} <span>{hi ? `लग्न से ${M.person1.mars_house}, चंद्र से ${M.person1.mars_house_from_moon}` : `${M.person1.mars_house} from lagna, ${M.person1.mars_house_from_moon} from Moon`}</span></>, <>{mang(M.person2)} <span>{hi ? `लग्न से ${M.person2.mars_house}, चंद्र से ${M.person2.mars_house_from_moon}` : `${M.person2.mars_house} from lagna, ${M.person2.mars_house_from_moon} from Moon`}</span></>, M.mutual_cancellation ? (hi ? "दोनों में है, आपस में कटता है" : "Both have it: cancels") : M.person1.has_mangal_dosha !== M.person2.has_mangal_dosha ? <Tag k="bad">{hi ? "एक में है" : "Only one"}</Tag> : <Tag k="good">{hi ? "ठीक" : "Fine"}</Tag>],
    [hi ? "रज्जु" : "Rajju", RAJJU[R.person1_rajju_group - 1][hi ? 0 : 1], RAJJU[R.person2_rajju_group - 1][hi ? 0 : 1], R.rajju_dosha ? <Tag k="bad">{hi ? "एक ही रज्जु: दोष" : "Same: dosha"}</Tag> : <Tag k="good">{hi ? "अलग: शुभ" : "Different: good"}</Tag>],
    [hi ? "वेध" : "Vedha", hi ? one.planets.Moon.nakshatra.name_hi : one.planets.Moon.nakshatra.name, hi ? two.planets.Moon.nakshatra.name_hi : two.planets.Moon.nakshatra.name, R.vedha_dosha ? <Tag k="bad">{hi ? "वेध है" : "Vedha"}</Tag> : <Tag k="good">{hi ? "वेध नहीं" : "None"}</Tag>],
    [hi ? "पाप साम्य" : "Papa samya", ...([P.person1, P.person2].map((p, i) => <span key={i} className="ink">{p.papa_score}{p.malefic_placements.length > 0 && <span> ({p.malefic_placements.map((m) => `${gname(m.planet, hi)} ${m.house}`).join(", ")})</span>}</span>) as [React.ReactNode, React.ReactNode]), hi ? `अंतर ${Math.abs(P.person1.papa_score - P.person2.papa_score)}` : `Difference ${Math.abs(P.person1.papa_score - P.person2.papa_score)}`],
    [hi ? "सातवाँ भाव" : "7th house", seventh(one), seventh(two), ""],
    [hi ? "अभी की दशा" : "Running dasha", dasha(one), dasha(two), ""],
  ];
  const chartOf = (c: ChartData, who: Client, t: string) => <ChartCard title={`${t}: ${who.name}`} client={who} hi={hi} lagna={c.lagna.sign_index} signs={Object.fromEntries(GRAHAS.map((g) => [g, c.planets[g].sign_index])) as Record<Graha, number>} degrees={{ Lagna: c.lagna.degrees, ...Object.fromEntries(GRAHAS.map((g) => [g, c.planets[g].degrees])) }} style={style} label={t} />;
  return (
    <section>
      <PageHead term="koota" title={title} sub={`${boy!.name} · ${bride!.name}`}><StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${boy!.name} ${bride!.name} ${hi ? "मिलान" : "matching"}`} rows={() => [hi ? ["कूट", "वर", "वधू", "अंक", "कुल"] : ["Koota", "Groom", "Bride", "Points", "Out of"], ...KOOTS.map(([k, h, e, , , part]) => [hi ? h : e, side(k, part, "boy"), side(k, part, "girl"), A[k].score, A[k].max]), [hi ? "कुल" : "Total", "", "", A.total, 36]]} />
      </PageHead>
      {pickers}
      <Glance hi={hi} lines={milanLines(data, KOOTS.map(([k, h, e]) => [k, h, e]), hi)} />
      <div className="wb-split narrow-left">
        <section className={`wb-card wb-gauge ${v}`}>
          <svg viewBox="0 0 220 128" aria-hidden="true"><path d="M20 112A90 90 0 0 1 200 112" /><path className="on" d="M20 112A90 90 0 0 1 200 112" pathLength={36} strokeDasharray={`${A.total} 100`} /><path className="mark" d="M110 40v-26" transform={`rotate(${(18 / 36) * 180 - 90} 110 112)`} /></svg>
          <p><b>{A.total}</b> / 36</p><strong>{hi ? A.verdict_hi : A.verdict}</strong><small>{hi ? "18 से ऊपर मिलान माना जाता है" : "18 and above is accepted"}</small>
          {data.full.ashtakoot.nadi.nadi_dosha === true && <Tag k="bad">{hi ? "नाड़ी दोष" : "Nadi dosha"}</Tag>}{A.bhakoot.score === 0 && <Tag k="bad">{hi ? "भकूट दोष" : "Bhakoot dosha"}</Tag>}{A.gana.score === 0 && <Tag k="bad">{hi ? "गण दोष" : "Gana dosha"}</Tag>}
        </section>
        <section className="wb-card wb-koots"><Table head={hi ? ["कूट", "वर", "वधू", "", "अंक"] : ["Koota", "Groom", "Bride", "", "Points"]} rows={KOOTS.map(([k, h, e, fh, fe, part]) => ({ key: k, cells: [<><b>{k === "nadi" || k === "bhakoot" ? <Term id={k}>{hi ? h : e}</Term> : hi ? h : e}</b> <span>{hi ? fh : fe}</span></>, side(k, part, "boy"), side(k, part, "girl"), <div key="t" className="wb-track"><i className={A[k].score === 0 ? "weak" : ""} style={{ width: `${(A[k].score / A[k].max) * 100}%` }} /></div>, <><b>{A[k].score}</b> / {A[k].max}</>] }))} /></section>
      </div>
      <div className="wb-card wb-gap"><Table className="wrap" head={hi ? ["और जाँच", "वर", "वधू", "नतीजा"] : ["Also checked", "Groom", "Bride", "Result"]} rows={facts.map(([k, a, b, c], i) => ({ key: k, cells: [<b key="b"><Term id={["mangal", "rajju", "", "papasamya"][i] ?? ""}>{k}</Term></b>, a, b, c] }))} /></div>
      {[M.person1, M.person2].map((m, i) => m.cancellations.length > 0 && <p key={i} className="wb-hint">{hi ? `${i ? "वधू" : "वर"} का मंगल दोष कटने का कारण: ` : `Why the ${i ? "bride's" : "groom's"} Mangal dosha is cancelled: `}{(hi ? m.cancellations_hi : m.cancellations).join("; ").replace(/ — /g, ": ")}</p>)}
      <div className="wb-pair">{chartOf(one, boy!, hi ? "वर" : "Groom")}{chartOf(two, bride!, hi ? "वधू" : "Bride")}</div>
    </section>
  );
}
